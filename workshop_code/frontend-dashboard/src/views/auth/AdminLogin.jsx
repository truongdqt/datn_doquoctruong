import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { admin_login, messageClear } from '../../store/Reducers/authReducer';
import { PropagateLoader } from 'react-spinners';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { FaEnvelope, FaLock, FaShieldAlt } from 'react-icons/fa';

const AdminLogin = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { loader, errorMessage, successMessage } = useSelector(state => state.auth);

    const [state, setState] = useState({
        email: '',
        password: ''
    });

    const inputHandle = (e) => {
        setState({
            ...state,
            [e.target.name]: e.target.value
        });
    };

    const submit = (e) => {
        e.preventDefault();
        dispatch(admin_login(state));
    };

    useEffect(() => {
        if (errorMessage) {
            toast.error(errorMessage);
            dispatch(messageClear());
        }
        if (successMessage) {
            toast.success(successMessage);
            dispatch(messageClear());
            navigate('/admin/dashboard');
        }
    }, [errorMessage, successMessage, dispatch, navigate]);

    return (
        <div className='relative min-h-screen overflow-hidden bg-slate-950 px-4 py-8 text-white'>
            <div className='absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.55),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.35),transparent_34%)]' />
            <div className='absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5 blur-3xl' />

            <div className='relative mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl items-center justify-center'>
                <div className='grid w-full overflow-hidden rounded-[36px] border border-white/10 bg-white/10 shadow-2xl shadow-black/30 backdrop-blur-xl lg:grid-cols-2'>
                    <div className='hidden p-10 lg:flex lg:flex-col lg:justify-between'>
                        <div>
                            <div className='mb-8 flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-slate-950'>
                                <FaShieldAlt className='text-2xl' />
                            </div>
                            <h1 className='max-w-md text-4xl font-black leading-tight tracking-tight'>Quản trị cửa hàng thời trang hiện đại.</h1>
                            <p className='mt-4 max-w-md text-sm leading-7 text-slate-300'>Theo dõi doanh thu, sản phẩm, danh mục, đơn hàng và tương tác khách hàng trên một bảng điều khiển gọn, rõ và dễ thao tác.</p>
                        </div>

                        <div className='grid grid-cols-3 gap-3 text-center'>
                            {['Sản phẩm', 'Đơn hàng', 'Khách hàng'].map(item => (
                                <div key={item} className='rounded-3xl border border-white/10 bg-white/10 p-4'>
                                    <p className='text-sm font-bold'>{item}</p>
                                    <span className='text-xs text-slate-300'>Quản lý nhanh</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className='bg-white p-6 text-slate-900 sm:p-10'>
                        <div className='mx-auto max-w-md'>
                            <div className='mb-8 text-center'>
                                <img className='mx-auto mb-4 h-16 object-contain' src='/images/logo.png' alt='Logo' />
                                <h2 className='text-3xl font-black tracking-tight'>Đăng nhập Admin</h2>
                                <p className='mt-2 text-sm text-slate-500'>Nhập tài khoản quản trị để vào dashboard.</p>
                            </div>

                            <form onSubmit={submit} className='space-y-5'>
                                <div>
                                    <label htmlFor='email' className='mb-2 block text-sm font-bold text-slate-700'>Email</label>
                                    <div className='relative'>
                                        <FaEnvelope className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400' />
                                        <input
                                            onChange={inputHandle}
                                            value={state.email}
                                            className='w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100'
                                            type='email'
                                            name='email'
                                            placeholder='admin@example.com'
                                            id='email'
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor='password' className='mb-2 block text-sm font-bold text-slate-700'>Mật khẩu</label>
                                    <div className='relative'>
                                        <FaLock className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400' />
                                        <input
                                            onChange={inputHandle}
                                            value={state.password}
                                            className='w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100'
                                            type='password'
                                            name='password'
                                            placeholder='Admin@123456'
                                            id='password'
                                            required
                                        />
                                    </div>
                                </div>

                                <button
                                    disabled={loader}
                                    className={`flex w-full items-center justify-center rounded-2xl py-3 text-sm font-black text-white shadow-lg transition ${loader ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-950 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-indigo-700/25'}`}
                                >
                                    {loader ? <PropagateLoader color='#fff' size={10} /> : 'Đăng nhập hệ thống'}
                                </button>
                            </form>

                            <div className='mt-6 rounded-2xl bg-indigo-50 p-4 text-sm text-indigo-900'>
                                <p className='font-bold'>Tài khoản demo</p>
                                <p>Email: admin@example.com</p>
                                <p>Mật khẩu: Admin@123456</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
