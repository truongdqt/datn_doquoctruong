import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaFacebookF, FaInstagram, FaYoutube, FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaHeart } from 'react-icons/fa';
import { FaCartShopping } from 'react-icons/fa6';

const Footer = () => {
    const currentYear = new Date().getFullYear();
    const { userInfo } = useSelector(state => state.auth);
    const { card_product_count, wishlist_count } = useSelector(state => state.card);

    return (
        <footer className="relative bg-slate-950 pb-20 text-white lg:pb-0">
            <div className="border-b border-white/10">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-8 sm:px-6 md:grid-cols-3 lg:px-8">
                    {[
                        ['Đổi trả 7 ngày', 'Hỗ trợ đổi size và đổi mẫu nhanh chóng'],
                        ['Giao hàng toàn quốc', 'Theo dõi đơn hàng trực tiếp trên tài khoản'],
                        ['Tư vấn phối đồ', 'Đội ngũ hỗ trợ chọn size và outfit']
                    ].map(([title, desc]) => (
                        <div key={title} className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                            <h3 className="font-black uppercase tracking-wide">{title}</h3>
                            <p className="mt-2 text-sm leading-6 text-white/60">{desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <Link to="/" className="text-3xl font-black uppercase tracking-[0.18em]">Fashion</Link>
                        <p className="mt-4 max-w-sm text-sm leading-7 text-white/60">
                            Website bán quần áo một cửa hàng, tập trung vào trải nghiệm mua sắm rõ ràng: danh mục dễ tìm, sản phẩm đẹp, giỏ hàng nhanh và đặt hàng COD.
                        </p>
                        <div className="mt-6 flex gap-3">
                            {[FaFacebookF, FaInstagram, FaYoutube].map((Icon, index) => (
                                <a key={index} href="https://www.facebook.com" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-red-600" aria-label="Mạng xã hội">
                                    <Icon />
                                </a>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-black uppercase tracking-[0.22em] text-white/50">Mua sắm</h3>
                        <nav className="mt-5 space-y-3 text-sm font-semibold text-white/70">
                            {[
                                ['Nam', '/products?category=Nam'],
                                ['Nữ', '/products?category=Nữ'],
                                ['Trẻ em', '/products?category=Trẻ em'],
                                ['Áo thun', '/products?category=Áo thun'],
                                ['Phụ kiện', '/products?category=Phụ kiện']
                            ].map(([label, to]) => <Link key={label} to={to} className="block transition hover:text-white">{label}</Link>)}
                        </nav>
                    </div>

                    <div>
                        <h3 className="text-sm font-black uppercase tracking-[0.22em] text-white/50">Hỗ trợ</h3>
                        <nav className="mt-5 space-y-3 text-sm font-semibold text-white/70">
                            {[
                                ['Giỏ hàng', userInfo ? '/card' : '/login'],
                                ['Đơn hàng của tôi', userInfo ? '/dashboard/my-orders' : '/login'],
                                ['Địa chỉ giao hàng', userInfo ? '/dashboard/my-addresses' : '/login'],
                                ['Yêu thích', userInfo ? '/dashboard/my-wishlist' : '/login'],
                                ['Chat với cửa hàng', userInfo ? '/dashboard/chat' : '/login']
                            ].map(([label, to]) => <Link key={label} to={to} className="block transition hover:text-white">{label}</Link>)}
                        </nav>
                    </div>

                    <div>
                        <h3 className="text-sm font-black uppercase tracking-[0.22em] text-white/50">Liên hệ</h3>
                        <div className="mt-5 space-y-4 text-sm text-white/70">
                            <p className="flex gap-3"><FaMapMarkerAlt className="mt-1 text-red-500" /> 123 Nguyễn Huệ, Quận 1, TP.HCM</p>
                            <p className="flex gap-3"><FaPhoneAlt className="mt-1 text-red-500" /> 1900 1234</p>
                            <p className="flex gap-3"><FaEnvelope className="mt-1 text-red-500" /> hotro@thoitrang.com</p>
                        </div>
                        <div className="mt-6 rounded-3xl bg-white p-2">
                            <div className="flex gap-2">
                                <input type="email" placeholder="Email nhận ưu đãi" className="min-w-0 flex-1 rounded-2xl px-4 text-sm text-slate-950 outline-none" />
                                <button type="button" className="rounded-2xl bg-red-600 px-4 py-3 text-sm font-black text-white transition hover:bg-slate-950">Đăng ký</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-12 border-t border-white/10 pt-6 text-center text-sm text-white/50 md:flex md:items-center md:justify-between md:text-left">
                    <p>© {currentYear} Fashion House. Bảo lưu mọi quyền.</p>
                    <p className="mt-2 md:mt-0">Thanh toán khi nhận hàng · Bảo mật thông tin khách hàng</p>
                </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white shadow-2xl lg:hidden">
                <div className="grid grid-cols-4 py-2 text-[11px] font-bold text-slate-600">
                    {[
                        { to: '/', label: 'Trang chủ', icon: '⌂' },
                        { to: '/products', label: 'Mua sắm', icon: '⌁' },
                        { to: userInfo ? '/card' : '/login', label: 'Giỏ hàng', icon: <FaCartShopping />, count: card_product_count },
                        { to: userInfo ? '/dashboard/my-wishlist' : '/login', label: 'Yêu thích', icon: <FaHeart />, count: wishlist_count }
                    ].map((item) => (
                        <Link key={item.label} to={item.to} className="flex flex-col items-center gap-1 text-slate-600">
                            <span className="relative flex h-6 items-center justify-center text-lg text-slate-950">
                                {item.icon}
                                {item.count > 0 && <span className="absolute -right-3 -top-1 rounded-full bg-red-600 px-1.5 text-[10px] font-black text-white">{item.count}</span>}
                            </span>
                            {item.label}
                        </Link>
                    ))}
                </div>
            </div>
        </footer>
    );
};

export default Footer;
