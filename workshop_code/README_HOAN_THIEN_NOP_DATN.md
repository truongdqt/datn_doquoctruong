# Gợi ý hoàn thiện CODEDATN trước khi nộp đồ án

## 1. Các phần đã chỉnh trong bản này

- Làm mới giao diện khu vực admin theo hướng hiện đại hơn: sidebar tối màu, header dạng glass, dashboard sáng, card thống kê, biểu đồ và danh sách đơn hàng mới.
- Làm mới màn hình đăng nhập admin.
- Tối ưu dashboard admin để dùng `totalSale` từ backend thay vì tự tính sai từ một vài đơn gần đây.
- Bổ sung dữ liệu `newCustomers` từ backend để dashboard hiển thị đúng khách hàng mới.
- Bổ sung thống kê khách hàng mới theo tháng trong `monthlyData`.
- Giữ nguyên các chức năng email hiện có: email chào mừng, thông báo đăng nhập, quên mật khẩu và đặt lại mật khẩu thông qua `backend-server/services/emailService.js`.

## 2. Các phần nên bổ sung để sản phẩm đủ mức nộp

### 2.1. Tài liệu chạy dự án

Nên có một file hướng dẫn chạy rõ ràng gồm:

```bash
cd backend-server
npm install
npm run seed:data
npm run server

cd frontend-user
npm install
npm start

cd frontend-dashboard
npm install
npm start
```

Cần ghi rõ port:

- Backend API: `http://localhost:5000`
- Website khách hàng: `http://localhost:3000`
- Admin dashboard: `http://localhost:3001`

Tài khoản demo:

- Admin: `admin@example.com` / `Admin@123456`
- Khách hàng: `user@example.com` / `User@123456`

### 2.2. Cấu hình email/Gmail

Hiện code đang dùng Mailgun để gửi email. Nếu giáo viên chỉ yêu cầu “gửi email tới Gmail” thì bản hiện tại vẫn đáp ứng được khi cấu hình Mailgun đúng. Nếu bắt buộc phải gửi bằng Gmail SMTP, cần bổ sung Nodemailer và cấu hình Gmail App Password.

Các chức năng email cần demo được:

- Gửi email chào mừng sau khi đăng ký.
- Gửi email thông báo đăng nhập.
- Gửi email quên mật khẩu.
- Đặt lại mật khẩu bằng token hết hạn sau 15 phút.

### 2.3. Kiểm thử tối thiểu nên có

Nên chuẩn bị bảng test case và ảnh kết quả cho các chức năng sau:

- Đăng nhập admin.
- Thêm, sửa, xóa danh mục.
- Thêm, sửa, xóa sản phẩm.
- Tìm kiếm sản phẩm.
- Thêm sản phẩm vào giỏ hàng.
- Đặt hàng COD.
- Cập nhật trạng thái đơn hàng ở admin.
- Quên mật khẩu và gửi email đặt lại mật khẩu.
- Chat/chăm sóc khách hàng nếu dùng để demo.

### 2.4. Phần giao diện nên chụp vào báo cáo

Nên chụp lại các màn hình sau sau khi chạy bản mới:

- Trang đăng nhập admin.
- Dashboard admin.
- Quản lý danh mục.
- Quản lý sản phẩm.
- Thêm sản phẩm.
- Quản lý đơn hàng.
- Chi tiết đơn hàng.
- Trang chủ khách hàng.
- Chi tiết sản phẩm.
- Giỏ hàng/thanh toán.
- Quên mật khẩu/gửi email.

### 2.5. Các điểm kỹ thuật cần rà trước khi nộp

- Không đưa `.env` có key thật lên GitHub công khai.
- Dùng `.env.example` để giáo viên biết cần cấu hình biến môi trường nào.
- Kiểm tra lại MongoDB đã có dữ liệu seed trước khi demo.
- Kiểm tra Cloudinary hoặc upload ảnh local hoạt động ổn định.
- Kiểm tra CORS đúng ba port: 5000, 3000, 3001.
- Kiểm tra responsive ở màn hình laptop và điện thoại.
- Kiểm tra các thông báo lỗi form không bị tiếng Anh/tiếng Việt lẫn lộn quá nhiều.
- Chuẩn bị video demo 3–5 phút để phòng khi máy giáo viên không chạy được project ngay.

## 3. Các phần chưa nên làm phức tạp nếu chỉ để nộp DATN

- Chưa cần tích hợp thanh toán online thật nếu đề tài chỉ yêu cầu COD.
- Chưa cần AI chatbot quá phức tạp nếu chưa có API key ổn định.
- Chưa cần tách microservice hoặc deploy production phức tạp.
- Chưa cần thêm quá nhiều role nếu hiện tại đề tài là website bán hàng một cửa hàng.

## 4. Checklist cuối trước khi nộp

- [ ] Backend chạy được `npm run server`.
- [ ] Admin dashboard chạy được ở port 3001.
- [ ] Website khách hàng chạy được ở port 3000.
- [ ] Đăng nhập được admin.
- [ ] Thêm/sửa/xóa được danh mục.
- [ ] Thêm/sửa/xóa được sản phẩm.
- [ ] Đặt được đơn hàng COD.
- [ ] Admin cập nhật được trạng thái đơn hàng.
- [ ] Chức năng quên mật khẩu gửi được email.
- [ ] Báo cáo có ảnh giao diện mới.
- [ ] Có hướng dẫn cài đặt, tài khoản demo và dữ liệu seed.
