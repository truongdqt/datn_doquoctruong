import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getNav } from '../navigation/index';
import { BiLogOutCircle } from "react-icons/bi";
import { FiMenu, FiShoppingBag } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { logout } from '../store/Reducers/authReducer';

const Sidebar = ({ showSidebar, setShowSidebar }) => {
    const dispatch = useDispatch();
    const { role, userInfo } = useSelector(state => state.auth);
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [allNav, setAllNav] = useState([]);

    useEffect(() => {
        const navs = getNav(role, userInfo || {});
        setAllNav(navs);
    }, [role, userInfo]);

    const handleLogout = () => {
        dispatch(logout({ navigate, role }));
    };

    return (
        <>
            <div
                onClick={() => setShowSidebar(false)}
                className={`fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm transition-opacity duration-300 ${
                    showSidebar ? 'opacity-100 visible' : 'opacity-0 invisible'
                } lg:hidden`}
            />

            <aside
                className={`fixed top-0 z-50 h-screen w-[280px] overflow-hidden bg-slate-950 text-white shadow-2xl shadow-slate-950/30 transition-all duration-300 ${
                    showSidebar ? 'left-0' : '-left-[280px] lg:left-0'
                }`}
            >
                <div className='absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.45),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.25),transparent_30%)]' />
                <div className='relative flex h-full flex-col'>
                    <div className='flex h-24 items-center justify-between px-6'>
                        <Link to='/admin/dashboard' className='flex items-center gap-3'>
                            <div className='flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-950 shadow-lg shadow-white/10'>
                                <FiShoppingBag className='text-2xl' />
                            </div>
                            <div>
                                <p className='text-lg font-black leading-5 tracking-tight'>Fashion Admin</p>
                                <span className='text-xs font-medium text-indigo-100/80'>Quản trị cửa hàng</span>
                            </div>
                        </Link>

                        <button
                            onClick={() => setShowSidebar(false)}
                            className='lg:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20'
                            aria-label='Đóng menu'
                        >
                            <FiMenu />
                        </button>
                    </div>

                    <div className='mx-5 mb-5 rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur'>
                        <div className='flex items-center justify-between'>
                            <div>
                                <p className='text-xs uppercase tracking-[0.2em] text-indigo-100/70'>Trạng thái</p>
                                <p className='mt-1 text-sm font-bold'>Hệ thống sẵn sàng</p>
                            </div>
                            <span className='h-3 w-3 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50' />
                        </div>
                    </div>

                    <nav className='flex-1 overflow-y-auto px-4 pb-4'>
                        <ul className='space-y-2'>
                            {allNav.map((navItem) => {
                                const active = pathname === navItem.path;
                                return (
                                    <li key={navItem.id || navItem.title}>
                                        <Link
                                            to={navItem.path}
                                            onClick={() => setShowSidebar(false)}
                                            className={`group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition-all ${
                                                active
                                                    ? 'bg-white text-slate-950 shadow-xl shadow-black/10'
                                                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                                            }`}
                                        >
                                            {active && <span className='absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-indigo-500' />}
                                            <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg transition ${active ? 'bg-indigo-50 text-indigo-600' : 'bg-white/10 text-slate-200 group-hover:bg-white/15'}`}>
                                                {navItem.icon}
                                            </span>
                                            <span>{navItem.title}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    <div className='relative border-t border-white/10 p-4'>
                        <button
                            onClick={handleLogout}
                            className='flex w-full items-center gap-3 rounded-2xl bg-rose-500/10 px-4 py-3 text-sm font-bold text-rose-100 transition hover:bg-rose-500 hover:text-white'
                        >
                            <span className='flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-xl'>
                                <BiLogOutCircle />
                            </span>
                            Đăng xuất
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
