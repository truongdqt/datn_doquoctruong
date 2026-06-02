const cardModel = require('../../models/cardModel')
const { responseReturn } = require('../../utils/response')
const { mongo: {ObjectId}} = require('mongoose')
const wishlistModel = require('../../models/wishlistModel')

class cardController {
    add_to_card = async(req, res) => {
        const { userId, productId, quantity, color, size } = req.body

        if (!userId || !productId || !quantity || !color || !size) {
            return responseReturn(res, 400, { 
                success: false,
                message: "Vui lòng điền đầy đủ thông tin",
                requiredFields: ['userId', 'productId', 'quantity', 'color', 'size']
            })
        }

        try {
            const product = await cardModel.findOne({
                productId,
                userId,
                color,
                size
            })

            if (product) {
                return responseReturn(res, 400, { 
                    success: false,
                    message: "Sản phẩm với màu sắc và kích thước này đã có trong giỏ hàng",
                    productId
                })
            }

            const newProduct = await cardModel.create({
                userId,
                productId,
                quantity,
                color,
                size
            })

            return responseReturn(res, 201, {
                success: true,
                message: "Thêm vào giỏ hàng thành công",
                data: {
                    product: newProduct
                }
            })
        } catch (error) {
            console.error('Lỗi khi thêm vào giỏ hàng:', error.message)
            return responseReturn(res, 500, { 
                success: false,
                message: "Lỗi máy chủ",
                error: error.message
            })
        }
    }

    get_card_products = async(req, res) => {
        const { userId } = req.params

        if (!userId) {
            return responseReturn(res, 400, {
                success: false,
                message: "Vui lòng cung cấp ID người dùng"
            })
        }

        try {
            if (!ObjectId.isValid(userId)) {
                return responseReturn(res, 400, {
                    success: false,
                    message: "ID người dùng không hợp lệ"
                })
            }

            const products = await cardModel.aggregate([
                { $match: { userId: new ObjectId(userId) } },
                {
                    $lookup: {
                        from: 'products',
                        localField: 'productId',
                        foreignField: '_id',
                        as: 'productInfo'
                    }
                },
                { $unwind: '$productInfo' },
                {
                    $addFields: {
                        isOutOfStock: { $lt: ['$productInfo.stock', '$quantity'] },
                        productPrice: {
                            $cond: {
                                if: { $gt: ['$productInfo.discount', 0] },
                                then: {
                                    $subtract: [
                                        '$productInfo.price',
                                        { $floor: { $multiply: ['$productInfo.price', { $divide: ['$productInfo.discount', 100] }] } }
                                    ]
                                },
                                else: '$productInfo.price'
                            }
                        }
                    }
                },
                {
                    $project: {
                        _id: 1,
                        quantity: 1,
                        color: 1,
                        size: 1,
                        productInfo: 1,
                        isOutOfStock: 1,
                        productPrice: 1
                    }
                }
            ])

            const outOfStockProduct = products.filter(product => product.isOutOfStock)
            const buyableProducts = products.filter(product => !product.isOutOfStock)
            const totalPrice = buyableProducts.reduce((sum, product) => sum + product.productPrice * product.quantity, 0)
            const totalItems = products.reduce((sum, product) => sum + product.quantity, 0)

            const card_products = products.length > 0 ? [{
                shopName: 'Cửa hàng',
                products,
                price: totalPrice
            }] : []

            return responseReturn(res, 200, {
                success: true,
                data: {
                    card_products,
                    summary: {
                        totalPrice,
                        totalItems,
                        shippingFee: totalPrice >= 500000 || totalPrice === 0 ? 0 : 40000,
                        outOfStockCount: outOfStockProduct.length,
                        buyableItems: buyableProducts.reduce((sum, product) => sum + product.quantity, 0)
                    },
                    outOfStockProducts: outOfStockProduct
                }
            })
        } catch (error) {
            console.error('Lỗi khi lấy thông tin giỏ hàng:', error.message)
            return responseReturn(res, 500, {
                success: false,
                message: "Lỗi máy chủ",
                error: error.message
            })
        }
    }

    delete_card_products = async (req, res) => {
        const { card_id } = req.params

        if (!card_id) {
            return responseReturn(res, 400, { 
                success: false,
                message: "Vui lòng cung cấp ID giỏ hàng"
            })
        }

        try {
            if (!ObjectId.isValid(card_id)) {
                return responseReturn(res, 400, { 
                    success: false,
                    message: "ID giỏ hàng không hợp lệ"
                })
            }

            const product = await cardModel.findById(card_id)
            if (!product) {
                return responseReturn(res, 404, { 
                    success: false,
                    message: "Không tìm thấy sản phẩm trong giỏ hàng"
                })
            }

            await cardModel.findByIdAndDelete(card_id)
            return responseReturn(res, 200, { 
                success: true,
                message: "Xóa sản phẩm khỏi giỏ hàng thành công",
                data: {
                    deletedProductId: card_id
                }
            })
        } catch (error) {
            console.error('Lỗi khi xóa sản phẩm:', error.message)
            return responseReturn(res, 500, { 
                success: false,
                message: "Lỗi máy chủ",
                error: error.message
            })
        }
    }

