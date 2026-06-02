const { responseReturn } = require('../../utils/response');
const productModel = require('../../models/productModel');
const customerOrder = require('../../models/customerOrder');
const customerModel = require('../../models/customerModel');
const bannerModel = require('../../models/bannerModel');
const { mongo: { ObjectId } } = require('mongoose');
const formidable = require('formidable');

class DashboardController {
    get_admin_dashboard_data = async (_req, res) => {
        try {
            const totalProduct = await productModel.countDocuments();
            const totalOrder = await customerOrder.countDocuments();
            const totalCustomer = await customerModel.countDocuments();

            const totalSaleData = await customerOrder.aggregate([
                { $match: { payment_status: 'paid' } },
                { $group: { _id: null, totalAmount: { $sum: '$price' } } }
            ]);

            const monthlyDataRaw = await customerOrder.aggregate([
                {
                    $group: {
                        _id: {
                            month: { $month: '$createdAt' },
                            year: { $year: '$createdAt' }
                        },
                        totalOrders: { $sum: 1 },
                        totalSales: { $sum: '$price' }
                    }
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } }
            ]);

            const currentYear = new Date().getFullYear();
            const monthlyData = Array.from({ length: 12 }, (_, index) => {
                const month = index + 1;
                const item = monthlyDataRaw.find(row => row._id.month === month && row._id.year === currentYear);
                return {
                    month,
                    totalOrders: item?.totalOrders || 0,
                    totalSales: item?.totalSales || 0,
                    newCustomers: 0
                };
            });

            const orderStatusStatsRaw = await customerOrder.aggregate([
                { $group: { _id: '$delivery_status', count: { $sum: 1 } } }
            ]);
            const orderStatusStats = [
                orderStatusStatsRaw.find(s => s._id === 'delivered')?.count || 0,
                orderStatusStatsRaw.find(s => s._id === 'processing')?.count || 0,
                orderStatusStatsRaw.find(s => s._id === 'completed')?.count || 0,
                orderStatusStatsRaw.find(s => s._id === 'shipped')?.count || 0,
                orderStatusStatsRaw.find(s => s._id === 'cancelled')?.count || 0,
                orderStatusStatsRaw.find(s => s._id === 'pending')?.count || 0
            ];

            const paymentMethodStatsRaw = await customerOrder.aggregate([
                { $group: { _id: '$payment_status', count: { $sum: 1 } } }
            ]);
            const paymentMethodStats = [
                paymentMethodStatsRaw.find(s => s._id === 'paid')?.count || 0,
                paymentMethodStatsRaw.find(s => s._id === 'unpaid')?.count || 0,
                paymentMethodStatsRaw.find(s => s._id === 'pending')?.count || 0
            ];

            const topProducts = await productModel.find({})
                .sort({ sold: -1, createdAt: -1 })
                .limit(5)
                .select('name images sold price discount')
                .lean();

            const recentOrders = await customerOrder.find({})
                .sort({ createdAt: -1 })
                .limit(5)
                .lean();

            const recentCustomers = await customerModel.find({})
                .sort({ createdAt: -1 })
                .limit(5)
                .select('name email image createdAt')
                .lean();

            responseReturn(res, 200, {
                totalProduct,
                totalOrder,
                totalCustomer,
                totalSeller: totalCustomer, // giữ tương thích với UI cũ, nhãn frontend đã đổi thành khách hàng
                totalSale: totalSaleData.length > 0 ? totalSaleData[0].totalAmount : 0,
                monthlyData,
                orderStatusStats,
                paymentMethodStats,
                topProducts: topProducts.map(product => ({
                    ...product,
                    totalSold: product.sold || 0,
                    totalRevenue: (product.sold || 0) * (product.price || 0)
                })),
                recentOrders,
                recentOrder: recentOrders,
                recentCustomers,
                newSellers: recentCustomers // giữ tương thích với UI cũ
            });
        } catch (error) {
            responseReturn(res, 500, { error: error.message });
        }
    }

    add_banner = async (req, res) => {
        const form = formidable({ multiples: false });
        form.parse(req, async (err, field, files) => {
            if (err) return responseReturn(res, 400, { error: 'Lỗi xử lý biểu mẫu banner' });
            const { productId } = field;
            const { mainban } = files;
            if (!productId || !mainban) return responseReturn(res, 400, { error: 'Thiếu sản phẩm hoặc ảnh banner' });

            const cloudinaryConfig = require('../../config/cloudinary');
            try {
                const product = await productModel.findById(productId);
                if (!product) return responseReturn(res, 404, { error: 'Sản phẩm không tồn tại' });

                const result = await cloudinaryConfig.uploader.upload(mainban.filepath, { folder: 'banners' });
                const banner = await bannerModel.create({
                    productId,
                    banner: result.url || result.secure_url,
                    link: product.slug
                });
                responseReturn(res, 200, { banner, message: 'Thêm banner thành công' });
            } catch (error) {
                responseReturn(res, 500, { error: error.message });
            }
        });
    }

    get_banner = async (req, res) => {
        const { productId } = req.params;
        try {
            const banner = await bannerModel.findOne({ productId: new ObjectId(productId) });
            responseReturn(res, 200, { banner });
        } catch (error) {
            responseReturn(res, 500, { error: error.message });
        }
    }

    update_banner = async (req, res) => {
        const { bannerId } = req.params;
        const form = formidable({ multiples: false });
        form.parse(req, async (err, _field, files) => {
            if (err) return responseReturn(res, 400, { error: 'Lỗi xử lý biểu mẫu banner' });
            const { mainban } = files;
            if (!mainban) return responseReturn(res, 400, { error: 'Thiếu ảnh banner' });

            const cloudinaryConfig = require('../../config/cloudinary');
            try {
                const result = await cloudinaryConfig.uploader.upload(mainban.filepath, { folder: 'banners' });
                const banner = await bannerModel.findByIdAndUpdate(
                    bannerId,
                    { banner: result.url || result.secure_url },
                    { new: true }
                );
                responseReturn(res, 200, { banner, message: 'Cập nhật banner thành công' });
            } catch (error) {
                responseReturn(res, 500, { error: error.message });
            }
        });
    }

    get_banners = async (_req, res) => {
        try {
            const banners = await bannerModel.aggregate([{ $sample: { size: 5 } }]);
            responseReturn(res, 200, { banners });
        } catch (error) {
            responseReturn(res, 500, { error: error.message });
        }
    }
}

module.exports = new DashboardController();
