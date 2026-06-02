const mongoose = require('mongoose');

module.exports.dbConnect = async () => {
    const dbUrl = process.env.DB_URL || 'mongodb://127.0.0.1:27017/clothing_store';

    try {
        await mongoose.connect(dbUrl);
        console.log(`Database connected: ${mongoose.connection.name}`);
    } catch (error) {
        console.error('Database connection failed:', error.message);
    }
};
