# Báo cáo kiểm tra nhanh

- Kiểm tra cú pháp backend bằng `node -c`: không phát hiện lỗi cú pháp ở các file JavaScript backend.
- Kiểm tra parse JavaScript/JSX frontend bằng TypeScript parser: không phát hiện lỗi parse.
- Kiểm tra import tương đối nội bộ: không phát hiện import local bị thiếu.
- Đã kiểm tra và bổ sung custom Tailwind screen `md-lg` cho các class đang dùng.
- Chưa chạy build React đầy đủ trong sandbox vì gói đã loại `node_modules`; cần chạy `npm install` trên máy có mạng rồi `npm start` hoặc `npm run build`.
- Chưa test runtime MongoDB vì sandbox không có MongoDB local đang chạy.
