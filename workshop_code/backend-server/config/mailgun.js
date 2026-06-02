const formData = require('form-data');
const Mailgun = require('mailgun.js');

const mailgun = new Mailgun(formData);
const apiKey = process.env.MAILGUN_API_KEY;
const domain = process.env.MAILGUN_DOMAIN || 'your-domain.mailgun.org';
const sender = process.env.MAILGUN_SENDER || 'Ecommerce <no-reply@your-domain.mailgun.org>';

let mg = null;

if (apiKey && apiKey !== 'your_mailgun_api_key') {
    mg = mailgun.client({
        username: 'api',
        key: apiKey,
        url: 'https://api.mailgun.net'
    });
} else {
    console.warn('Mailgun chưa được cấu hình. Hệ thống sẽ bỏ qua chức năng gửi email.');
}

module.exports = {
    mg,
    domain,
    sender,
    isConfigured: Boolean(mg)
};
