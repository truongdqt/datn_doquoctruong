# Seed fix cho codedatn_single_shop_clean_FIXED

## Lỗi đã sửa

`seedShippingFees.js` cũ dùng `process.env.MONGODB_URI`, nhưng file `.env` hiện tại dùng:

```env
DB_URL=mongodb://127.0.0.1:27017/clothing_store
```

Vì vậy `mongoose.connect(process.env.MONGODB_URI)` nhận `undefined` và báo lỗi:

```txt
The `uri` parameter to `openUri()` must be a string, got "undefined"
```

Bản sửa đã cho script ưu tiên đọc `DB_URL`, sau đó mới fallback sang `MONGODB_URI`, `MONGO_URI`.

## Port đã tách rõ

```txt
Backend API + Socket.IO : http://localhost:5000
Website khách hàng      : http://localhost:3000
Dashboard admin         : http://localhost:3001
```

Các port này được khai báo trong `.env` của từng app. Backend dùng `CLIENT_URL` và `DASHBOARD_URL` để cấu hình CORS.

## Tài khoản được seed

### Tài khoản admin/người bán

```txt
Email: admin@example.com
Password: Admin@123456
```

### Tài khoản user/người mua

```txt
Email: user@example.com
Password: User@123456
```

## Lệnh chạy đề xuất

Mở terminal tại thư mục:

```powershell
cd D:\codedatn_single_shop_clean_FIXED\backend-server
```

Chạy toàn bộ dữ liệu demo:

```powershell
npm run seed:data
```

Hoặc chạy từng phần:

```powershell
npm run seed:admin
npm run seed:user
npm run seed:shipping
```

Sau đó chạy server:

```powershell
npm run server
```

## Dữ liệu demo được thêm

- 01 tài khoản admin dùng làm người bán/quản trị.
- 01 tài khoản customer dùng làm người mua.
- Địa chỉ mặc định cho customer.
- Dữ liệu phí vận chuyển mẫu.
- 08 danh mục thời trang: Nam, Nữ, Trẻ em, Áo thun, Sơ mi, Quần jeans, Váy đầm, Phụ kiện.
- 15 sản phẩm thời trang mẫu có size, màu, tồn kho, giá, giảm giá, rating, sold.
- 03 banner thời trang local nằm trong `backend-server/public/fashion`.

Script `seed:data` dùng `upsert`, nên có thể chạy lại nhiều lần mà không nhân đôi danh mục/sản phẩm/tài khoản chính.
