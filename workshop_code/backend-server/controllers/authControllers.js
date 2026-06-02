const adminModel = require('../models/adminModel');
const { responseReturn } = require('../utils/response');
const bcrypt = require('bcrypt');
const { createToken } = require('../utils/tokenCreate');
const cloudinaryConfig = require('../config/cloudinary');
const formidable = require('formidable');
const { validatePassword } = require('../middlewares/validate');

class AuthControllers {
    admin_login = async (req, res) => {
        const { email, password } = req.body;
        try {
            const admin = await adminModel.findOne({ email }).select('+password');
            if (!admin) return responseReturn(res, 404, { error: 'Email hoặc mật khẩu không chính xác' });

            if (admin.status === 'inactive') {
                return responseReturn(res, 403, { error: 'Tài khoản quản lý đã bị vô hiệu hóa. Vui lòng liên hệ chủ cửa hàng' });
            }

            const isPasswordMatch = await bcrypt.compare(password, admin.password);
            if (!isPasswordMatch) return responseReturn(res, 401, { error: 'Email hoặc mật khẩu không chính xác' });

            admin.lastLogin = new Date();
            await admin.save();

            const token = await createToken({
                id: admin.id,
                role: admin.role,
                account_type: admin.account_type || 'owner'
            });
            res.cookie('accessToken', token, {
                expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production'
            });

            responseReturn(res, 200, { token, message: 'Đăng nhập admin thành công' });
        } catch (error) {
            responseReturn(res, 500, { error: 'Lỗi máy chủ nội bộ' });
        }
    };

    getUser = async (req, res) => {
        try {
            if (req.role !== 'admin') {
                return responseReturn(res, 403, { error: 'Chỉ tài khoản admin được phép truy cập dashboard' });
            }
            const user = await adminModel.findById(req.id);
            if (!user) return responseReturn(res, 404, { error: 'Không tìm thấy admin' });
            if (user.status === 'inactive') {
                return responseReturn(res, 403, { error: 'Tài khoản quản lý đã bị vô hiệu hóa' });
            }
            const userInfo = user.toObject();
            if (!userInfo.account_type) userInfo.account_type = 'owner';
            responseReturn(res, 200, { userInfo });
        } catch (error) {
            responseReturn(res, 500, { error: 'Lỗi máy chủ nội bộ' });
        }
    };

    profile_image_upload = async (req, res) => {
        const form = formidable({ multiples: false });
        form.parse(req, async (err, _fields, files) => {
            if (err) return responseReturn(res, 400, { error: 'Lỗi khi tải lên hình ảnh' });
            const { image } = files;
            if (!image) return responseReturn(res, 400, { error: 'Không có hình ảnh được tải lên' });

            try {
                const result = await cloudinaryConfig.uploader.upload(image.filepath, { folder: 'admins' });
                const userInfo = await adminModel.findByIdAndUpdate(
                    req.id,
                    { image: result.url || result.secure_url },
                    { new: true }
                );
                responseReturn(res, 200, { userInfo, message: 'Cập nhật ảnh đại diện thành công' });
            } catch (error) {
                responseReturn(res, 500, { error: 'Lỗi khi cập nhật ảnh đại diện' });
            }
        });
    };

    profile_info_add = async (req, res) => {
        const { name } = req.body;
        if (!name) return responseReturn(res, 400, { error: 'Vui lòng nhập tên admin' });
        try {
            const userInfo = await adminModel.findByIdAndUpdate(req.id, { name }, { new: true });
            responseReturn(res, 200, { userInfo, message: 'Cập nhật thông tin thành công' });
        } catch (error) {
            responseReturn(res, 500, { error: 'Lỗi khi cập nhật thông tin' });
        }
    };

    change_password = async (req, res) => {
        const { oldPassword, newPassword } = req.body;
        try {
            if (!oldPassword || !newPassword) {
                return responseReturn(res, 400, { error: 'Vui lòng cung cấp mật khẩu cũ và mật khẩu mới' });
            }

            const passwordValidation = validatePassword(newPassword);
            if (!passwordValidation.isValid) {
                return responseReturn(res, 400, { error: passwordValidation.message });
            }

            const admin = await adminModel.findById(req.id).select('+password');
            if (!admin) return responseReturn(res, 404, { error: 'Không tìm thấy admin' });

            const isPasswordMatch = await bcrypt.compare(oldPassword, admin.password);
            if (!isPasswordMatch) return responseReturn(res, 401, { error: 'Mật khẩu cũ không chính xác' });

            admin.password = await bcrypt.hash(newPassword, 10);
            await admin.save();
            responseReturn(res, 200, { message: 'Đổi mật khẩu thành công' });
        } catch (error) {
            responseReturn(res, 500, { error: 'Lỗi máy chủ nội bộ' });
        }
    };

    logout = async (_req, res) => {
        res.cookie('accessToken', '', {
            expires: new Date(Date.now()),
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production'
        });
        responseReturn(res, 200, { message: 'Đăng xuất thành công' });
    };
}

module.exports = new AuthControllers();
