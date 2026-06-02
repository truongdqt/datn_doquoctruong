const path = require('path');
const mongoose = require('mongoose');
const ShippingFee = require('../models/ShippingFee');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const DB_URL =
    process.env.DB_URL ||
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/clothing_store';

const shippingFees = [
    // Hà Nội
    { provinceCode: '01', districtCode: '001', wardCode: '00001', fee: 30000 },
    { provinceCode: '01', districtCode: '002', wardCode: '00002', fee: 30000 },
    { provinceCode: '01', districtCode: '003', wardCode: '00003', fee: 35000 },

    // TP.HCM
    { provinceCode: '79', districtCode: '760', wardCode: '26734', fee: 30000 },
    { provinceCode: '79', districtCode: '760', wardCode: '26740', fee: 30000 },
    { provinceCode: '79', districtCode: '769', wardCode: '27163', fee: 35000 },
    { provinceCode: '79', districtCode: '777', wardCode: '27478', fee: 35000 },

    // Đà Nẵng
    { provinceCode: '48', districtCode: '490', wardCode: '20194', fee: 35000 },
    { provinceCode: '48', districtCode: '491', wardCode: '20257', fee: 35000 },

    // Hải Phòng
    { provinceCode: '31', districtCode: '303', wardCode: '11371', fee: 40000 },
    { provinceCode: '31', districtCode: '304', wardCode: '11411', fee: 40000 },

    // Cần Thơ
    { provinceCode: '92', districtCode: '916', wardCode: '31117', fee: 40000 },
    { provinceCode: '92', districtCode: '917', wardCode: '31149', fee: 40000 }
];

async function seedShippingFees() {
    try {
        console.log(`Đang kết nối database: ${DB_URL}`);
        await mongoose.connect(DB_URL);
        console.log('Đã kết nối database');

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

        const result = await ShippingFee.bulkWrite(operations);
        console.log('Seed phí vận chuyển hoàn tất');
        console.log(`Đã thêm mới: ${result.upsertedCount || 0}`);
        console.log(`Đã cập nhật: ${result.modifiedCount || 0}`);
    } catch (error) {
        console.error('Lỗi khi thêm dữ liệu phí vận chuyển:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.connection.close();
        console.log('Đã đóng kết nối database');
    }
}

seedShippingFees();
