const mongoose = require('mongoose');
const customerOrder = require('../../models/customerOrder');
const cardModel = require('../../models/cardModel');
const productModel = require('../../models/productModel');
const paymentModel = require('../../models/paymentModel');
const payosService = require('../../services/payosService');
const moment = require('moment');
const { responseReturn } = require('../../utils/response');
const { mongo: { ObjectId } } = require('mongoose');
const { validatePhoneNumber } = require('../../middlewares/validate');

class OrderController {
    sendOrderCancellationNotification = async (customerId, orderId) => {
        console.log(`Đã ghi nhận hủy đơn hàng #${orderId} cho khách hàng ${customerId}`);
    }

    calculateDiscountPrice(product) {
        const discount = Number(product.discount || 0);
        if (discount <= 0) return Number(product.price || 0);
        return Math.floor(product.price - (product.price * discount / 100));
    }


    createPayosOrderCode() {
        const timestampPart = Date.now().toString().slice(-10);
        const randomPart = Math.floor(Math.random() * 90 + 10).toString();
        return Number(`${timestampPart}${randomPart}`);
    }

    createPayosDescription(orderCode) {
        // PayOS khuyến nghị mô tả ngắn, không dấu, không ký tự đặc biệt.
        return `DH${String(orderCode).slice(-7)}`;
    }

    buildPayosItems(orderProducts) {
        return orderProducts.map(product => ({
            name: String(product.name || 'San pham').slice(0, 80),
            quantity: Number(product.quantity || 1),
            price: this.calculateDiscountPrice(product)
        }));
    }

    hydrateOrder = async (order) => {
        if (!order) return null;
        const plainOrder = order.toObject ? order.toObject() : order;
        const productIds = plainOrder.products.map(product => product.productId);
        const products = await productModel.find({ _id: { $in: productIds } });
        const productMap = products.reduce((map, product) => {
            map[product._id.toString()] = product;
            return map;
        }, {});

        return {
            ...plainOrder,
            products: plainOrder.products.map(product => {
                const productDoc = productMap[product.productId?.toString?.() || product.productId];
                return {
                    ...product,
                    productId: {
                        _id: product.productId,
                        name: productDoc?.name || product.name,
                        brand: productDoc?.brand || product.brand,
                        images: productDoc?.images || product.images || [],
                        price: product.price,
                        quantity: product.quantity,
                        discount: product.discount,
                        color: product.color,
                        size: product.size
                    }
                };
            })
        };
    }


