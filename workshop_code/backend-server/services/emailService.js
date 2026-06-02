const { mg, domain, sender, isConfigured: isMailgunConfigured } = require('../config/mailgun');

let nodemailer = null;
try {
    nodemailer = require('nodemailer');
} catch (error) {
    nodemailer = null;
}

const toBool = (value) => String(value || '').toLowerCase() === 'true';

class EmailService {
    constructor() {
        this.smtpTransporter = null;
    }

    getSmtpConfig() {
        const provider = process.env.EMAIL_PROVIDER || '';
        const gmailUser = process.env.GMAIL_USER || '';
        const gmailPassword = process.env.GMAIL_APP_PASSWORD || '';
        const smtpHost = process.env.SMTP_HOST || (provider === 'gmail' ? 'smtp.gmail.com' : '');
        const smtpPort = Number(process.env.SMTP_PORT || 587);

        if (!smtpHost || !gmailUser || !gmailPassword) return null;

        return {
            host: smtpHost,
            port: smtpPort,
            secure: toBool(process.env.SMTP_SECURE) || smtpPort === 465,
            auth: {
                user: gmailUser,
                pass: gmailPassword
            }
        };
    }

    getSmtpTransporter() {
        const smtpConfig = this.getSmtpConfig();
        if (!smtpConfig || !nodemailer) return null;

        if (!this.smtpTransporter) {
            this.smtpTransporter = nodemailer.createTransport(smtpConfig);
        }

        return this.smtpTransporter;
    }

    async sendBySmtp(to, subject, text, html) {
        const transporter = this.getSmtpTransporter();
        if (!transporter) return null;

        const from = process.env.SMTP_FROM || process.env.GMAIL_USER;
        const result = await transporter.sendMail({ from, to, subject, text, html });
        return { success: true, provider: 'gmail-smtp', result };
    }

    async sendByMailgun(to, subject, text, html) {
        if (!isMailgunConfigured || !mg) return null;

        const data = { from: sender, to, subject, text, html };
        const result = await mg.messages.create(domain, data);
        return { success: true, provider: 'mailgun', result };
    }

    /**
     * Gửi email. Hệ thống ưu tiên Gmail SMTP nếu đã cấu hình GMAIL_USER và GMAIL_APP_PASSWORD,
     * sau đó fallback sang Mailgun nếu có MAILGUN_API_KEY. Nếu chưa cấu hình email, luồng demo vẫn chạy
     * và chỉ ghi log để không làm vỡ chức năng đăng ký/quên mật khẩu.
     */
    async sendEmail(to, subject, text, html) {
        try {
            const smtpResult = await this.sendBySmtp(to, subject, text, html);
            if (smtpResult) {
                console.log('Email sent successfully by Gmail/SMTP:', { to, subject });
                return smtpResult;
            }

            const mailgunResult = await this.sendByMailgun(to, subject, text, html);
            if (mailgunResult) {
                console.log('Email sent successfully by Mailgun:', { to, subject });
                return mailgunResult;
            }

            console.log('Email service disabled. Skip sending email:', {
                to,
                subject,
                reason: nodemailer ? 'No Gmail/Mailgun credentials configured' : 'nodemailer package is not installed'
            });
            return { success: false, skipped: true, error: 'Email provider is not configured' };
        } catch (error) {
            console.error('Error sending email:', error);
            return { success: false, error: error.message };
        }
    }

    async sendWelcomeEmail(to, name, role = 'customer') {
        const subject = 'Chào mừng bạn đến với cửa hàng thời trang';
        const text = `Xin chào ${name},\n\nChúng tôi rất vui mừng khi bạn đã đăng ký tài khoản ${role} trên website cửa hàng thời trang. Hãy bắt đầu trải nghiệm mua sắm ngay hôm nay!\n\nTrân trọng,\nĐội ngũ cửa hàng thời trang`;

        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px;">
                <h2 style="color: #111827; text-align: center;">Chào mừng đến với cửa hàng thời trang!</h2>
                <p>Xin chào <strong>${name}</strong>,</p>
                <p>Tài khoản <strong>${role}</strong> của bạn đã được tạo thành công.</p>
                <div style="text-align: center; margin-top: 28px;">
                    <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}" style="background-color: #111827; color: white; padding: 12px 20px; text-decoration: none; border-radius: 10px;">Truy cập website</a>
                </div>
                <p style="margin-top: 28px;">Trân trọng,<br>Đội ngũ cửa hàng thời trang</p>
            </div>
        `;

        return this.sendEmail(to, subject, text, html);
    }

    async sendLoginNotification(to, name, time, device) {
        const subject = 'Thông báo đăng nhập tài khoản';
        const text = `Xin chào ${name},\n\nTài khoản của bạn vừa được đăng nhập vào lúc ${time} trên thiết bị ${device}. Nếu đó không phải là bạn, vui lòng đổi mật khẩu.\n\nTrân trọng,\nĐội ngũ cửa hàng thời trang`;

        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px;">
                <h2 style="color: #111827; text-align: center;">Thông báo đăng nhập</h2>
                <p>Xin chào <strong>${name}</strong>,</p>
                <p>Tài khoản của bạn vừa được đăng nhập vào lúc <strong>${time}</strong> trên thiết bị <strong>${device}</strong>.</p>
                <p>Nếu đó không phải là bạn, vui lòng đổi mật khẩu ngay.</p>
                <p style="margin-top: 28px;">Trân trọng,<br>Đội ngũ cửa hàng thời trang</p>
            </div>
        `;

        return this.sendEmail(to, subject, text, html);
    }

    async sendPasswordResetEmail(to, name, resetToken) {
        const resetLink = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;

        const subject = 'Yêu cầu đặt lại mật khẩu';
        const text = `Xin chào ${name},\n\nChúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Vui lòng truy cập liên kết sau để đặt lại mật khẩu: ${resetLink}\n\nLiên kết này sẽ hết hạn sau 15 phút. Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.\n\nTrân trọng,\nĐội ngũ cửa hàng thời trang`;

        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px;">
                <h2 style="color: #111827; text-align: center;">Đặt lại mật khẩu</h2>
                <p>Xin chào <strong>${name}</strong>,</p>
                <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Vui lòng nhấn nút bên dưới để đặt lại mật khẩu:</p>
                <div style="text-align: center; margin-top: 28px;">
                    <a href="${resetLink}" style="background-color: #4f46e5; color: white; padding: 12px 20px; text-decoration: none; border-radius: 10px;">Đặt lại mật khẩu</a>
                </div>
                <p style="margin-top: 20px; color: #6b7280;">Liên kết này sẽ hết hạn sau 15 phút.</p>
                <p>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
                <p style="margin-top: 28px;">Trân trọng,<br>Đội ngũ cửa hàng thời trang</p>
            </div>
        `;

        return this.sendEmail(to, subject, text, html);
    }
}

module.exports = new EmailService();
