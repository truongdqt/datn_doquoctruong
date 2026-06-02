import { lazy } from "react";

const AdminDashboard = lazy(() => import('../../views/admin/AdminDashboard'))
const Orders = lazy(() => import('../../views/admin/Orders'))
const OrderDetails = lazy(() => import('../../views/admin/OrderDetails'))
const Category = lazy(() => import('../../views/admin/Category'))
const AddProduct = lazy(() => import('../../views/admin/AddProduct'))
const EditProduct = lazy(() => import('../../views/admin/EditProduct'))
const Products = lazy(() => import('../../views/admin/Products'))
const ProductDetail = lazy(() => import('../../views/admin/ProductDetail'))
const DiscountProducts = lazy(() => import('../../views/admin/DiscountProducts'))
const AddBanner = lazy(() => import('../../views/admin/AddBanner'))
const ChatCustomer = lazy(() => import('../../views/admin/ChatCustomer'))
const AdminAccounts = lazy(() => import('../../views/admin/AdminAccounts'))

export const adminRoutes = [
    { path: 'admin/dashboard', element: <AdminDashboard />, role: 'admin' },
    { path: 'admin/category', element: <Category />, role: 'admin' },
    { path: 'admin/products', element: <Products />, role: 'admin' },
    { path: 'admin/add-product', element: <AddProduct />, role: 'admin' },
    { path: 'admin/edit-product/:productId', element: <EditProduct />, role: 'admin' },
    { path: 'admin/product-detail/:productId', element: <ProductDetail />, role: 'admin' },
    { path: 'admin/discount-product', element: <DiscountProducts />, role: 'admin' },
    { path: 'admin/add-banner/:productId', element: <AddBanner />, role: 'admin' },
    { path: 'admin/orders', element: <Orders />, role: 'admin' },
    { path: 'admin/order/details/:orderId', element: <OrderDetails />, role: 'admin' },
    { path: 'admin/chat-customer', element: <ChatCustomer />, role: 'admin' },
    { path: 'admin/chat-customer/:customerId', element: <ChatCustomer />, role: 'admin' },
    { path: 'admin/accounts', element: <AdminAccounts />, role: 'admin', ownerOnly: true }
]
