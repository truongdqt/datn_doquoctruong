const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const adminModel = require('../models/adminModel');
const customerModel = require('../models/customerModel');
const categoryModel = require('../models/categoryModel');
const productModel = require('../models/productModel');
const bannerModel = require('../models/bannerModel');
const ShippingFee = require('../models/ShippingFee');
const ShippingAddress = require('../models/ShippingAddress');
const sellerCustomerModel = require('../models/chat/sellerCustomerModel');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const DB_URL =
    process.env.DB_URL ||
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/clothing_store';

const BACKEND_PORT = process.env.PORT || process.env.BACKEND_PORT || 5000;
const API_PUBLIC_URL = process.env.API_PUBLIC_URL || `http://localhost:${BACKEND_PORT}`;
const fashion = (fileName) => `${API_PUBLIC_URL}/public/fashion/${fileName}`;
const imageA = fashion('product-tee.svg');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123456';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Admin';
const ADMIN_IMAGE = process.env.ADMIN_IMAGE || '/images/admin.png';

const USER_EMAIL = process.env.SEED_USER_EMAIL || 'user@example.com';
const USER_PASSWORD = process.env.SEED_USER_PASSWORD || 'User@123456';
const USER_NAME = process.env.SEED_USER_NAME || 'Nguyễn Văn Mua';

const toSlug = (value) => String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-+/g, '-');

const categories = [
    { name: 'Nam', image: fashion('category-men.svg') },
    { name: 'Nữ', image: fashion('category-women.svg') },
    { name: 'Trẻ em', image: fashion('category-kids.svg') },
    { name: 'Áo thun', image: fashion('category-tee.svg') },
    { name: 'Sơ mi', image: fashion('category-shirt.svg') },
    { name: 'Quần jeans', image: fashion('category-jeans.svg') },
    { name: 'Váy đầm', image: fashion('category-dress.svg') },
    { name: 'Phụ kiện', image: fashion('category-accessories.svg') }
];