    quantity_inc = async (req, res) => {
        const { card_id } = req.params

        if (!card_id) {
            return responseReturn(res, 400, { 
                success: false,
                message: "Vui lòng cung cấp ID giỏ hàng"
            })
        }

        try {
            if (!ObjectId.isValid(card_id)) {
                return responseReturn(res, 400, { 
                    success: false,
                    message: "ID giỏ hàng không hợp lệ"
                })
            }

            const product = await cardModel.findById(card_id)
            if (!product) {
                return responseReturn(res, 404, { 
                    success: false,
                    message: "Không tìm thấy sản phẩm trong giỏ hàng"
                })
            }

            const updatedProduct = await cardModel.findByIdAndUpdate(
                card_id, 
                { quantity: product.quantity + 1 },
                { new: true }
            )

            return responseReturn(res, 200, { 
                success: true,
                message: "Cập nhật số lượng thành công",
                data: {
                    product: updatedProduct
                }
            })
        } catch (error) {
            console.error('Lỗi khi tăng số lượng:', error.message)
            return responseReturn(res, 500, { 
                success: false,
                message: "Lỗi máy chủ",
                error: error.message
            })
        }
    }

    quantity_dec = async (req, res) => {
        const { card_id } = req.params

        if (!card_id) {
            return responseReturn(res, 400, { 
                success: false,
                message: "Vui lòng cung cấp ID giỏ hàng"
            })
        }

        try {
            if (!ObjectId.isValid(card_id)) {
                return responseReturn(res, 400, { 
                    success: false,
                    message: "ID giỏ hàng không hợp lệ"
                })
            }

            const product = await cardModel.findById(card_id)
            if (!product) {
                return responseReturn(res, 404, { 
                    success: false,
                    message: "Không tìm thấy sản phẩm trong giỏ hàng"
                })
            }

            if (product.quantity <= 1) {
                return responseReturn(res, 400, { 
                    success: false,
                    message: "Số lượng không thể nhỏ hơn 1",
                    currentQuantity: product.quantity
                })
            }

            const updatedProduct = await cardModel.findByIdAndUpdate(
                card_id, 
                { quantity: product.quantity - 1 },
                { new: true }
            )

            return responseReturn(res, 200, { 
                success: true,
                message: "Cập nhật số lượng thành công",
                data: {
                    product: updatedProduct
                }
            })
        } catch (error) {
            console.error('Lỗi khi giảm số lượng:', error.message)
            return responseReturn(res, 500, { 
                success: false,
                message: "Lỗi máy chủ",
                error: error.message
            })
        }
    }

    add_wishlist = async (req, res) => {
        const { slug } = req.body

        if (!slug) {
            return responseReturn(res, 400, { 
                success: false,
                message: "Vui lòng cung cấp mã sản phẩm"
            })
        }

        try {
            const product = await wishlistModel.findOne({ slug })
            if (product) {
                return responseReturn(res, 400, { 
                    success: false,
                    message: "Sản phẩm đã có trong danh sách yêu thích",
                    productId: product._id
                })
            }

            const newWishlist = await wishlistModel.create(req.body)
            return responseReturn(res, 201, { 
                success: true,
                message: "Thêm vào danh sách yêu thích thành công",
                data: {
                    wishlist: newWishlist
                }
            })
        } catch (error) {
            console.error('Lỗi khi thêm vào danh sách yêu thích:', error.message)
            return responseReturn(res, 500, { 
                success: false,
                message: "Lỗi máy chủ",
                error: error.message
            })
        }
    }

    get_wishlist = async (req, res) => {
        const { userId } = req.params

        if (!userId) {
            return responseReturn(res, 400, { 
                success: false,
                message: "Vui lòng cung cấp ID người dùng"
            })
        }

        try {
            if (!ObjectId.isValid(userId)) {
                return responseReturn(res, 400, { 
                    success: false,
                    message: "ID người dùng không hợp lệ"
                })
            }

            const wishlists = await wishlistModel.find({ userId })
            return responseReturn(res, 200, {
                success: true,
                data: {
                    wishlistCount: wishlists.length,
                    wishlists
                }
            })
        } catch (error) {
            console.error('Lỗi khi lấy danh sách yêu thích:', error.message)
            return responseReturn(res, 500, { 
                success: false,
                message: "Lỗi máy chủ",
                error: error.message
            })
        }
    }

    remove_wishlist = async (req, res) => {
        const { wishlistId } = req.params

        if (!wishlistId) {
            return responseReturn(res, 400, { 
                success: false,
                message: "Vui lòng cung cấp ID danh sách yêu thích"
            })
        }

        try {
            if (!ObjectId.isValid(wishlistId)) {
                return responseReturn(res, 400, { 
                    success: false,
                    message: "ID danh sách yêu thích không hợp lệ"
                })
            }

            const wishlist = await wishlistModel.findByIdAndDelete(wishlistId)
            if (!wishlist) {
                return responseReturn(res, 404, { 
                    success: false,
                    message: "Không tìm thấy sản phẩm trong danh sách yêu thích"
                })
            }

            return responseReturn(res, 200, {
                success: true,
                message: "Xóa sản phẩm khỏi danh sách yêu thích thành công",
                data: {
                    deletedWishlistId: wishlistId
                }
            })
        } catch (error) {
            console.error('Lỗi khi xóa khỏi danh sách yêu thích:', error.message)
            return responseReturn(res, 500, { 
                success: false,
                message: "Lỗi máy chủ",
                error: error.message
            })
        }
    }
}

module.exports = new cardController()