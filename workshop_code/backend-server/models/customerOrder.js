const { Schema, model } = require('mongoose');

const customerOrderSchema = new Schema({
    customerId: {
        type: Schema.ObjectId,
        required: true
    },
    products: {
        type: Array,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    shipping_fee: {
        type: Number,
        default: 0
    },
    payment_status: {
        type: String,
        required: true,
        default: 'pending'
    },
    payment_method: {
        type: String,
        enum: ['cod', 'payos'],
        default: 'cod'
    },
    payment_provider: {
        type: String,
        default: ''
    },
    payment_reference: {
        type: String,
        default: ''
    },
    payment_qr: {
        type: String,
        default: ''
    },
    checkout_url: {
        type: String,
        default: ''
    },
    shippingAddress: {
        name: { type: String, required: true },
        phone: { type: String, required: true },
        address: { type: String, required: true },
        province: { type: String, required: true },
        city: { type: String, required: true },
        area: { type: String, required: true },
        post: { type: String, default: '' }
    },
    delivery_status: {
        type: String,
        required: true,
        default: 'pending'
    },
    cancellation_reason: {
        type: String,
        default: ''
    },
    date: {
        type: String,
        required: true
    }
}, { timestamps: true });

module.exports = model('customerOrders', customerOrderSchema);
