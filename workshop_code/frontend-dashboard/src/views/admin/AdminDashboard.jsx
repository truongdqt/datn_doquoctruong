import React, { useEffect, useMemo } from 'react';
import {
    FaBoxOpen,
    FaChartLine,
    FaChartPie,
    FaCheckCircle,
    FaCreditCard,
    FaMoneyBillWave,
    FaReceipt,
    FaShoppingBag,
    FaUsers
} from 'react-icons/fa';
import { FaCartShopping } from 'react-icons/fa6';
import { FiArrowRight, FiRefreshCw } from 'react-icons/fi';
import Chart from 'react-apexcharts';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { get_admin_dashboard_data } from '../../store/Reducers/dashboardReducer';
import moment from 'moment';

const formatCurrency = (value = 0) => `${Number(value || 0).toLocaleString('vi-VN')} ₫`;
const formatNumber = (value = 0) => Number(value || 0).toLocaleString('vi-VN');

const paymentLabel = (status) => {
    switch (status) {
        case 'paid':
        case 'completed':
            return 'Đã thanh toán';
        case 'pending':
            return 'Chờ thanh toán';
        default:
            return 'Chưa thanh toán';
    }
};

const paymentClass = (status) => {
    switch (status) {
        case 'paid':
        case 'completed':
            return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100';
        case 'pending':
            return 'bg-amber-50 text-amber-700 ring-1 ring-amber-100';
        default:
            return 'bg-rose-50 text-rose-700 ring-1 ring-rose-100';
    }
};

const calcOrderPrice = (order) => {
    if (typeof order?.price === 'number') return order.price;
    const productTotal = order?.products?.reduce((total, product) => {
        const price = Number(product.price || 0);
        const quantity = Number(product.quantity || 0);
        const discount = Number(product.discount || 0);
        return total + (price * quantity * (1 - discount / 100));
    }, 0) || 0;
    return productTotal + (productTotal > 0 && productTotal < 500000 ? 40000 : 0);
};

