# Changelog chỉnh giao diện admin

## File đã chỉnh

- `frontend-dashboard/src/layout/MainLayout.jsx`
- `frontend-dashboard/src/layout/Header.jsx`
- `frontend-dashboard/src/layout/Sidebar.jsx`
- `frontend-dashboard/src/views/auth/AdminLogin.jsx`
- `frontend-dashboard/src/views/admin/AdminDashboard.jsx`
- `frontend-dashboard/src/index.css`
- `backend-server/controllers/dasboard/dashboardController.js`

## Nội dung chỉnh

- Đổi layout admin sang nền sáng hiện đại, sidebar tối màu, header nổi dạng glassmorphism.
- Cập nhật sidebar với trạng thái active rõ hơn, icon nền nổi và khu vực trạng thái hệ thống.
- Cập nhật header với tiêu đề trang động, ô tìm kiếm, icon thông báo/email và thẻ tài khoản.
- Làm mới trang đăng nhập admin theo bố cục 2 cột, có vùng giới thiệu admin console.
- Làm mới dashboard admin: hero section, card chỉ số, biểu đồ doanh thu/đơn hàng, đơn hàng gần đây, trạng thái đơn hàng, trạng thái thanh toán, sản phẩm nổi bật và khách hàng mới.
- Sửa dữ liệu dashboard backend để trả thêm `newCustomers` và thống kê khách hàng mới theo tháng.
- Bỏ log debug trong dashboard cũ và dùng dữ liệu doanh thu từ backend để tránh tính sai doanh thu.