const products = [
    {
        name: 'Áo thun basic cotton unisex', category: 'Áo thun', brand: 'Fashion House', price: 159000,
        stock: 100, discount: 10, rating: 4.7, sold: 135,
        description: 'Áo thun cotton mềm, form regular, phù hợp mặc hằng ngày hoặc phối layer.',
        images: [fashion('product-tee.svg'), fashion('product-homewear.svg')], size: ['S', 'M', 'L', 'XL'], color: ['Trắng', 'Đen', 'Be'], tags: ['basic', 'cotton', 'unisex']
    },
    {
        name: 'Áo polo nam form regular', category: 'Nam', brand: 'Modern Wear', price: 249000,
        stock: 80, discount: 15, rating: 4.6, sold: 98,
        description: 'Áo polo chất pique đứng form, dễ phối với quần jeans hoặc quần tây.',
        images: [fashion('product-polo.svg'), fashion('product-shirt-men.svg')], size: ['M', 'L', 'XL', 'XXL'], color: ['Đen', 'Xanh navy', 'Trắng'], tags: ['polo', 'nam', 'office casual']
    },
    {
        name: 'Áo sơ mi công sở nữ', category: 'Nữ', brand: 'Office Lady', price: 329000,
        stock: 65, discount: 8, rating: 4.8, sold: 142,
        description: 'Áo sơ mi nữ dáng thanh lịch, chất vải nhẹ, phù hợp đi làm và gặp khách hàng.',
        images: [fashion('product-shirt-women.svg'), fashion('product-skirt.svg')], size: ['S', 'M', 'L'], color: ['Trắng', 'Hồng nhạt', 'Xanh nhạt'], tags: ['sơ mi', 'nữ', 'công sở']
    },
    {
        name: 'Áo sơ mi nam Oxford', category: 'Sơ mi', brand: 'Gentle Fit', price: 359000,
        stock: 70, discount: 0, rating: 4.5, sold: 76,
        description: 'Áo sơ mi Oxford nam chất vải dày vừa, phù hợp phong cách smart casual.',
        images: [fashion('product-shirt-men.svg'), fashion('product-polo.svg')], size: ['M', 'L', 'XL'], color: ['Trắng', 'Xanh biển', 'Ghi'], tags: ['oxford', 'nam', 'smart casual']
    },
    {
        name: 'Quần jeans nữ ống đứng', category: 'Quần jeans', brand: 'Denim Lab', price: 429000,
        stock: 55, discount: 12, rating: 4.7, sold: 131,
        description: 'Quần jeans nữ ống đứng, chất denim co giãn nhẹ, tôn dáng và dễ phối đồ.',
        images: [fashion('product-jeans-women.svg'), fashion('product-shirt-women.svg')], size: ['26', '27', '28', '29', '30'], color: ['Xanh nhạt', 'Xanh đậm'], tags: ['jeans', 'nữ', 'ống đứng']
    },
    {
        name: 'Quần jeans nam slim fit', category: 'Nam', brand: 'Denim Lab', price: 459000,
        stock: 60, discount: 5, rating: 4.4, sold: 119,
        description: 'Quần jeans nam slim fit, đường may chắc, phù hợp mặc đi làm hoặc đi chơi.',
        images: [fashion('product-jeans-men.svg'), fashion('product-shirt-men.svg')], size: ['29', '30', '31', '32', '34'], color: ['Xanh đậm', 'Đen'], tags: ['jeans', 'nam', 'slim fit']
    },
    {
        name: 'Quần tây nam basic', category: 'Nam', brand: 'Office Man', price: 399000,
        stock: 75, discount: 8, rating: 4.5, sold: 124,
        description: 'Quần tây nam form cơ bản, chất vải ít nhăn, phù hợp môi trường công sở.',
        images: [fashion('product-trousers.svg'), fashion('product-shirt-men.svg')], size: ['29', '30', '31', '32', '34'], color: ['Đen', 'Xám', 'Nâu'], tags: ['quần tây', 'nam', 'công sở']
    },
    {
        name: 'Quần short kaki unisex', category: 'Áo thun', brand: 'Daily Fit', price: 219000,
        stock: 90, discount: 0, rating: 4.3, sold: 87,
        description: 'Quần short kaki chất dày vừa, dễ mặc trong sinh hoạt hằng ngày.',
        images: [fashion('product-shorts.svg'), fashion('product-tee.svg')], size: ['S', 'M', 'L', 'XL'], color: ['Be', 'Đen', 'Rêu'], tags: ['short', 'kaki', 'unisex']
    },
    {
        name: 'Đầm midi công sở', category: 'Váy đầm', brand: 'Office Lady', price: 499000,
        stock: 45, discount: 10, rating: 4.9, sold: 133,
        description: 'Đầm midi dáng gọn, đường cắt tối giản, phù hợp đi làm và sự kiện nhẹ.',
        images: [fashion('product-dress.svg'), fashion('product-skirt.svg')], size: ['S', 'M', 'L'], color: ['Đen', 'Kem', 'Xanh navy'], tags: ['đầm', 'midi', 'công sở']
    },
    {
        name: 'Chân váy chữ A', category: 'Nữ', brand: 'Minimal Chic', price: 299000,
        stock: 58, discount: 7, rating: 4.4, sold: 126,
        description: 'Chân váy chữ A dễ phối áo sơ mi, áo thun hoặc áo kiểu.',
        images: [fashion('product-skirt.svg'), fashion('product-shirt-women.svg')], size: ['S', 'M', 'L'], color: ['Đen', 'Be', 'Nâu'], tags: ['chân váy', 'chữ A', 'nữ']
    },
    {
        name: 'Bộ mặc nhà nữ mềm mại', category: 'Nữ', brand: 'Home Comfort', price: 269000,
        stock: 72, discount: 20, rating: 4.6, sold: 151,
        description: 'Bộ mặc nhà chất vải mềm, thoáng, phù hợp sinh hoạt hằng ngày.',
        images: [fashion('product-homewear.svg'), fashion('product-tee.svg')], size: ['S', 'M', 'L', 'XL'], color: ['Kem', 'Hồng nhạt', 'Xanh nhạt'], tags: ['homewear', 'nữ', 'thoải mái']
    },
    {
        name: 'Áo khoác chống nắng nhẹ', category: 'Nam', brand: 'Sun Guard', price: 349000,
        stock: 69, discount: 18, rating: 4.5, sold: 104,
        description: 'Áo khoác nhẹ, dễ gấp gọn, phù hợp đi làm và du lịch.',
        images: [fashion('product-jacket.svg'), fashion('product-polo.svg')], size: ['M', 'L', 'XL', 'XXL'], color: ['Ghi', 'Xanh navy', 'Be'], tags: ['áo khoác', 'chống nắng', 'nam']
    },
    {
        name: 'Bộ quần áo bé trai năng động', category: 'Trẻ em', brand: 'Kids Joy', price: 199000,
        stock: 95, discount: 12, rating: 4.8, sold: 172,
        description: 'Set đồ trẻ em cotton mềm, đường may chắc chắn, dễ vận động.',
        images: [fashion('product-kids.svg'), fashion('product-tee.svg')], size: ['2Y', '4Y', '6Y', '8Y'], color: ['Xanh', 'Vàng', 'Trắng'], tags: ['trẻ em', 'cotton', 'set đồ']
    },
    {
        name: 'Túi tote canvas', category: 'Phụ kiện', brand: 'Canvas House', price: 129000,
        stock: 120, discount: 0, rating: 4.2, sold: 150,
        description: 'Túi tote canvas đơn giản, chứa được laptop nhỏ, sách và vật dụng cá nhân.',
        images: [fashion('product-tote.svg'), fashion('product-hat.svg')], size: ['Free size'], color: ['Trắng', 'Đen', 'Be'], tags: ['tote', 'canvas', 'phụ kiện']
    },
    {
        name: 'Nón bucket basic', category: 'Phụ kiện', brand: 'Daily Fit', price: 99000,
        stock: 110, discount: 5, rating: 4.1, sold: 137,
        description: 'Nón bucket basic, chất vải nhẹ, phù hợp phối đồ streetwear.',
        images: [fashion('product-hat.svg'), fashion('product-tote.svg')], size: ['Free size'], color: ['Đen', 'Be', 'Xanh rêu'], tags: ['nón', 'bucket', 'streetwear']
    }
];

