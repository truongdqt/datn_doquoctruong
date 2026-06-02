import React from 'react';
import { FaBell, FaList, FaSearch } from 'react-icons/fa';
import { FiExternalLink } from 'react-icons/fi';
import { useSelector } from 'react-redux';

const Header = ({ showSidebar, setShowSidebar }) => {
    const { userInfo } = useSelector(state => state.auth);
    const displayName = userInfo?.name || 'Admin';
    const accountTypeLabel = {
        owner: 'Chủ cửa hàng',
        manager: 'Quản lý',
        staff: 'Nhân viên'
    };
    const displayRole = userInfo?.role === 'admin'
        ? (accountTypeLabel[userInfo?.account_type || 'owner'] || 'Quản trị viên')
        : 'Người dùng';
    const avatar = userInfo?.role === 'admin'
        ? '/images/admin.png'
        : (userInfo?.image || '/images/user.png');
    const userUrl = process.env.REACT_APP_USER_URL || 'http://localhost:3000';

    return (
        <header className='fixed top-0 left-0 z-40 w-full px-4 py-4 sm:px-6 lg:px-8'>
            <div className='ml-0 lg:ml-[280px]'>
                <div className='flex h-[72px] items-center justify-between rounded-3xl border border-white/70 bg-white/85 px-4 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:px-6'>
                    <div className='flex items-center gap-3'>
                        <button
                            onClick={() => setShowSidebar(!showSidebar)}
                            className='flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-slate-900/15 transition hover:bg-indigo-700 lg:hidden'
                            aria-label='Mở menu'
                        >
                            <FaList />
                        </button>

                        <div className='hidden md:block'>
                            <p className='text-xs font-bold uppercase tracking-[0.22em] text-slate-400'>Dashboard</p>
                            <h1 className='text-lg font-black text-slate-950'>Quản lý cửa hàng thời trang</h1>
                        </div>
                    </div>

                    <div className='hidden lg:flex w-[420px] items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100'>
                        <FaSearch className='mr-3 text-slate-400' />
                        <input
                            className='w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400'
                            type='text'
                            name='search'
                            placeholder='Tìm nhanh sản phẩm, đơn hàng, danh mục...'
                        />
                    </div>

                    <div className='flex items-center gap-3'>
                        <a
                            href={userUrl}
                            target='_blank'
                            rel='noreferrer'
                            className='hidden sm:flex h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700'
                        >
                            Xem website <FiExternalLink />
                        </a>

                        <button className='relative flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700' aria-label='Thông báo'>
                            <FaBell />
                            <span className='absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white' />
                        </button>

                        <div className='flex items-center gap-3 rounded-2xl border border-slate-200 bg-white py-1.5 pl-3 pr-2 shadow-sm'>
                            <div className='hidden sm:block text-right'>
                                <h2 className='text-sm font-black leading-5 text-slate-950'>{displayName}</h2>
                                <span className='text-xs font-semibold text-slate-500'>{displayRole}</span>
                            </div>
                            <div className='relative'>
                                <img
                                    className='h-11 w-11 rounded-2xl object-cover ring-2 ring-indigo-100'
                                    src={avatar}
                                    alt={displayName}
                                />
                                <span className='absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500' />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
