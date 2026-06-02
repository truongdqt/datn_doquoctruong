import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { MdEmail, MdSearch } from 'react-icons/md';
import { FaFacebookF, FaInstagram, FaYoutube, FaRegUser, FaBars, FaTimes, FaPhoneAlt } from 'react-icons/fa';
import { FaHeart, FaCartShopping } from 'react-icons/fa6';
import { get_card_products, get_wishlist_products } from '../store/reducers/cardReducer';

const Header = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { categorys = [] } = useSelector(state => state.home);
    const { userInfo } = useSelector(state => state.auth);
    const { card_product_count, wishlist_count } = useSelector(state => state.card);

    const [showSidebar, setShowSidebar] = useState(false);
    const [searchValue, setSearchValue] = useState('');
    const [category, setCategory] = useState('');

    const navLinks = useMemo(() => ([
        { label: 'Trang chủ', to: '/' },
        { label: 'Nam', to: '/products?category=Nam' },
        { label: 'Nữ', to: '/products?category=Nữ' },
        { label: 'Trẻ em', to: '/products?category=Trẻ em' },
        { label: 'Sale', to: '/products?sort=discount' },
        { label: 'Cửa hàng', to: '/products' }
    ]), []);

    const quickCategories = categorys.length > 0
        ? categorys.slice(0, 8)
        : [
            { name: 'Nam' }, { name: 'Nữ' }, { name: 'Trẻ em' }, { name: 'Áo thun' },
            { name: 'Sơ mi' }, { name: 'Quần jeans' }, { name: 'Váy đầm' }, { name: 'Phụ kiện' }
        ];

    const doSearch = (e) => {
        e?.preventDefault();
        const params = new URLSearchParams();
        if (category) params.set('category', category);
        if (searchValue.trim()) params.set('value', searchValue.trim());
        navigate(`/products/search?${params.toString()}`);
        setShowSidebar(false);
    };

    const redirectCardPage = () => {
        navigate(userInfo ? '/card' : '/login');
    };

    useEffect(() => {
        if (userInfo) {
            dispatch(get_card_products(userInfo.id));
            dispatch(get_wishlist_products(userInfo.id));
        }
    }, [userInfo, dispatch]);

    const ActionIcon = ({ children, count = 0, onClick, label }) => (
        <button
            type="button"
            onClick={onClick}
            className="relative h-10 w-10 rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-900 hover:shadow-md"
            aria-label={label}
        >
            <span className="flex h-full w-full items-center justify-center text-lg">{children}</span>
            {count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                    {count}
                </span>
            )}
        </button>
    );

    return (
        <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
            <div className="bg-slate-950 text-white">
                <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
                    <div className="hidden items-center gap-5 md:flex">
                        <span className="flex items-center gap-2"><MdEmail /> hotro@thoitrang.com</span>
                        <span className="flex items-center gap-2"><FaPhoneAlt /> 1900 1234</span>
                    </div>
                    <p className="mx-auto font-semibold tracking-wide md:mx-0">Miễn phí vận chuyển cho đơn từ 499K · Đổi trả trong 7 ngày</p>
                    <div className="hidden items-center gap-4 md:flex">
                        <FaFacebookF /> <FaInstagram /> <FaYoutube />
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-20 items-center justify-between gap-4">
                    <Link to="/" className="group flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-950 text-sm font-black tracking-tight text-white transition group-hover:scale-105">
                            FH
                        </span>
                        <span className="leading-tight">
                            <span className="block text-xl font-black uppercase tracking-[0.18em] text-slate-950">Fashion</span>
                            <span className="block text-[11px] font-bold uppercase tracking-[0.34em] text-slate-500">House</span>
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-7 text-sm font-bold uppercase tracking-wide text-slate-700 lg:flex">
                        {navLinks.map(link => (
                            <Link
                                key={link.label}
                                to={link.to}
                                className={`transition hover:text-red-600 ${pathname === link.to ? 'text-red-600' : ''}`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    <form onSubmit={doSearch} className="hidden h-11 w-[360px] items-center overflow-hidden rounded-full border border-slate-200 bg-slate-50 lg:flex">
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="h-full w-32 bg-transparent px-4 text-sm font-semibold text-slate-600 outline-none"
                            aria-label="Chọn danh mục"
                        >
                            <option value="">Tất cả</option>
                            {categorys.map((c) => <option key={c._id || c.name} value={c.name}>{c.name}</option>)}
                        </select>
                        <input
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
                            placeholder="Tìm áo, váy, jeans..."
                        />
                        <button type="submit" className="flex h-full w-12 items-center justify-center bg-slate-950 text-white transition hover:bg-red-600" aria-label="Tìm kiếm">
                            <MdSearch className="text-xl" />
                        </button>
                    </form>

                    <div className="flex items-center gap-2">
                        <ActionIcon
                            label="Yêu thích"
                            count={wishlist_count}
                            onClick={() => navigate(userInfo ? '/dashboard/my-wishlist' : '/login')}
                        >
                            <FaHeart />
                        </ActionIcon>
                        <ActionIcon label="Giỏ hàng" count={card_product_count} onClick={redirectCardPage}>
                            <FaCartShopping />
                        </ActionIcon>
                        <Link
                            to={userInfo ? '/dashboard' : '/login'}
                            className="hidden rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-slate-800 transition hover:border-slate-950 hover:bg-slate-950 hover:text-white md:inline-flex"
                        >
                            <FaRegUser className="mr-2 mt-0.5" /> {userInfo ? userInfo.name : 'Đăng nhập'}
                        </Link>
                        <button
                            type="button"
                            onClick={() => setShowSidebar(true)}
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-900 lg:hidden"
                            aria-label="Mở menu"
                        >
                            <FaBars />
                        </button>
                    </div>
                </div>

                <div className="hidden border-t border-slate-100 py-3 lg:block">
                    <div className="flex items-center gap-3 overflow-x-auto text-sm">
                        <span className="shrink-0 font-black uppercase tracking-[0.18em] text-slate-400">Danh mục</span>
                        {quickCategories.map((cat) => (
                            <Link
                                key={cat._id || cat.name}
                                to={`/products?category=${encodeURIComponent(cat.name)}`}
                                className="shrink-0 rounded-full bg-slate-100 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-950 hover:text-white"
                            >
                                {cat.name}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {showSidebar && (
                <div className="fixed inset-0 z-[999] lg:hidden">
                    <button
                        type="button"
                        className="absolute inset-0 bg-slate-950/50"
                        onClick={() => setShowSidebar(false)}
                        aria-label="Đóng menu"
                    />
                    <div className="absolute right-0 top-0 h-full w-[86%] max-w-sm overflow-y-auto bg-white p-6 shadow-2xl">
                        <div className="mb-6 flex items-center justify-between">
                            <Link to="/" onClick={() => setShowSidebar(false)} className="text-2xl font-black uppercase tracking-[0.18em] text-slate-950">Fashion</Link>
                            <button type="button" onClick={() => setShowSidebar(false)} className="rounded-full border border-slate-200 p-3 text-slate-900" aria-label="Đóng menu">
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={doSearch} className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="h-12 w-full border-b border-slate-200 bg-white px-4 text-sm font-semibold outline-none"
                            >
                                <option value="">Tất cả danh mục</option>
                                {categorys.map((c) => <option key={c._id || c.name} value={c.name}>{c.name}</option>)}
                            </select>
                            <div className="flex h-12 items-center">
                                <input
                                    value={searchValue}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                    className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm outline-none"
                                    placeholder="Tìm kiếm sản phẩm"
                                />
                                <button type="submit" className="h-full w-14 bg-slate-950 text-white"><MdSearch className="mx-auto text-xl" /></button>
                            </div>
                        </form>

                        <nav className="space-y-2">
                            {navLinks.map(link => (
                                <Link
                                    key={link.label}
                                    to={link.to}
                                    onClick={() => setShowSidebar(false)}
                                    className="block rounded-2xl px-4 py-3 text-base font-bold text-slate-800 transition hover:bg-slate-100"
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </nav>

                        <div className="mt-8 rounded-3xl bg-slate-950 p-5 text-white">
                            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/60">Hotline</p>
                            <p className="mt-2 text-2xl font-black">1900 1234</p>
                            <p className="mt-1 text-sm text-white/70">Tư vấn size, phối đồ và hỗ trợ đơn hàng.</p>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
};

export default Header;
