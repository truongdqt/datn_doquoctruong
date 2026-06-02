const bcrypt = require('bcrypt');
const adminModel = require('../models/adminModel');
const { responseReturn } = require('../utils/response');
const { validatePassword } = require('../middlewares/validate');

const normalizeEmail = (email = '') => String(email).trim().toLowerCase();
const allowedAccountTypes = ['owner', 'manager', 'staff'];
const allowedStatus = ['active', 'inactive'];

class AdminAccountController {
    isOwner = async (adminId) => {
        const admin = await adminModel.findById(adminId);
        // Tài khoản admin cũ chưa có account_type được xem là owner để không khóa chủ cửa hàng sau khi nâng cấp code.
        return admin && (admin.account_type === 'owner' || !admin.account_type);
    }

    list_accounts = async (req, res) => {
        try {
            if (!(await this.isOwner(req.id))) {
                return responseReturn(res, 403, { error: 'Chỉ tài khoản chủ cửa hàng được quản lý tài khoản nhân viên' });
            }

            const accounts = await adminModel.find({})
                .select('-password')
                .sort({ account_type: 1, createdAt: -1 });

            responseReturn(res, 200, { accounts });
        } catch (error) {
            responseReturn(res, 500, { error: error.message || 'Lỗi khi lấy danh sách tài khoản quản lý' });
        }
    }

    create_account = async (req, res) => {
        try {
            if (!(await this.isOwner(req.id))) {
                return responseReturn(res, 403, { error: 'Chỉ tài khoản chủ cửa hàng được thêm tài khoản quản lý' });
            }

            const { name, email, password, account_type = 'staff', phone = '', image = '/images/admin.png', status = 'active' } = req.body;
            if (!name || !email || !password) {
                return responseReturn(res, 400, { error: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu' });
            }

            const cleanEmail = normalizeEmail(email);
            const exists = await adminModel.findOne({ email: cleanEmail });
            if (exists) return responseReturn(res, 409, { error: 'Email quản lý đã tồn tại' });

            if (!allowedAccountTypes.includes(account_type)) {
                return responseReturn(res, 400, { error: 'Loại tài khoản không hợp lệ' });
            }
            if (!allowedStatus.includes(status)) {
                return responseReturn(res, 400, { error: 'Trạng thái tài khoản không hợp lệ' });
            }

            const passwordValidation = validatePassword(password);
            if (!passwordValidation.isValid) {
                return responseReturn(res, 400, { error: passwordValidation.message });
            }

            const account = await adminModel.create({
                name: String(name).trim(),
                email: cleanEmail,
                password: await bcrypt.hash(password, 10),
                image,
                role: 'admin',
                account_type,
                phone,
                status,
                createdBy: req.id
            });

            const safeAccount = account.toObject();
            delete safeAccount.password;
            responseReturn(res, 201, { message: 'Thêm tài khoản quản lý thành công', account: safeAccount });
        } catch (error) {
            responseReturn(res, 500, { error: error.message || 'Lỗi khi thêm tài khoản quản lý' });
        }
    }

    update_account = async (req, res) => {
        try {
            if (!(await this.isOwner(req.id))) {
                return responseReturn(res, 403, { error: 'Chỉ tài khoản chủ cửa hàng được cập nhật tài khoản quản lý' });
            }

            const { accountId } = req.params;
            const { name, email, account_type, phone, image, status, password } = req.body;

            const account = await adminModel.findById(accountId).select('+password');
            if (!account) return responseReturn(res, 404, { error: 'Không tìm thấy tài khoản quản lý' });

            if (email) {
                const cleanEmail = normalizeEmail(email);
                const exists = await adminModel.findOne({ email: cleanEmail, _id: { $ne: accountId } });
                if (exists) return responseReturn(res, 409, { error: 'Email quản lý đã tồn tại' });
                account.email = cleanEmail;
            }
            if (name) account.name = String(name).trim();
            if (phone !== undefined) account.phone = phone;
            if (image) account.image = image;
            if (account_type) {
                if (!allowedAccountTypes.includes(account_type)) {
                    return responseReturn(res, 400, { error: 'Loại tài khoản không hợp lệ' });
                }
                account.account_type = account_type;
            }
            if (status) {
                if (!allowedStatus.includes(status)) {
                    return responseReturn(res, 400, { error: 'Trạng thái tài khoản không hợp lệ' });
                }
                if (String(account._id) === String(req.id) && status === 'inactive') {
                    return responseReturn(res, 400, { error: 'Không thể vô hiệu hóa chính tài khoản đang đăng nhập' });
                }
                account.status = status;
            }
            if (password) {
                const passwordValidation = validatePassword(password);
                if (!passwordValidation.isValid) {
                    return responseReturn(res, 400, { error: passwordValidation.message });
                }
                account.password = await bcrypt.hash(password, 10);
            }

            await account.save();
            const safeAccount = account.toObject();
            delete safeAccount.password;
            responseReturn(res, 200, { message: 'Cập nhật tài khoản quản lý thành công', account: safeAccount });
        } catch (error) {
            responseReturn(res, 500, { error: error.message || 'Lỗi khi cập nhật tài khoản quản lý' });
        }
    }

    delete_account = async (req, res) => {
        try {
            if (!(await this.isOwner(req.id))) {
                return responseReturn(res, 403, { error: 'Chỉ tài khoản chủ cửa hàng được xóa tài khoản quản lý' });
            }

            const { accountId } = req.params;
            if (String(accountId) === String(req.id)) {
                return responseReturn(res, 400, { error: 'Không thể xóa chính tài khoản đang đăng nhập' });
            }

            const deleted = await adminModel.findByIdAndDelete(accountId);
            if (!deleted) return responseReturn(res, 404, { error: 'Không tìm thấy tài khoản quản lý' });

            responseReturn(res, 200, { message: 'Xóa tài khoản quản lý thành công', accountId });
        } catch (error) {
            responseReturn(res, 500, { error: error.message || 'Lỗi khi xóa tài khoản quản lý' });
        }
    }
}

module.exports = new AdminAccountController();
