# Tổng hợp thay đổi bản cập nhật

## Backend

- Áp backend seed/script từ bản `codedatn_single_shop_clean_FIXED_SOURCE_BACKEND_FIXED` vào bản chính.
- Bổ sung seed dữ liệu demo thời trang qua `npm run seed:data`.
- Tách port:
  - Backend: `5000`
  - User website: `3000`
  - Admin dashboard: `3001`
- Sửa CORS và Socket.IO theo đúng 2 frontend.
- Thêm ảnh SVG demo cho danh mục, sản phẩm và banner.
- Cải thiện logic lọc/tìm kiếm/sắp xếp sản phẩm.

## Frontend user

- Làm lại layout trang chủ theo phong cách website thời trang lớn: hero banner, danh mục, collection, product edit, newsletter.
- Làm lại header, footer, card sản phẩm, listing/search/category.
- Bổ sung fallback ảnh thời trang để demo luôn đẹp ngay cả khi chưa upload ảnh thật.

## Tài liệu

- Cập nhật `README_CHAY_DUOC.md`.
- Thêm `PORTS.md`.
- Cập nhật README cho backend, user frontend và admin dashboard.
