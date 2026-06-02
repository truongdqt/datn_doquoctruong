# Bản rút gọn theo mô hình một cửa hàng

## Đã lược bỏ

- Hệ tài khoản seller/multi-shop: đăng ký seller, đăng nhập seller, quản lý seller, seller portal.
- Marketplace order splitting: `authOrder`, sub-order theo seller, ví seller, ví shop, payout/withdraw.
- Stripe/Stripe Connect: backend payment routes, frontend payment pages/components/context, dependencies Stripe.
- AI chatbot: routes/controllers/models/config/test files backend và component/service frontend.
- Chat admin-seller: chỉ giữ chat khách hàng ↔ cửa hàng/admin.
- Source code nằm nhầm trong `backend-server/uploads/chat`.
- Các lockfile cũ đã xóa để tránh giữ dependency đã bị lược bỏ; chạy `npm install` lại ở từng app để tạo lockfile mới.

## Đã giữ và chuyển vai trò

- CRUD sản phẩm từ `frontend-dashboard/src/views/seller/*` đã chuyển sang `frontend-dashboard/src/views/admin/*`.
- Route dashboard sản phẩm chuyển từ `/seller/...` sang `/admin/...`.
- Product model bỏ `sellerId`, `shopName`; admin quản toàn bộ sản phẩm của cửa hàng.
- Đơn hàng đơn giản: 1 đơn = 1 `customerOrder`; phí ship tính một lần; COD là phương thức thanh toán chính.
- Trang `/shops` được redirect sang `/products`; nội dung listing/filter sản phẩm vẫn giữ.
- Banner trang chủ có fallback banner thời trang khi chưa có banner trong DB.

## Lưu ý kỹ thuật

- Một số tên route/socket chat cũ vẫn còn chữ `seller` để giữ tương thích với reducer/socket hiện có, nhưng nghiệp vụ đã được đổi thành cửa hàng/admin ↔ khách hàng.
- Sau khi giải nén bản này, chạy lần lượt:

```bash
cd backend-server && npm install
cd ../frontend-dashboard && npm install
cd ../frontend-user && npm install
```

Sau đó chạy backend, dashboard và user frontend như cấu hình sẵn trong từng `package.json`.