    place_order = async (req, res) => {
        let createdOrder = null;
        try {
            const { products, shippingInfo, userId, paymentMethod = 'cod' } = req.body;
            const normalizedPaymentMethod = String(paymentMethod || 'cod').toLowerCase();

            if (!products || !shippingInfo || !userId) {
                throw new Error('Thiếu thông tin bắt buộc: products, shippingInfo hoặc userId');
            }
            if (!['cod', 'payos'].includes(normalizedPaymentMethod)) {
                throw new Error('Phương thức thanh toán không hợp lệ');
            }
            if (normalizedPaymentMethod === 'payos' && !payosService.isConfigured()) {
                throw new Error('Chưa cấu hình thanh toán QR PayOS. Vui lòng bổ sung PAYOS_CLIENT_ID, PAYOS_API_KEY và PAYOS_CHECKSUM_KEY trong file .env');
            }
            if (!Array.isArray(products) || products.length === 0) {
                throw new Error('Danh sách sản phẩm không hợp lệ');
            }

            const requiredShippingFields = ['name', 'phone', 'address', 'province', 'city', 'area'];
            const missingShippingFields = requiredShippingFields.filter(field => !shippingInfo[field]);
            if (missingShippingFields.length > 0) {
                throw new Error(`Thiếu thông tin địa chỉ giao hàng: ${missingShippingFields.join(', ')}`);
            }
            if (!validatePhoneNumber(shippingInfo.phone)) {
                throw new Error('Số điện thoại không hợp lệ');
            }

            const orderProducts = [];
            const cardIds = [];
            const stockUpdates = [];
            let subtotal = 0;

            for (const item of products) {
                const productId = item.productId?._id || item.productId;
                const quantity = Number(item.quantity || 0);
                if (!productId || quantity < 1) {
                    throw new Error('Sản phẩm hoặc số lượng không hợp lệ');
                }

                const productDoc = await productModel.findById(productId);
                if (!productDoc) {
                    throw new Error(`Không tìm thấy sản phẩm với ID: ${productId}`);
                }
                if (productDoc.stock < quantity) {
                    throw new Error(`Sản phẩm ${productDoc.name} không đủ số lượng trong kho (Còn ${productDoc.stock}, cần ${quantity})`);
                }

                const productPrice = this.calculateDiscountPrice(productDoc);
                subtotal += productPrice * quantity;

                orderProducts.push({
                    productId,
                    quantity,
                    price: Number(productDoc.price),
                    discount: Number(productDoc.discount || 0),
                    color: item.color || '',
                    size: item.size || '',
                    name: productDoc.name,
                    images: productDoc.images,
                    brand: productDoc.brand
                });

                stockUpdates.push({ productId, quantity });
                if (item._id) cardIds.push(item._id);
            }

            const shipping_fee = subtotal >= 500000 ? 0 : 40000;
            const totalPrice = subtotal + shipping_fee;
            const orderStatuses = this.getOrderStatuses();
            const paymentStatuses = this.getPaymentStatuses();

            createdOrder = await customerOrder.create({
                customerId: userId,
                shippingAddress: {
                    name: shippingInfo.name,
                    phone: shippingInfo.phone,
                    address: shippingInfo.address,
                    province: shippingInfo.province,
                    city: shippingInfo.city,
                    area: shippingInfo.area,
                    post: shippingInfo.post || ''
                },
                products: orderProducts,
                price: totalPrice,
                shipping_fee,
                payment_status: paymentStatuses.pending.id,
                delivery_status: orderStatuses.processing.id,
                payment_method: normalizedPaymentMethod,
                payment_provider: normalizedPaymentMethod === 'payos' ? 'payos' : '',
                date: moment(Date.now()).format('LLL')
            });

            let payment = null;
            if (normalizedPaymentMethod === 'payos') {
                try {
                    const orderCode = this.createPayosOrderCode();
                    const description = this.createPayosDescription(orderCode);
                    const payosItems = this.buildPayosItems(orderProducts);
                    if (shipping_fee > 0) {
                        payosItems.push({ name: 'Phi van chuyen', quantity: 1, price: shipping_fee });
                    }
                    const payosData = await payosService.createPaymentLink({
                        orderCode,
                        amount: totalPrice,
                        description,
                        buyerName: shippingInfo.name,
                        buyerPhone: shippingInfo.phone,
                        items: payosItems,
                        returnUrl: `${process.env.CLIENT_URL || 'http://localhost:3000'}/payment/qr/${createdOrder.id}`,
                        cancelUrl: `${process.env.CLIENT_URL || 'http://localhost:3000'}/payment/qr/${createdOrder.id}`
                    });

                    await paymentModel.create({
                        orderId: createdOrder._id,
                        orderCode,
                        provider: 'payos',
                        amount: totalPrice,
                        status: 'pending',
                        checkoutUrl: payosData.checkoutUrl || '',
                        qrCode: payosData.qrCode || '',
                        paymentLinkId: payosData.paymentLinkId || '',
                        description,
                        expiredAt: payosData.expiredAt || null,
                        rawResponse: payosData
                    });

                    createdOrder.payment_reference = String(orderCode);
                    createdOrder.payment_qr = payosData.qrCode || '';
                    createdOrder.checkout_url = payosData.checkoutUrl || '';
                    await createdOrder.save();

                    payment = {
                        provider: 'payos',
                        orderCode,
                        checkoutUrl: payosData.checkoutUrl || '',
                        qrCode: payosData.qrCode || '',
                        paymentLinkId: payosData.paymentLinkId || '',
                        expiredAt: payosData.expiredAt || null,
                        amount: totalPrice,
                        status: 'pending'
                    };
                } catch (paymentError) {
                    if (createdOrder?._id) await customerOrder.findByIdAndDelete(createdOrder._id);
                    throw paymentError;
                }
            }

            for (const item of stockUpdates) {
                await productModel.findByIdAndUpdate(item.productId, {
                    $inc: { stock: -item.quantity, sold: item.quantity }
                });
            }

            if (cardIds.length > 0) {
                await cardModel.deleteMany({ _id: { $in: cardIds } });
            }

            responseReturn(res, 200, {
                message: normalizedPaymentMethod === 'payos' ? 'Tạo đơn hàng và mã QR thanh toán thành công' : 'Đặt hàng thành công',
                orderId: createdOrder.id,
                paymentMethod: normalizedPaymentMethod,
                paymentStatus: createdOrder.payment_status,
                payment,
                shipping_fee,
                totalPrice
            });
        } catch (error) {
            console.error('Place order error:', error);
            responseReturn(res, 500, { message: error.message || 'Lỗi khi đặt hàng' });
        }
    }

