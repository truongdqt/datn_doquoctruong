# Checklist hoàn thiện CODEDATN trước khi nộp đồ án

## 1. Phần sản phẩm/code cần có

- Chạy được đủ 3 phần: `backend-server`, `frontend-user`, `frontend-dashboard`.
- Có dữ liệu demo sau khi chạy `npm run seed:data`.
- Có tài khoản demo để giảng viên đăng nhập nhanh:
  - Admin: `admin@example.com` / `Admin@123456`
  - User: `user@example.com` / `User@123456`
- Có luồng nghiệp vụ rõ: xem sản phẩm, tìm kiếm/lọc, thêm giỏ hàng, đặt hàng COD, quản lý đơn hàng, quản lý sản phẩm, quản lý danh mục, banner, chat khách hàng, quên mật khẩu qua email.
- Giao diện admin đã được làm lại theo hướng hiện đại hơn: sidebar mới, header mới, login mới, dashboard mới, bảng sản phẩm/danh mục/đơn hàng mới.

## 2. Phần email/Gmail

Hệ thống hiện hỗ trợ 2 cách gửi email:

1. Gmail SMTP, ưu tiên nếu cấu hình:
   - `EMAIL_PROVIDER=gmail`
   - `GMAIL_USER=<email gmail>`
   - `GMAIL_APP_PASSWORD=<app password của gmail>`
   - `SMTP_HOST=smtp.gmail.com`
   - `SMTP_PORT=587`
2. Mailgun, fallback nếu cấu hình:
   - `MAILGUN_API_KEY`
   - `MAILGUN_DOMAIN`
   - `MAILGUN_SENDER`

Nếu chưa cấu hình email, hệ thống vẫn chạy demo và chỉ bỏ qua bước gửi email để không làm vỡ luồng quên mật khẩu.

## 3. Phần nên bổ sung để nộp chắc hơn

- Ảnh chụp màn hình giao diện thực tế để ghép vào Chương IV.
- Bảng kiểm thử thủ công cho các chức năng chính:
  - Đăng nhập admin.
  - Quản lý danh mục.
  - Quản lý sản phẩm.
  - Đặt hàng phía khách hàng.
  - Quên mật khẩu/gửi email.
  - Cập nhật trạng thái đơn hàng.
- File hướng dẫn cài đặt/running demo ngắn cho giảng viên.
- Video demo 3-5 phút nếu khoa yêu cầu bảo vệ sản phẩm.
- Kiểm tra lại dữ liệu trong `.env` trước khi nộp: không để lộ mật khẩu Gmail thật hoặc API key thật.

## 4. Câu lệnh chạy nhanh

```bash
cd backend-server
npm install
npm run seed:data
npm run server
```

```bash
cd frontend-user
npm install
npm start
```

```bash
cd frontend-dashboard
npm install
npm start
```

## 5. Kiểm tra trước khi nén nộp

- Backend chạy tại `http://localhost:5000`.
- User chạy tại `http://localhost:3000`.
- Admin chạy tại `http://localhost:3001`.
- Vào admin dashboard không bị lỗi trắng trang.
- Thêm/sửa/xóa danh mục không lỗi.
- Thêm/sửa/xóa sản phẩm không lỗi.
- Đặt hàng phía user xong, đơn xuất hiện ở admin.
- Quên mật khẩu trả về thông báo gửi email hoặc log bỏ qua email nếu chưa cấu hình SMTP/Mailgun.
