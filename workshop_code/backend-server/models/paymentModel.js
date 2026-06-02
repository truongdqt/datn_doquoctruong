const { Schema, model } = require('mongoose');

const paymentSchema = new Schema({
    orderId: {
        type: Schema.ObjectId,
        ref: 'customerOrders',
        required: true,
        index: true
    },
    orderCode: {
        type: Number,
        unique: true,
        sparse: true,
        index: true
    },
    provider: {
        type: String,
        enum: ['payos', 'bank_qr'],
        default: 'payos'
    },
    amount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'paid', 'cancelled', 'expired', 'failed'],
        default: 'pending',
        index: true
    },
    checkoutUrl: {
        type: String,
        default: ''
    },
    qrCode: {
        type: String,
        default: ''
    },
    paymentLinkId: {
        type: String,
        default: ''
    },
    description: {
        type: String,
        default: ''
    },
    expiredAt: {
        type: Number,
        default: null
    },
    rawResponse: {
        type: Object,
        default: null
    },
    webhookData: {
        type: Object,
        default: null
    }
}, { timestamps: true });

module.exports = model('payments', paymentSchema);
