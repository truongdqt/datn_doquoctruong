# Frontend user - website khách hàng

Website khách hàng của shop quần áo.

## Port

```text
http://localhost:3000
```

File cấu hình: `.env`

```env
PORT=3000
REACT_APP_APP_ROLE=user
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_ADMIN_URL=http://localhost:3001
```

## Chạy

```bash
npm install
npm start
```

## Giao diện đã làm lại

- Header sticky có menu Nam/Nữ/Trẻ em/Sale, search theo danh mục, badge giỏ hàng/yêu thích.
- Trang chủ có hero banner, category carousel, collection Nam/Nữ/Trẻ em, product cards và newsletter.
- Trang sản phẩm/search/category dùng cùng layout hiện đại.
- Product card có nhãn sale, rating, màu, giá khuyến mãi và thao tác nhanh.
