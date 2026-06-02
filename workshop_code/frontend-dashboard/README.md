# Frontend dashboard - admin

Dashboard quản trị shop quần áo.

## Port

```text
http://localhost:3001
```

File cấu hình: `.env`

```env
PORT=3001
REACT_APP_APP_ROLE=admin
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_USER_URL=http://localhost:3000
```

## Chạy

```bash
npm install
npm start
```

## Đăng nhập admin demo

Sau khi chạy backend và `npm run seed:data`:

- Email: `admin@example.com`
- Mật khẩu: `Admin@123456`

## Cập nhật giao diện admin

Các màn hình đã được chỉnh lại:

- `layout/Sidebar.jsx`
- `layout/Header.jsx`
- `views/auth/AdminLogin.jsx`
- `views/admin/AdminDashboard.jsx`
- `views/admin/Category.jsx`
- `views/admin/Products.jsx`
- `views/admin/Orders.jsx`
- `views/components/Search.jsx`

Giao diện mới dùng TailwindCSS, ưu tiên layout sáng, card bo góc lớn, bảng rõ ràng, trạng thái màu nhẹ và thao tác dễ nhìn hơn.
