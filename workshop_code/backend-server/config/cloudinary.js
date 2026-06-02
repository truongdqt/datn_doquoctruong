const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

const hasCloudinaryConfig = Boolean(
    process.env.cloud_name &&
    process.env.api_key &&
    process.env.api_secret
);

if (hasCloudinaryConfig) {
    cloudinary.config({
        cloud_name: process.env.cloud_name,
        api_key: process.env.api_key,
        api_secret: process.env.api_secret
    });
} else {
    console.warn('Cloudinary chưa được cấu hình. Hệ thống sẽ lưu ảnh cục bộ trong backend-server/public/uploads.');

    cloudinary.uploader.upload = async (filePath, options = {}) => {
        if (!filePath) throw new Error('Không tìm thấy đường dẫn file upload');

        const folder = String(options.folder || 'uploads').replace(/[^a-zA-Z0-9_/-]/g, '').replace(/\\/g, '/');
        const uploadDir = path.join(__dirname, '..', 'public', 'uploads', folder);
        fs.mkdirSync(uploadDir, { recursive: true });

        const ext = path.extname(filePath) || '.jpg';
        const rawName = path.basename(filePath, ext).replace(/[^a-zA-Z0-9_-]/g, '');
        const filename = `${Date.now()}-${rawName || 'image'}${ext}`;
        const destination = path.join(uploadDir, filename);

        fs.copyFileSync(filePath, destination);

        const publicUrl = `/public/uploads/${folder}/${filename}`;
        return {
            url: publicUrl,
            secure_url: publicUrl,
            public_id: `${folder}/${filename}`
        };
    };

    cloudinary.uploader.destroy = async () => ({ result: 'ok' });
}

module.exports = cloudinary;
