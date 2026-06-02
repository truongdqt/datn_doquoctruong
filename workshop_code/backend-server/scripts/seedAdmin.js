const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const adminModel = require('../models/adminModel');

dotenv.config();

const DB_URL = process.env.DB_URL || 'mongodb://127.0.0.1:27017/clothing_store';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123456';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Admin';
const ADMIN_IMAGE = process.env.ADMIN_IMAGE || '/images/admin.png';

async function run() {
    try {
        await mongoose.connect(DB_URL);

        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
        const admin = await adminModel.findOneAndUpdate(
            { email: ADMIN_EMAIL },
            {
                name: ADMIN_NAME,
                email: ADMIN_EMAIL,
                password: hashedPassword,
                image: ADMIN_IMAGE,
                role: 'admin',
                account_type: 'owner',
                status: 'active'
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        console.log('Admin account is ready:');
        console.log(`Email: ${admin.email}`);
        console.log('Role: owner / chủ cửa hàng');
        console.log(`Password: ${ADMIN_PASSWORD}`);
    } catch (error) {
        console.error('Seed admin failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.connection.close();
    }
}

run();
