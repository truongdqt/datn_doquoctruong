# Hướng dẫn MongoDB, tài khoản quản lý và thanh toán QR realtime

## 1. Data MongoDB hiện đang lưu ở đâu?

Trong `backend-server/.env`, biến cấu hình hiện là:

```env
DB_URL=mongodb://127.0.0.1:27017/clothing_store
```

Nghĩa là dữ liệu đang được lưu vào MongoDB chạy trên chính máy local, database tên `clothing_store`.

Nếu máy chưa cài MongoDB Community Server hoặc chưa chạy service MongoDB thì backend sẽ không kết nối được database. Khi đó các dữ liệu như khách hàng, sản phẩm, đơn hàng, giỏ hàng sẽ không được lưu ổn định.

Các collection chính:

- `admins`: tài khoản chủ cửa hàng/quản lý/nhân viên.
- `customers`: tài khoản khách hàng.
- `products`: sản phẩm.
- `categorys`: danh mục.
- `customerOrders`: đơn hàng.
- `payments`: giao dịch thanh toán QR PayOS.
- `cardProducts`: giỏ hàng.
- `wishlists`: sản phẩm yêu thích.
- `reviews`: đánh giá.

## 2. Cách tạo MongoDB local để nhìn và quản lý data

### Bước 1: Cài MongoDB Community Server

Tải và cài MongoDB Community Server cho Windows. Khi cài nên chọn cài kèm MongoDB Compass để xem dữ liệu bằng giao diện.

### Bước 2: Kiểm tra MongoDB service

Mở PowerShell:

```powershell
mongosh
```

Nếu vào được shell MongoDB là đã chạy.

### Bước 3: Chạy backend

```powershell
cd backend-server
npm install
npm run seed:admin
npm run seed:data
npm run dev
```

Database `clothing_store` sẽ tự sinh khi có dữ liệu đầu tiên.

### Bước 4: Mở MongoDB Compass

Kết nối bằng URI:

```text
mongodb://127.0.0.1:27017
```

Sau đó mở database `clothing_store` để xem các collection.

## 3. Cách đổi sang MongoDB Atlas/cloud

Nếu muốn có tài khoản MongoDB online để quản lý data giống production:

1. Tạo tài khoản MongoDB Atlas.
2. Tạo project và cluster miễn phí.
3. Tạo database user/password.
4. Whitelist IP hiện tại hoặc tạm dùng `0.0.0.0/0` trong giai đoạn demo.
5. Lấy connection string dạng:

```env
DB_URL=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/clothing_store?retryWrites=true&w=majority
```

6. Thay `DB_URL` trong `backend-server/.env`.
7. Chạy lại backend.

## 4. Tài khoản admin hiện tại và bản nâng cấp

Bản cũ chỉ seed một tài khoản admin từ `.env`:

```env
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@123456
```

Bản nâng cấp đã thêm phân quyền dashboard:

- `owner`: chủ cửa hàng, có quyền tạo/sửa/xóa tài khoản quản lý.
- `manager`: tài khoản quản lý/nhân viên cấp quản lý, có thể đăng nhập dashboard.
- `staff`: tài khoản nhân viên, có thể đăng nhập dashboard.

Tất cả vẫn giữ `role = admin` để dashboard cũ không bị vỡ route. Quyền chủ/nhân viên được phân biệt bằng trường mới `account_type`.

Menu mới trong dashboard:

```text
Tài khoản quản lý
```

Chỉ tài khoản `owner` thấy và dùng được menu này.

## 5. Thanh toán QR realtime

Bản cũ chỉ có COD vì:

- `customerOrder.payment_method` chỉ cho `cod`.
- Frontend checkout khóa cứng `paymentMethod = 'cod'`.
- Backend từ chối mọi phương thức khác COD.

Bản nâng cấp đã thêm:

- `payment_method = cod | payos`.
- Trang chọn phương thức thanh toán: COD hoặc QR ngân hàng.
- Trang `/payment/qr/:orderId` hiển thị QR realtime.
- API kiểm tra trạng thái thanh toán: `GET /api/payment/status/:orderId`.
- Webhook PayOS: `POST /api/payment/payos-webhook`.
- Collection mới `payments` để lưu giao dịch QR.

## 6. Cấu hình PayOS

Thêm vào `backend-server/.env`:

```env
PAYOS_CLIENT_ID=your_client_id
PAYOS_API_KEY=your_api_key
PAYOS_CHECKSUM_KEY=your_checksum_key
PAYOS_RETURN_URL=http://localhost:3000/payment-return
PAYOS_CANCEL_URL=http://localhost:3000/payment-cancel
PAYOS_EXPIRE_SECONDS=900
```

Trong PayOS dashboard, cấu hình webhook URL:

```text
http://localhost:5000/api/payment/payos-webhook
```

Khi deploy thật, thay bằng domain thật, ví dụ:

```text
https://api.tenmiencuaban.com/api/payment/payos-webhook
```

Lưu ý: localhost không nhận webhook từ PayOS trên Internet. Khi demo local muốn test webhook thật, cần dùng ngrok hoặc Cloudflare Tunnel.

## 7. Luồng thanh toán QR

1. Khách chọn “Thanh toán QR ngân hàng”.
2. Backend tạo đơn hàng ở `customerOrders`.
3. Backend gọi PayOS tạo payment link và QR.
4. Backend lưu giao dịch vào `payments`.
5. Frontend chuyển sang `/payment/qr/:orderId`.
6. Trang QR tự gọi API kiểm tra trạng thái mỗi 5 giây.
7. Khi PayOS báo `PAID`, backend cập nhật đơn hàng thành `payment_status = paid`.
8. Website tự chuyển sang trang xác nhận đơn hàng.