const StatCard = ({ title, value, icon, accent, helper }) => (
    <div className='admin-card-soft group relative overflow-hidden p-5 transition-all hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(15,23,42,0.09)]'>
        <div className={`absolute -right-8 -top-10 h-28 w-28 rounded-full ${accent.bg} opacity-50 blur-2xl`} />
        <div className='relative flex items-start justify-between gap-4'>
            <div>
                <p className='text-sm font-bold text-slate-500'>{title}</p>
                <h3 className='mt-2 text-2xl font-black tracking-tight text-slate-950'>{value}</h3>
                <p className='mt-2 text-xs font-semibold text-slate-400'>{helper}</p>
            </div>
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accent.icon} text-xl shadow-lg`}>
                {icon}
            </div>
        </div>
    </div>
);

const EmptyState = ({ text }) => (
    <div className='flex min-h-[180px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-sm font-semibold text-slate-400'>
        {text}
    </div>
);

const AdminDashboard = () => {
    const dispatch = useDispatch();
    const dashboard = useSelector(state => state.dashboard) || {};
    const {
        totalSale = 0,
        totalOrder = 0,
        totalProduct = 0,
        totalCustomer = 0,
        recentOrder = [],
        monthlyData = [],
        orderStatusStats = [],
        paymentMethodStats = [],
        topProducts = [],
        newCustomers = [],
        loading = false
    } = dashboard;

    useEffect(() => {
        dispatch(get_admin_dashboard_data());
    }, [dispatch]);

    const sortedRecentOrders = useMemo(() => {
        return [...(recentOrder || [])]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 6);
    }, [recentOrder]);

    const paidOrderCount = useMemo(() => {
        return (recentOrder || []).filter(order => ['paid', 'completed'].includes(order.payment_status)).length;
    }, [recentOrder]);

    const revenueFromRecentOrders = useMemo(() => {
        return (recentOrder || [])
            .filter(order => ['paid', 'completed'].includes(order.payment_status))
            .reduce((total, order) => total + calcOrderPrice(order), 0);
    }, [recentOrder]);

    const finalRevenue = Number(totalSale || 0) || revenueFromRecentOrders;

    const orderAreaChart = {
        series: [
            {
                name: 'Đơn hàng',
                data: monthlyData?.length ? monthlyData.map(item => item.totalOrders || 0) : Array(12).fill(0)
            },
            {
                name: 'Doanh thu',
                data: monthlyData?.length ? monthlyData.map(item => item.totalSales || 0) : Array(12).fill(0)
            }
        ],
        options: {
            chart: {
                background: 'transparent',
                toolbar: { show: false },
                zoom: { enabled: false },
                fontFamily: 'Inter, sans-serif'
            },
            colors: ['#4f46e5', '#10b981'],
            dataLabels: { enabled: false },
            stroke: { curve: 'smooth', width: 3 },
            fill: {
                type: 'gradient',
                gradient: {
                    shadeIntensity: 1,
                    opacityFrom: 0.32,
                    opacityTo: 0.04,
                    stops: [0, 90, 100]
                }
            },
            grid: {
                borderColor: '#e2e8f0',
                strokeDashArray: 4,
                padding: { left: 0, right: 10 }
            },
            xaxis: {
                categories: ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'],
                axisBorder: { show: false },
                axisTicks: { show: false },
                labels: { style: { colors: '#64748b', fontWeight: 700 } }
            },
            yaxis: {
                labels: {
                    style: { colors: '#64748b', fontWeight: 700 },
                    formatter: (value) => Number(value || 0).toLocaleString('vi-VN')
                }
            },
            legend: {
                position: 'top',
                horizontalAlign: 'right',
                labels: { colors: '#334155' },
                fontWeight: 700
            },
            tooltip: {
                theme: 'light',
                y: {
                    formatter: (value, { seriesIndex }) => seriesIndex === 1 ? formatCurrency(value) : formatNumber(value)
                }
            }
        }
    };

    const orderStatusChart = {
        options: {
            chart: { type: 'donut', background: 'transparent', fontFamily: 'Inter, sans-serif' },
            labels: ['Đã giao', 'Đang xử lý', 'Hoàn thành', 'Đang giao', 'Đã hủy', 'Chờ xử lý'],
            colors: ['#10b981', '#3b82f6', '#8b5cf6', '#06b6d4', '#ef4444', '#f59e0b'],
            stroke: { width: 0 },
            legend: { position: 'bottom', labels: { colors: '#334155' }, fontWeight: 700 },
            dataLabels: { enabled: true, formatter: (val) => `${val.toFixed(0)}%` },
            plotOptions: {
                pie: {
                    donut: {
                        size: '68%',
                        labels: {
                            show: true,
                            total: {
                                show: true,
                                label: 'Tổng',
                                formatter: (w) => w.globals.seriesTotals.reduce((a, b) => a + b, 0)
                            }
                        }
                    }
                }
            }
        },
        series: orderStatusStats?.length ? orderStatusStats : [0, 0, 0, 0, 0, 0]
    };

    const paymentChart = {
        options: {
            chart: { type: 'donut', background: 'transparent', fontFamily: 'Inter, sans-serif' },
            labels: ['Đã thanh toán', 'Chưa thanh toán', 'Chờ thanh toán'],
            colors: ['#10b981', '#ef4444', '#f59e0b'],
            stroke: { width: 0 },
            legend: { position: 'bottom', labels: { colors: '#334155' }, fontWeight: 700 },
            dataLabels: { enabled: true, formatter: (val) => `${val.toFixed(0)}%` },
            plotOptions: {
                pie: {
                    donut: {
                        size: '68%',
                        labels: {
                            show: true,
                            total: {
                                show: true,
                                label: 'Tổng',
                                formatter: (w) => w.globals.seriesTotals.reduce((a, b) => a + b, 0)
                            }
                        }
                    }
                }
            }
        },
        series: paymentMethodStats?.length ? paymentMethodStats : [0, 0, 0]
    };

    return (
        <div className='admin-page'>
            <section className='admin-card relative overflow-hidden p-6 md:p-8'>
                <div className='absolute right-0 top-0 h-40 w-40 rounded-full bg-indigo-100 blur-3xl' />
                <div className='relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between'>
                    <div>
                        <p className='mb-2 inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-indigo-700'>Tổng quan</p>
                        <h1 className='admin-title'>Bảng điều khiển quản trị</h1>
                        <p className='admin-subtitle mt-2 max-w-2xl'>Theo dõi nhanh doanh thu, sản phẩm, đơn hàng, khách hàng và tình trạng vận hành của website bán hàng thời trang.</p>
                    </div>

                    <div className='flex flex-wrap items-center gap-3'>
                        <button
                            onClick={() => dispatch(get_admin_dashboard_data())}
                            className='admin-btn-secondary'
                            disabled={loading}
                        >
                            <FiRefreshCw className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
                        </button>
                        <Link to='/admin/add-product' className='admin-btn-primary'>
                            Thêm sản phẩm <FiArrowRight />
                        </Link>
                    </div>
                </div>
            </section>

            <section className='grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4'>
                <StatCard
                    title='Tổng doanh thu'
                    value={formatCurrency(finalRevenue)}
                    helper='Đơn đã thanh toán'
                    icon={<FaMoneyBillWave />}
                    accent={{ bg: 'bg-emerald-300', icon: 'bg-emerald-50 text-emerald-600 shadow-emerald-100' }}
                />
                <StatCard
                    title='Sản phẩm'
                    value={formatNumber(totalProduct)}
                    helper='Đang quản lý trong kho'
                    icon={<FaBoxOpen />}
                    accent={{ bg: 'bg-indigo-300', icon: 'bg-indigo-50 text-indigo-600 shadow-indigo-100' }}
                />
                <StatCard
                    title='Khách hàng'
                    value={formatNumber(totalCustomer)}
                    helper='Tài khoản người mua'
                    icon={<FaUsers />}
                    accent={{ bg: 'bg-cyan-300', icon: 'bg-cyan-50 text-cyan-600 shadow-cyan-100' }}
                />
                <StatCard
                    title='Đơn hàng'
                    value={formatNumber(totalOrder)}
                    helper={`${formatNumber(paidOrderCount)} đơn đã thanh toán gần đây`}
                    icon={<FaCartShopping />}
                    accent={{ bg: 'bg-rose-300', icon: 'bg-rose-50 text-rose-600 shadow-rose-100' }}
                />
            </section>

            <section className='grid grid-cols-1 gap-6 xl:grid-cols-3'>
                <div className='admin-card p-5 xl:col-span-2'>
                    <div className='mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
                        <div>
                            <h2 className='text-lg font-black text-slate-950'>Hiệu quả kinh doanh theo tháng</h2>
                            <p className='text-sm text-slate-500'>So sánh đơn hàng và doanh thu trong năm hiện tại.</p>
                        </div>
                        <span className='inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700'>
                            <FaChartLine /> Real-time API
                        </span>
                    </div>
                    <Chart options={orderAreaChart.options} series={orderAreaChart.series} type='area' height={360} />
                </div>

                <div className='admin-card p-5'>
                    <div className='mb-5 flex items-center justify-between'>
                        <div>
                            <h2 className='text-lg font-black text-slate-950'>Đơn hàng gần đây</h2>
                            <p className='text-sm text-slate-500'>6 đơn mới nhất</p>
                        </div>
                        <Link to='/admin/orders' className='text-sm font-black text-indigo-600 hover:text-indigo-800'>Xem tất cả</Link>
                    </div>

                    <div className='space-y-3'>
                        {sortedRecentOrders.length ? sortedRecentOrders.map(order => (
                            <Link
                                key={order._id}
                                to={`/admin/order/details/${order._id}`}
                                className='flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3 transition hover:border-indigo-100 hover:bg-indigo-50/70'
                            >
                                <div className='flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm'>
                                    <FaReceipt />
                                </div>
                                <div className='min-w-0 flex-1'>
                                    <div className='flex items-center justify-between gap-3'>
                                        <p className='truncate text-sm font-black text-slate-950'>#{order._id?.slice(-8)?.toUpperCase()}</p>
                                        <p className='text-sm font-black text-slate-800'>{formatCurrency(calcOrderPrice(order))}</p>
                                    </div>
                                    <div className='mt-1 flex items-center justify-between gap-3'>
                                        <span className={`admin-badge ${paymentClass(order.payment_status)}`}>{paymentLabel(order.payment_status)}</span>
                                        <span className='text-xs font-semibold text-slate-400'>{moment(order.createdAt).format('DD/MM/YYYY')}</span>
                                    </div>
                                </div>
                            </Link>
                        )) : <EmptyState text='Chưa có đơn hàng để hiển thị' />}
                    </div>
                </div>
            </section>

            <section className='grid grid-cols-1 gap-6 xl:grid-cols-2'>
                <div className='admin-card p-5'>
                    <div className='mb-5 flex items-center gap-3'>
                        <div className='flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600'>
                            <FaChartPie />
                        </div>
                        <div>
                            <h2 className='text-lg font-black text-slate-950'>Trạng thái đơn hàng</h2>
                            <p className='text-sm text-slate-500'>Phân bố theo trạng thái giao hàng.</p>
                        </div>
                    </div>
                    <Chart options={orderStatusChart.options} series={orderStatusChart.series} type='donut' height={320} />
                </div>

                <div className='admin-card p-5'>
                    <div className='mb-5 flex items-center gap-3'>
                        <div className='flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600'>
                            <FaCreditCard />
                        </div>
                        <div>
                            <h2 className='text-lg font-black text-slate-950'>Trạng thái thanh toán</h2>
                            <p className='text-sm text-slate-500'>Theo dõi đơn đã thanh toán, chờ thanh toán và chưa thanh toán.</p>
                        </div>
                    </div>
                    <Chart options={paymentChart.options} series={paymentChart.series} type='donut' height={320} />
                </div>
            </section>

            <section className='grid grid-cols-1 gap-6 xl:grid-cols-2'>
                <div className='admin-card p-5'>
                    <div className='mb-5 flex items-center justify-between'>
                        <div className='flex items-center gap-3'>
                            <div className='flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600'>
                                <FaShoppingBag />
                            </div>
                            <div>
                                <h2 className='text-lg font-black text-slate-950'>Sản phẩm bán chạy</h2>
                                <p className='text-sm text-slate-500'>Dựa trên số lượng đã bán.</p>
                            </div>
                        </div>
                        <Link to='/admin/products' className='text-sm font-black text-indigo-600 hover:text-indigo-800'>Quản lý</Link>
                    </div>

                    <div className='space-y-3'>
                        {topProducts?.length ? topProducts.map((product, index) => (
                            <div key={product._id || index} className='flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-3'>
                                <div className='relative'>
                                    <img
                                        src={product.images?.[0] || '/images/logo.png'}
                                        alt={product.name}
                                        className='h-16 w-16 rounded-2xl object-cover shadow-sm'
                                    />
                                    <span className='absolute -left-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-slate-950 text-xs font-black text-white'>#{index + 1}</span>
                                </div>
                                <div className='min-w-0 flex-1'>
                                    <h3 className='truncate text-sm font-black text-slate-950'>{product.name}</h3>
                                    <div className='mt-2 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500'>
                                        <span className='rounded-full bg-white px-3 py-1'>Đã bán: {formatNumber(product.totalSold || product.sold || 0)}</span>
                                        <span className='rounded-full bg-emerald-50 px-3 py-1 text-emerald-700'>{formatCurrency(product.totalRevenue || 0)}</span>
                                    </div>
                                </div>
                            </div>
                        )) : <EmptyState text='Chưa có dữ liệu sản phẩm bán chạy' />}
                    </div>
                </div>

                <div className='admin-card p-5'>
                    <div className='mb-5 flex items-center gap-3'>
                        <div className='flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600'>
                            <FaCheckCircle />
                        </div>
                        <div>
                            <h2 className='text-lg font-black text-slate-950'>Khách hàng mới</h2>
                            <p className='text-sm text-slate-500'>Tài khoản đăng ký gần đây.</p>
                        </div>
                    </div>

                    <div className='space-y-3'>
                        {newCustomers?.length ? newCustomers.map((customer, index) => (
                            <div key={customer._id || index} className='flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-3'>
                                <img
                                    src={customer.image?.url || customer.image || '/images/admin.png'}
                                    alt={customer.name || 'Khách hàng'}
                                    className='h-12 w-12 rounded-2xl object-cover ring-2 ring-white'
                                />
                                <div className='min-w-0 flex-1'>
                                    <h3 className='truncate text-sm font-black text-slate-950'>{customer.name || 'Khách hàng mới'}</h3>
                                    <p className='truncate text-xs font-semibold text-slate-500'>{customer.email || 'Chưa có email'}</p>
                                </div>
                                <span className='text-xs font-bold text-slate-400'>{customer.createdAt ? moment(customer.createdAt).format('DD/MM/YYYY') : '--'}</span>
                            </div>
                        )) : <EmptyState text='Chưa có khách hàng mới' />}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AdminDashboard;