    confirm_cod_payment = async (req, res) => {
        try {
            const order = await customerOrder.findById(req.params.orderId);
            if (!order) return responseReturn(res, 404, { message: 'Không tìm thấy đơn hàng' });
            if (order.payment_method !== 'cod') {
                return responseReturn(res, 400, { message: 'Đơn hàng này không phải phương thức COD' });
            }

            order.payment_status = this.getPaymentStatuses().paid.id;
            await order.save();
            responseReturn(res, 200, { message: 'Xác nhận thanh toán COD thành công', order });
        } catch (error) {
            responseReturn(res, 500, { message: error.message || 'Lỗi khi xác nhận thanh toán COD' });
        }
    }

    get_payment_status = async (req, res) => {
        const { orderId } = req.params;
        try {
            const order = await customerOrder.findById(orderId);
            if (!order) return responseReturn(res, 404, { message: 'Không tìm thấy đơn hàng' });

            let payment = await paymentModel.findOne({ orderId: order._id });
            if (payment && order.payment_method === 'payos' && payment.status === 'pending' && payosService.isConfigured()) {
                try {
                    const payosData = await payosService.getPaymentRequest(payment.orderCode || payment.paymentLinkId);
                    const internalStatus = payosService.toInternalStatus(payosData.status);
                    payment.status = internalStatus;
                    payment.rawResponse = payosData;
                    payment.checkoutUrl = payosData.checkoutUrl || payment.checkoutUrl;
                    payment.qrCode = payosData.qrCode || payment.qrCode;
                    await payment.save();

                    if (internalStatus === 'paid') {
                        order.payment_status = this.getPaymentStatuses().paid.id;
                        await order.save();
                    } else if (['cancelled', 'expired', 'failed'].includes(internalStatus)) {
                        order.payment_status = this.getPaymentStatuses().failed.id;
                        await order.save();
                    }
                } catch (statusError) {
                    console.error('PayOS status check error:', statusError.message);
                }
            }

            responseReturn(res, 200, {
                orderId: order.id,
                paymentMethod: order.payment_method,
                paymentStatus: order.payment_status,
                payment: payment ? {
                    provider: payment.provider,
                    orderCode: payment.orderCode,
                    checkoutUrl: payment.checkoutUrl,
                    qrCode: payment.qrCode,
                    paymentLinkId: payment.paymentLinkId,
                    expiredAt: payment.expiredAt,
                    amount: payment.amount,
                    status: payment.status
                } : null,
                order: await this.hydrateOrder(order)
            });
        } catch (error) {
            responseReturn(res, 500, { message: error.message || 'Lỗi khi kiểm tra trạng thái thanh toán' });
        }
    }

