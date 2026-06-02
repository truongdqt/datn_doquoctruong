# Backend server - single clothing shop

Backend API cho website bán quần áo mô hình một cửa hàng.

## Port

Backend chạy mặc định tại:

```text
http://localhost:5000
```

Biến môi trường chính trong `.env`:

```env
PORT=5000
BACKEND_PORT=5000
USER_PORT=3000
ADMIN_PORT=3001
CLIENT_URL=http://localhost:3000
DASHBOARD_URL=http://localhost:3001
API_PUBLIC_URL=http://localhost:5000
```

## Chạy backend

```bash
npm install
npm run seed:data
npm run server
```

## Script seed

```bash
npm run seed:admin      # tạo/cập nhật admin
npm run seed:user       # tạo/cập nhật user demo
npm run seed:shipping   # tạo phí ship demo
npm run seed:data       # tạo toàn bộ dữ liệu demo thời trang
```

`seed:data` tạo:

- Admin mặc định: `admin@example.com` / `Admin@123456`
- User mặc định: `user@example.com` / `User@123456`
- Danh mục thời trang
- Sản phẩm quần áo/phụ kiện
- Banner trang chủ
- Phí ship mẫu

## API tĩnh

Ảnh demo được phục vụ tại:

```text
http://localhost:5000/public/fashion/<file>.svg
```

Ảnh upload cục bộ được phục vụ tại:

```text
http://localhost:5000/uploads/<file>
```

## Ghi chú

- Cloudinary và Mailgun là tùy chọn cho môi trường demo.
- CORS/Socket.IO đã giới hạn theo user frontend `3000` và admin dashboard `3001`.

## Cấu hình gửi email/Gmail

Backend hỗ trợ gửi email qua Gmail SMTP hoặc Mailgun. Gmail SMTP được ưu tiên nếu có cấu hình:

```env
EMAIL_PROVIDER=gmail
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=your_gmail_app_password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_FROM=Cửa hàng thời trang <your_email@gmail.com>
```

Nếu chưa cấu hình Gmail hoặc Mailgun, hệ thống vẫn chạy demo và bỏ qua bước gửi email để không làm hỏng luồng quên mật khẩu.
