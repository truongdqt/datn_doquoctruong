# Ghi chú kiểm tra đồ án website cửa hàng bán quần áo

## Đánh giá nhanh

Sau khi vá, dự án phù hợp với mô hình đồ án website bán quần áo dạng một cửa hàng: có website khách hàng, dashboard quản trị, backend API, MongoDB, quản lý sản phẩm/danh mục/banner/đơn hàng, giỏ hàng, yêu thích, địa chỉ giao hàng, đặt hàng COD và chat khách hàng với cửa hàng.

## Các điểm vẫn nên bổ sung nếu muốn điểm cao hơn

- Seed dữ liệu mẫu sản phẩm/danh mục/banner để demo có dữ liệu ngay sau khi cài.
- Kiểm thử tự động hoặc ít nhất checklist test thủ công.
- Hoàn thiện tài liệu phân tích thiết kế: ERD, use case, sơ đồ luồng, mô tả API.
- Xử lý bảo mật production: secret mạnh, HTTPS, phân quyền chi tiết, validate dữ liệu toàn bộ API.
- Tối ưu kho khi nhiều người đặt cùng lúc. Bản vá đã bỏ transaction để dễ chạy local, phù hợp demo; production nên dùng MongoDB replica set và transaction hoặc cơ chế giữ hàng.
- Thêm thanh toán online nếu đề tài yêu cầu bắt buộc. Bản rút gọn hiện dùng COD là chính.

## Cập nhật lần này

- Làm lại giao diện admin theo phong cách dashboard hiện đại: sidebar tối, header sáng dạng glass, nền gradient nhẹ, dashboard KPI, biểu đồ, danh sách đơn hàng, sản phẩm bán chạy và khách hàng mới.
- Làm mới trang đăng nhập admin, trang danh mục, trang sản phẩm và trang đơn hàng.
- Sửa lỗi JSX ở trang danh mục do bị lặp thẻ `<input`.
- Bổ sung hỗ trợ gửi email bằng Gmail SMTP qua `nodemailer`, đồng thời vẫn giữ fallback Mailgun.
- Bổ sung file `CHECKLIST_NOP_DATN_CODEDATN.md` để rà soát những phần cần có trước khi nộp đồ án.

## Bổ sung sau rà soát Mongo/Admin/Thanh toán QR

- Đã thêm lưu giao dịch QR vào collection `payments`.
- Đã mở lại luồng thanh toán online qua PayOS, vẫn giữ COD.
- Đã thêm trang `/payment/qr/:orderId` để hiển thị QR realtime và tự kiểm tra trạng thái.
- Đã thêm quản lý nhiều tài khoản dashboard: `owner`, `manager`, `staff`.
- Tài khoản seed mặc định từ `.env` là `owner`.
