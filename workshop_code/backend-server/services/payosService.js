const axios = require('axios');
const crypto = require('crypto');

const PAYOS_API_BASE = process.env.PAYOS_API_BASE || 'https://api-merchant.payos.vn';

const getConfig = () => ({
    clientId: process.env.PAYOS_CLIENT_ID,
    apiKey: process.env.PAYOS_API_KEY,
    checksumKey: process.env.PAYOS_CHECKSUM_KEY,
    returnUrl: process.env.PAYOS_RETURN_URL || `${process.env.CLIENT_URL || 'http://localhost:3000'}/payment-return`,
    cancelUrl: process.env.PAYOS_CANCEL_URL || `${process.env.CLIENT_URL || 'http://localhost:3000'}/payment-cancel`,
    expireSeconds: Number(process.env.PAYOS_EXPIRE_SECONDS || 900)
});

const isConfigured = () => {
    const config = getConfig();
    return Boolean(config.clientId && config.apiKey && config.checksumKey);
};

const sortObjectByKey = (obj = {}) => Object.keys(obj)
    .sort()
    .reduce((sorted, key) => {
        sorted[key] = obj[key];
        return sorted;
    }, {});

const convertObjToQueryString = (obj = {}) => Object.keys(obj)
    .filter((key) => obj[key] !== undefined && obj[key] !== null)
    .map((key) => {
        let value = obj[key];
        if (value && typeof value === 'object') value = JSON.stringify(value);
        return `${key}=${value}`;
    })
    .join('&');

const createSignature = (data, checksumKey) => {
    const sortedData = sortObjectByKey(data);
    const queryString = convertObjToQueryString(sortedData);
    return crypto.createHmac('sha256', checksumKey).update(queryString).digest('hex');
};

const createPaymentLinkSignature = ({ amount, cancelUrl, description, orderCode, returnUrl }, checksumKey) => {
    const rawData = `amount=${amount}&cancelUrl=${cancelUrl}&description=${description}&orderCode=${orderCode}&returnUrl=${returnUrl}`;
    return crypto.createHmac('sha256', checksumKey).update(rawData).digest('hex');
};

const createPaymentLink = async ({ orderCode, amount, description, items = [], buyerName = '', buyerPhone = '', returnUrl, cancelUrl }) => {
    const config = getConfig();
    if (!isConfigured()) {
        throw new Error('Chưa cấu hình PayOS. Vui lòng bổ sung PAYOS_CLIENT_ID, PAYOS_API_KEY và PAYOS_CHECKSUM_KEY trong file .env');
    }

    const body = {
        orderCode,
        amount: Number(amount),
        description,
        buyerName,
        buyerPhone,
        items,
        returnUrl: returnUrl || config.returnUrl,
        cancelUrl: cancelUrl || config.cancelUrl,
        expiredAt: Math.floor(Date.now() / 1000) + config.expireSeconds
    };

    body.signature = createPaymentLinkSignature({
        amount: body.amount,
        cancelUrl: body.cancelUrl,
        description: body.description,
        orderCode: body.orderCode,
        returnUrl: body.returnUrl
    }, config.checksumKey);

    const { data } = await axios.post(`${PAYOS_API_BASE}/v2/payment-requests`, body, {
        headers: {
            'x-client-id': config.clientId,
            'x-api-key': config.apiKey,
            'Content-Type': 'application/json'
        },
        timeout: 15000
    });

    if (data?.code !== '00') {
        throw new Error(data?.desc || data?.message || 'Không tạo được link thanh toán PayOS');
    }

    return data.data;
};

const getPaymentRequest = async (orderCodeOrPaymentLinkId) => {
    const config = getConfig();
    if (!isConfigured()) {
        throw new Error('Chưa cấu hình PayOS');
    }

    const { data } = await axios.get(`${PAYOS_API_BASE}/v2/payment-requests/${orderCodeOrPaymentLinkId}`, {
        headers: {
            'x-client-id': config.clientId,
            'x-api-key': config.apiKey
        },
        timeout: 15000
    });

    if (data?.code !== '00') {
        throw new Error(data?.desc || data?.message || 'Không kiểm tra được trạng thái thanh toán PayOS');
    }

    return data.data;
};

const verifyWebhook = (payload = {}) => {
    const { checksumKey } = getConfig();
    if (!checksumKey || !payload.signature || !payload.data) return false;

    const signature = createSignature(payload.data, checksumKey);
    return signature === payload.signature;
};

const toInternalStatus = (payosStatus = '') => {
    const status = String(payosStatus || '').toUpperCase();
    if (status === 'PAID') return 'paid';
    if (status === 'CANCELLED') return 'cancelled';
    if (status === 'EXPIRED') return 'expired';
    if (status === 'PENDING') return 'pending';
    return 'failed';
};

module.exports = {
    isConfigured,
    createPaymentLink,
    getPaymentRequest,
    verifyWebhook,
    toInternalStatus
};