const shippingFees = [
    { provinceCode: '01', districtCode: '001', wardCode: '00001', fee: 30000 },
    { provinceCode: '01', districtCode: '002', wardCode: '00002', fee: 30000 },
    { provinceCode: '01', districtCode: '003', wardCode: '00003', fee: 35000 },
    { provinceCode: '79', districtCode: '760', wardCode: '26734', fee: 30000 },
    { provinceCode: '79', districtCode: '760', wardCode: '26740', fee: 30000 },
    { provinceCode: '79', districtCode: '769', wardCode: '27163', fee: 35000 },
    { provinceCode: '79', districtCode: '777', wardCode: '27478', fee: 35000 },
    { provinceCode: '48', districtCode: '490', wardCode: '20194', fee: 35000 },
    { provinceCode: '48', districtCode: '491', wardCode: '20257', fee: 35000 },
    { provinceCode: '31', districtCode: '303', wardCode: '11371', fee: 40000 },
    { provinceCode: '31', districtCode: '304', wardCode: '11411', fee: 40000 },
    { provinceCode: '92', districtCode: '916', wardCode: '31117', fee: 40000 },
    { provinceCode: '92', districtCode: '917', wardCode: '31149', fee: 40000 }
];

async function seedAdmin() {
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const admin = await adminModel.findOneAndUpdate(
        { email: ADMIN_EMAIL },
        {
            name: ADMIN_NAME,
            email: ADMIN_EMAIL,
            password: hashedPassword,
            image: ADMIN_IMAGE,
            role: 'admin'
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log(`Admin/người bán: ${admin.email} / ${ADMIN_PASSWORD}`);
    return admin;
}

async function seedCustomer() {
    const hashedPassword = await bcrypt.hash(USER_PASSWORD, 10);
    const customer = await customerModel.findOneAndUpdate(
        { email: USER_EMAIL },
        {
            name: USER_NAME,
            email: USER_EMAIL,
            password: hashedPassword,
            method: 'manual',
            image: {
                public_id: 'seed-user-avatar',
                url: imageA
            }
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await sellerCustomerModel.updateOne(
        { myId: customer._id.toString() },
        { $setOnInsert: { myId: customer._id.toString(), myFriends: [] } },
        { upsert: true }
    );

    await ShippingAddress.updateOne(
        { userId: customer._id, isDefault: true },
        {
            $set: {
                userId: customer._id,
                name: USER_NAME,
                phone: '0909123456',
                address: '123 Nguyễn Huệ',
                province: 'Thành phố Hồ Chí Minh',
                provinceCode: '79',
                city: 'Quận 1',
                cityCode: '760',
                area: 'Phường Bến Nghé',
                areaCode: '26734',
                post: '700000',
                isDefault: true
            }
        },
        { upsert: true }
    );

    console.log(`User/người mua: ${customer.email} / ${USER_PASSWORD}`);
    return customer;
}

async function seedCategories() {
    for (const item of categories) {
        await categoryModel.findOneAndUpdate(
            { slug: toSlug(item.name) },
            { ...item, slug: toSlug(item.name) },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
    }
    console.log(`Danh mục: ${categories.length}`);
}

async function seedProducts() {
    const savedProducts = [];
    for (const item of products) {
        const slug = toSlug(item.name);
        const product = await productModel.findOneAndUpdate(
            { slug },
            { ...item, slug },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        savedProducts.push(product);
    }
    console.log(`Sản phẩm thời trang demo: ${savedProducts.length}`);
    return savedProducts;
}

async function seedBanners(savedProducts) {
    const banners = [
        { product: savedProducts[0], banner: fashion('banner-summer.svg') },
        { product: savedProducts[2], banner: fashion('banner-new.svg') },
        { product: savedProducts[12], banner: fashion('banner-family.svg') }
    ];

    for (const item of banners) {
        if (!item.product) continue;
        await bannerModel.findOneAndUpdate(
            { productId: item.product._id },
            {
                productId: item.product._id,
                banner: item.banner,
                link: `/product/details/${item.product.slug}`
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
    }
    console.log(`Banner thời trang: ${banners.length}`);
}

async function seedShippingFees() {
    const operations = shippingFees.map((item) => ({
        updateOne: {
            filter: {
                provinceCode: item.provinceCode,
                districtCode: item.districtCode,
                wardCode: item.wardCode
            },
            update: { $set: item },
            upsert: true
        }
    }));
    await ShippingFee.bulkWrite(operations);
    console.log(`Phí vận chuyển: ${shippingFees.length}`);
}

async function run() {
    try {
        console.log(`Đang kết nối database: ${DB_URL}`);
        await mongoose.connect(DB_URL);
        console.log('Đã kết nối database');

        await seedAdmin();
        await seedCustomer();
        await seedCategories();
        const savedProducts = await seedProducts();
        await seedBanners(savedProducts);
        await seedShippingFees();

        console.log('Seed demo data hoàn tất. Có thể chạy lại nhiều lần mà không bị nhân đôi dữ liệu chính.');
    } catch (error) {
        console.error('Seed demo data failed:', error);
        process.exitCode = 1;
    } finally {
        await mongoose.connection.close();
        console.log('Đã đóng kết nối database');
    }
}

run();