    payos_webhook = async (req, res) => {
        try {
            if (!payosService.verifyWebhook(req.body)) {
                return responseReturn(res, 400, { message: 'Chữ ký webhook PayOS không hợp lệ' });
            }

            const webhookData = req.body.data || {};
            const payment = await paymentModel.findOne({ orderCode: Number(webhookData.orderCode) });
            if (!payment) return responseReturn(res, 404, { message: 'Không tìm thấy giao dịch thanh toán' });

            const success = req.body.code === '00' && req.body.success === true;
            payment.status = success ? 'paid' : 'failed';
            payment.webhookData = req.body;
            await payment.save();

            const order = await customerOrder.findById(payment.orderId);
            if (order) {
                order.payment_status = success ? this.getPaymentStatuses().paid.id : this.getPaymentStatuses().failed.id;
                await order.save();
            }

            responseReturn(res, 200, { success: true, message: 'Đã nhận webhook PayOS' });
        } catch (error) {
            responseReturn(res, 500, { message: error.message || 'Lỗi xử lý webhook PayOS' });
        }
    }

    get_customer_dashboard_data = async (req, res) => {
        const { userId } = req.params;
        try {
            const recentOrdersRaw = await customerOrder.find({ customerId: new ObjectId(userId) })
                .sort({ createdAt: -1 })
                .limit(5);
            const recentOrders = await Promise.all(recentOrdersRaw.map(order => this.hydrateOrder(order)));
            const pendingOrder = await customerOrder.countDocuments({ customerId: new ObjectId(userId), delivery_status: 'pending' });
            const totalOrder = await customerOrder.countDocuments({ customerId: new ObjectId(userId) });
            const cancelledOrder = await customerOrder.countDocuments({ customerId: new ObjectId(userId), delivery_status: 'cancelled' });

            responseReturn(res, 200, { recentOrders, pendingOrder, totalOrder, cancelledOrder });
        } catch (error) {
            responseReturn(res, 500, { message: 'Lỗi máy chủ khi lấy dữ liệu dashboard' });
        }
    }

    get_orders = async (req, res) => {
        const { customerId, status } = req.params;
        try {
            const query = { customerId: new ObjectId(customerId) };
            if (status !== 'all') query.delivery_status = status;
            const ordersRaw = await customerOrder.find(query).sort({ createdAt: -1 });
            const orders = await Promise.all(ordersRaw.map(order => this.hydrateOrder(order)));
            responseReturn(res, 200, { orders });
        } catch (error) {
            responseReturn(res, 500, { message: 'Lỗi máy chủ khi lấy danh sách đơn hàng' });
        }
    }

    get_order_details = async (req, res) => {
        const { orderId } = req.params;
        try {
            const order = await customerOrder.findById(orderId);
            if (!order) return responseReturn(res, 404, { message: 'Không tìm thấy đơn hàng' });
            responseReturn(res, 200, { order: await this.hydrateOrder(order) });
        } catch (error) {
            responseReturn(res, 500, { message: 'Lỗi máy chủ khi lấy chi tiết đơn hàng' });
        }
    }

    get_admin_orders = async (req, res) => {
        let { page = 1, searchValue = '', parPage = 10 } = req.query;
        page = parseInt(page, 10);
        parPage = parseInt(parPage, 10);
        const skipPage = parPage * (page - 1);

        try {
            const query = {};
            if (searchValue) {
                query.$or = [
                    { 'shippingAddress.name': { $regex: searchValue, $options: 'i' } },
                    { 'shippingAddress.phone': { $regex: searchValue, $options: 'i' } }
                ];
            }

            const orders = await customerOrder.find(query)
                .skip(skipPage)
                .limit(parPage)
                .sort({ createdAt: -1 });
            const totalOrder = await customerOrder.countDocuments(query);
            responseReturn(res, 200, { orders, totalOrder });
        } catch (error) {
            responseReturn(res, 500, { message: error.message || 'Lỗi lấy danh sách đơn hàng' });
        }
    }

    get_admin_order = async (req, res) => {
        const { orderId } = req.params;
        try {
            const order = await customerOrder.findById(orderId);
            if (!order) return responseReturn(res, 404, { message: 'Không tìm thấy đơn hàng' });
            responseReturn(res, 200, { order: await this.hydrateOrder(order) });
        } catch (error) {
            responseReturn(res, 500, { message: 'Lỗi máy chủ khi lấy chi tiết đơn hàng' });
        }
    }


