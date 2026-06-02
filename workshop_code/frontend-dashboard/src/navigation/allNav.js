import { RiAddBoxLine, RiChatSmile2Line, RiCouponLine, RiProductHuntLine } from 'react-icons/ri'
import { FiPackage, FiUsers } from 'react-icons/fi'
import { AiOutlineDashboard } from 'react-icons/ai'
import { BiCategoryAlt } from 'react-icons/bi'

export const allNav = [
    {
        id: 1,
        title: 'Bảng điều khiển',
        icon: <AiOutlineDashboard />,
        role: 'admin',
        path: '/admin/dashboard'
    },
    {
        id: 2,
        title: 'Danh mục',
        icon: <BiCategoryAlt />,
        role: 'admin',
        path: '/admin/category'
    },
    {
        id: 3,
        title: 'Tất cả sản phẩm',
        icon: <RiProductHuntLine />,
        role: 'admin',
        path: '/admin/products'
    },
    {
        id: 4,
        title: 'Thêm sản phẩm',
        icon: <RiAddBoxLine />,
        role: 'admin',
        path: '/admin/add-product'
    },
    {
        id: 5,
        title: 'Sản phẩm giảm giá',
        icon: <RiCouponLine />,
        role: 'admin',
        path: '/admin/discount-product'
    },
    {
        id: 6,
        title: 'Đơn hàng',
        icon: <FiPackage />,
        role: 'admin',
        path: '/admin/orders'
    },
    {
        id: 7,
        title: 'Chat khách hàng',
        icon: <RiChatSmile2Line />,
        role: 'admin',
        path: '/admin/chat-customer'
    },
    {
        id: 8,
        title: 'Tài khoản quản lý',
        icon: <FiUsers />,
        role: 'admin',
        path: '/admin/accounts',
        ownerOnly: true
    }
]
