const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const customerModel = require('../models/customerModel');
const ShippingAddress = require('../models/ShippingAddress');
const sellerCustomerModel = require('../models/chat/sellerCustomerModel');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const DB_URL =
    process.env.DB_URL ||
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/clothing_store';

const USER_EMAIL = process.env.SEED_USER_EMAIL || 'user@example.com';
const USER_PASSWORD = process.env.SEED_USER_PASSWORD || 'User@123456';
const USER_NAME = process.env.SEED_USER_NAME || 'Nguyễn Văn Mua';
const API_PUBLIC_URL = process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`;

async function seedUser() {
    try {
        console.log(`Đang kết nối database: ${DB_URL}`);
        await mongoose.connect(DB_URL);
        console.log('Đã kết nối database');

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
                    url: `${API_PUBLIC_URL}/public/uploads/1747035682022-896573526.png`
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

        console.log('User mua hàng đã sẵn sàng:');
        console.log(`Email: ${customer.email}`);
        console.log(`Password: ${USER_PASSWORD}`);
    } catch (error) {
        console.error('Seed user failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.connection.close();
        console.log('Đã đóng kết nối database');
    }
}

seedUser();
