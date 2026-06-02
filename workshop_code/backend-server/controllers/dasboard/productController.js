const formidable = require('formidable');
const { responseReturn } = require('../../utils/response');
const cloudinaryConfig = require('../../config/cloudinary');
const productModel = require('../../models/productModel');
const { createSlug } = require('../../utils/createSlug');

const parseArrayField = (value) => {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
        try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [parsed];
        } catch (_) {
            return value.split(',').map(item => item.trim()).filter(Boolean);
        }
    }
    return [value];
};

class ProductController {
    add_product = async (req, res) => {
        const form = formidable({ multiples: true });

        form.parse(req, async (err, field, files) => {
            if (err) {
                return responseReturn(res, 400, { error: 'Lỗi khi xử lý biểu mẫu' });
            }

            const { name, category, description, stock, price, discount, brand, size, color, tags } = field;
            const { images } = files;

            if (!name || !category || !price || !stock || !images || !size || !color) {
                return responseReturn(res, 400, {
                    error: 'Vui lòng cung cấp đầy đủ thông tin: tên, danh mục, giá, số lượng, hình ảnh, kích thước, màu sắc'
                });
            }

            try {
                const trimmedName = name.toString().trim();
                const slug = await createSlug(trimmedName, productModel);
                const imageFiles = Array.isArray(images) ? images : [images];
                const allImageUrl = [];

                for (const image of imageFiles) {
                    const result = await cloudinaryConfig.uploader.upload(image.filepath, { folder: 'products' });
                    allImageUrl.push(result.url || result.secure_url);
                }

                const product = await productModel.create({
                    name: trimmedName,
                    slug,
                    category: category.toString().trim(),
                    description: description ? description.toString() : '',
                    stock: parseInt(stock, 10),
                    price: parseInt(price, 10),
                    discount: parseInt(discount, 10) || 0,
                    images: allImageUrl,
                    brand: brand ? brand.toString().trim() : '',
                    size: parseArrayField(size),
                    color: parseArrayField(color),
                    tags: parseArrayField(tags)
                });

                responseReturn(res, 201, { product, message: 'Thêm sản phẩm thành công' });
            } catch (error) {
                responseReturn(res, 500, { error: 'Lỗi server khi thêm sản phẩm: ' + error.message });
            }
        });
    };

    products_get = async (req, res) => {
        const { page = 1, searchValue = '', parPage = 10, tagFilter } = req.query;
        const skipPage = parseInt(parPage, 10) * (parseInt(page, 10) - 1);

        try {
            const query = {};
            if (tagFilter) query.tags = { $in: Array.isArray(tagFilter) ? tagFilter : [tagFilter] };
            if (searchValue) query.$text = { $search: searchValue };

            const products = await productModel.find(query)
                .skip(skipPage)
                .limit(parseInt(parPage, 10))
                .sort({ createdAt: -1 });
            const totalProduct = await productModel.countDocuments(query);

            responseReturn(res, 200, { products, totalProduct });
        } catch (error) {
            responseReturn(res, 500, { error: 'Lỗi server khi lấy danh sách sản phẩm: ' + error.message });
        }
    };

    product_delete = async (req, res) => {
        const { productId } = req.params;
        try {
            const product = await productModel.findByIdAndDelete(productId);
            if (!product) {
                return responseReturn(res, 404, { error: 'Sản phẩm không tồn tại' });
            }
            return responseReturn(res, 200, {
                message: 'Xóa sản phẩm thành công',
                productId: product._id.toString()
            });
        } catch (error) {
            return responseReturn(res, 500, { error: 'Lỗi server khi xóa sản phẩm: ' + error.message });
        }
    };

    product_details = async (req, res) => {
        const { productId } = req.params;
        try {
            const product = await productModel.findById(productId);
            if (!product) return responseReturn(res, 404, { error: 'Sản phẩm không tồn tại' });
            responseReturn(res, 200, { product });
        } catch (error) {
            responseReturn(res, 500, { error: 'Lỗi server khi lấy chi tiết sản phẩm: ' + error.message });
        }
    };

    product_update = async (req, res) => {
        const { name, description, stock, price, category, discount, brand, productId, size, color, tags } = req.body;
        if (!productId || !name || !category || !price || !stock || !size || !color) {
            return responseReturn(res, 400, {
                error: 'Vui lòng cung cấp đầy đủ thông tin: productId, tên, danh mục, giá, số lượng, kích thước, màu sắc'
            });
        }

        try {
            const trimmedName = name.toString().trim();
            const slug = await createSlug(trimmedName, productModel, productId);
            const product = await productModel.findByIdAndUpdate(
                productId,
                {
                    name: trimmedName,
                    slug,
                    description: description ? description.toString() : '',
                    stock: parseInt(stock, 10),
                    price: parseInt(price, 10),
                    category: category.toString().trim(),
                    discount: parseInt(discount, 10) || 0,
                    brand: brand ? brand.toString().trim() : '',
                    size: parseArrayField(size),
                    color: parseArrayField(color),
                    tags: parseArrayField(tags)
                },
                { new: true }
            );

            if (!product) return responseReturn(res, 404, { error: 'Sản phẩm không tồn tại' });
            responseReturn(res, 200, { product, message: 'Cập nhật sản phẩm thành công' });
        } catch (error) {
            responseReturn(res, 500, { error: 'Lỗi server khi cập nhật sản phẩm: ' + error.message });
        }
    };

    product_image_update = async (req, res) => {
        const form = formidable({ multiples: true });

        form.parse(req, async (err, field, files) => {
            const { oldImage, productId } = field;
            const { newImage } = files;

            if (err || !oldImage || !productId || !newImage) {
                return responseReturn(res, 400, { error: 'Thiếu dữ liệu cập nhật hình ảnh' });
            }

            try {
                const product = await productModel.findById(productId);
                if (!product) return responseReturn(res, 404, { error: 'Sản phẩm không tồn tại' });

                const uploadResult = await cloudinaryConfig.uploader.upload(newImage.filepath, { folder: 'products' });
                const newImageUrl = uploadResult.url || uploadResult.secure_url;
                const images = product.images.map(img => img === oldImage ? newImageUrl : img);

                const updatedProduct = await productModel.findByIdAndUpdate(productId, { images }, { new: true });
                responseReturn(res, 200, { product: updatedProduct, message: 'Cập nhật hình ảnh thành công' });
            } catch (error) {
                responseReturn(res, 500, { error: 'Lỗi server khi cập nhật hình ảnh: ' + error.message });
            }
        });
    };

    discount_products_get = async (req, res) => {
        const { page = 1, searchValue = '', parPage = 10 } = req.query;
        const skipPage = parseInt(parPage, 10) * (parseInt(page, 10) - 1);
        try {
            const query = { discount: { $gt: 0 } };
            if (searchValue) query.$text = { $search: searchValue };

            const products = await productModel.find(query)
                .skip(skipPage)
                .limit(parseInt(parPage, 10))
                .sort({ createdAt: -1 });
            const totalProduct = await productModel.countDocuments(query);

            responseReturn(res, 200, { products, totalProduct });
        } catch (error) {
            responseReturn(res, 500, { error: 'Lỗi server khi lấy sản phẩm giảm giá: ' + error.message });
        }
    };
}

module.exports = new ProductController();
