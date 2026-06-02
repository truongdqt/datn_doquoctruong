# Hướng dẫn chạy bản đã sửa

Bản này đã được bổ sung backend theo `codedatn_single_shop_clean_FIXED_SOURCE_BACKEND_FIXED`, tách rõ port backend/user/admin và làm lại giao diện website khách hàng theo hướng storefront thời trang hiện đại.

> Gói nén không kèm `node_modules` để nhẹ hơn. Khi chạy trên máy, cài lại thư viện ở từng thư mục bằng `npm install`.

## 1. Bản đồ port

| Thành phần | Thư mục | Port mặc định | URL |
|---|---|---:|---|
| Backend API + Socket.IO | `backend-server` | `5000` | `http://localhost:5000` |
| Website khách hàng | `frontend-user` | `3000` | `http://localhost:3000` |
| Dashboard admin | `frontend-dashboard` | `3001` | `http://localhost:3001` |

Các port được cấu hình trong:

- `backend-server/.env`
- `frontend-user/.env`
- `frontend-dashboard/.env`

## 2. Yêu cầu môi trường

- Node.js 18 hoặc 20 khuyến nghị.
- MongoDB local đang chạy, hoặc thay `DB_URL` trong `backend-server/.env` bằng URI MongoDB Atlas.
- Trình duyệt mở được 2 frontend cùng lúc ở port `3000` và `3001`.

## 3. Chạy backend

Mở terminal 1:

```bash
cd backend-server
npm install
npm run seed:data
npm run server
```

`npm run seed:data` tạo dữ liệu demo gồm admin, user mẫu, danh mục thời trang, sản phẩm quần áo, banner và phí ship.

Tài khoản admin mặc định:

- Email: `admin@example.com`
- Mật khẩu: `Admin@123456`

Tài khoản user demo:

- Email: `user@example.com`
- Mật khẩu: `User@123456`

## 4. Chạy website khách hàng

Mở terminal 2:

```bash
cd frontend-user
npm install
npm start
```

Website khách hàng chạy tại: `http://localhost:3000`.

## 5. Chạy dashboard admin

Mở terminal 3:

```bash
cd frontend-dashboard
npm install
npm start
```

Dashboard admin chạy tại: `http://localhost:3001`.

## 6. Các phần đã sửa chính

### Backend

- Đồng bộ backend từ bản `SOURCE_BACKEND_FIXED`: thêm seed user, seed shipping, seed demo data và script tương ứng.
- Tách cấu hình port rõ ràng: backend `5000`, user `3000`, admin `3001`.
- Cấu hình CORS/Socket.IO cho đúng 2 frontend thay vì mở wildcard.
- Thêm dữ liệu demo thời trang: Nam, Nữ, Trẻ em, Áo thun, Sơ mi, Quần jeans, Váy đầm, Phụ kiện.
- Thêm ảnh demo dạng SVG trong `backend-server/public/fashion` và `frontend-user/public/images/fashion`.
- Sửa query sản phẩm: encode query đúng, lọc giá an toàn hơn, tìm kiếm không dấu, hỗ trợ tag và sale/discount.

### Website khách hàng

- Làm lại Header dạng sticky, có promo bar, menu Nam/Nữ/Trẻ em/Sale, tìm kiếm theo danh mục, badge giỏ hàng/yêu thích.
- Làm lại banner lớn, category carousel, khối collection Nam/Nữ/Trẻ em.
- Làm lại product card: ảnh lớn, nhãn sale, nhãn bán chạy, rating, màu, giá sale và nút thêm giỏ.
- Làm lại trang danh sách sản phẩm/search/category theo giao diện thống nhất.
- Làm lại footer và newsletter cho cảm giác giống website thời trang lớn.

## 7. Ghi chú cấu hình ảnh/email

- Nếu chưa cấu hình Cloudinary, demo vẫn có ảnh SVG local để hiển thị sản phẩm/banner.
- Mailgun là tùy chọn. Nếu không nhập `MAILGUN_API_KEY`, hệ thống bỏ qua gửi email và không làm vỡ luồng đăng ký/đăng nhập/quên mật khẩu.

## 8. Cập nhật admin dashboard và Gmail

Bản mới đã làm lại phần admin theo phong cách hiện đại hơn:

- Login admin dạng card hiện đại, có thông tin tài khoản demo.
- Sidebar tối, menu rõ ràng, trạng thái hệ thống.
- Header sáng dạng glass, có ô tìm nhanh, nút xem website khách hàng.
- Dashboard KPI gồm doanh thu, sản phẩm, khách hàng, đơn hàng.
- Trang danh mục, sản phẩm và đơn hàng được chỉnh lại bảng, nút thao tác, modal và trạng thái.

Chức năng gửi email hiện hỗ trợ Gmail SMTP và Mailgun. Nếu muốn dùng Gmail, cấu hình trong `backend-server/.env`:

```env
EMAIL_PROVIDER=gmail
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=your_gmail_app_password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_FROM=Cửa hàng thời trang <your_email@gmail.com>
```

Lưu ý: Gmail cần tạo App Password trong tài khoản Google, không dùng mật khẩu Gmail đăng nhập thông thường.
