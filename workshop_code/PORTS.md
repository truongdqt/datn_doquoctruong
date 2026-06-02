# Port map của dự án

| Thành phần | Port | Biến môi trường | Ghi chú |
|---|---:|---|---|
| Backend API + Socket.IO | `5000` | `PORT`, `BACKEND_PORT` | Chạy trong `backend-server` |
| Website user/khách hàng | `3000` | `USER_PORT`, `frontend-user/.env: PORT` | Chạy trong `frontend-user` |
| Website admin/dashboard | `3001` | `ADMIN_PORT`, `frontend-dashboard/.env: PORT` | Chạy trong `frontend-dashboard` |

Luồng kết nối:

- User frontend gọi API: `http://localhost:5000/api`
- Admin frontend gọi API: `http://localhost:5000/api`
- User/Admin dùng Socket.IO: `http://localhost:5000`
- Backend chỉ cho phép CORS từ `http://localhost:3000`, `http://localhost:3001` và các URL `127.0.0.1` tương ứng.