    admin_order_status_update = async (req, res) => {
        const { orderId } = req.params;
        const { status } = req.body;

        try {
            const orderStatuses = this.getOrderStatuses();
            if (!orderStatuses[status]) throw new Error('Trạng thái đơn hàng không hợp lệ');

            const order = await customerOrder.findById(orderId);
            if (!order) throw new Error('Không tìm thấy đơn hàng');

            const previousStatus = order.delivery_status;
            order.delivery_status = status;

            if (status === orderStatuses.cancelled.id && previousStatus !== orderStatuses.cancelled.id) {
                order.cancellation_reason = req.body.cancellation_reason || 'Admin hủy đơn';
                for (const product of order.products) {
                    await productModel.findByIdAndUpdate(product.productId, {
                        $inc: { stock: product.quantity, sold: -product.quantity }
                    });
                }
                await this.sendOrderCancellationNotification(order.customerId, orderId);
            }

            if (status === orderStatuses.completed.id && order.payment_method === 'cod') {
                order.payment_status = this.getPaymentStatuses().paid.id;
            }

            await order.save();
            responseReturn(res, 200, {
                message: 'Cập nhật trạng thái đơn hàng thành công',
                order,
                status: orderStatuses[status].name
            });
        } catch (error) {
            responseReturn(res, 500, { message: error.message || 'Lỗi máy chủ' });
        }
    }


    get_order_statuses = async (_req, res) => {
        try {
            const orderStatuses = this.getOrderStatuses();
            const paymentStatuses = this.getPaymentStatuses();
            const deliveryStatusOptions = Object.values(orderStatuses).map(status => ({
                value: status.id,
                label: status.name,
                description: status.description
            }));
            const paymentStatusOptions = Object.values(paymentStatuses).map(status => ({
                value: status.id,
                label: status.name,
                description: status.description
            }));

            responseReturn(res, 200, {
                orderStatusMap: orderStatuses,
                paymentStatusMap: paymentStatuses,
                orderStatuses,
                deliveryStatuses: deliveryStatusOptions,
                paymentStatuses: paymentStatusOptions
            });
        } catch (error) {
            responseReturn(res, 500, { message: error.message || 'Lỗi khi lấy danh sách trạng thái' });
        }
    }

    getOrderStatuses() {
        return {
            pending: { id: 'pending', name: 'Chờ xử lý', description: 'Đơn hàng đang chờ xác nhận' },
            processing: { id: 'processing', name: 'Đang xử lý', description: 'Đơn hàng đang được chuẩn bị' },
            shipped: { id: 'shipped', name: 'Đang giao hàng', description: 'Đơn hàng đã giao cho đơn vị vận chuyển' },
            delivered: { id: 'delivered', name: 'Đã giao hàng', description: 'Đơn hàng đã giao thành công' },
            completed: { id: 'completed', name: 'Hoàn thành', description: 'Đơn hàng đã hoàn thành' },
            cancelled: { id: 'cancelled', name: 'Đã hủy', description: 'Đơn hàng đã bị hủy' },
            returned: { id: 'returned', name: 'Đã hoàn trả', description: 'Đơn hàng đã được hoàn trả' }
        };
    }

    getPaymentStatuses() {
        return {
            unpaid: { id: 'unpaid', name: 'Chưa thanh toán', description: 'Đơn hàng chưa được thanh toán' },
            pending: { id: 'pending', name: 'Chờ thanh toán', description: 'Đang chờ xác nhận thanh toán' },
            paid: { id: 'paid', name: 'Đã thanh toán', description: 'Đơn hàng đã được thanh toán' },
            refunded: { id: 'refunded', name: 'Đã hoàn tiền', description: 'Tiền đã được hoàn trả cho khách hàng' },
            failed: { id: 'failed', name: 'Thanh toán thất bại', description: 'Thanh toán không thành công' },
            cancelled: { id: 'cancelled', name: 'Đã hủy thanh toán', description: 'Giao dịch đã bị hủy' },
            expired: { id: 'expired', name: 'Hết hạn thanh toán', description: 'Mã QR/link thanh toán đã hết hạn' }
        };
    }
}

module.exports = new OrderController();
