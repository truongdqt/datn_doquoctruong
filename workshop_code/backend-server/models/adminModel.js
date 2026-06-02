const { Schema, model } = require('mongoose');

const adminSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    image: {
        type: String,
        default: '/images/admin.png'
    },
    // role giữ là "admin" để toàn bộ dashboard cũ vẫn hoạt động.
    role: {
        type: String,
        default: 'admin',
        enum: ['admin']
    },
    // account_type dùng để phân biệt chủ cửa hàng và tài khoản nhân viên/quản lý.
    account_type: {
        type: String,
        enum: ['owner', 'manager', 'staff'],
        default: 'manager'
    },
    phone: {
        type: String,
        default: '',
        trim: true
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },
    createdBy: {
        type: Schema.ObjectId,
        ref: 'admins',
        default: null
    },
    lastLogin: {
        type: Date,
        default: null
    }
}, { timestamps: true });

adminSchema.index({ email: 1 }, { unique: true });
adminSchema.index({ account_type: 1, status: 1 });

module.exports = model('admins', adminSchema);
