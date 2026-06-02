import React, { useEffect, useState, useCallback } from 'react';
import { LuArrowDownSquare, LuArrowUpSquare } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import Pagination from '../Pagination';
import { useDispatch, useSelector } from 'react-redux';
import { get_admin_orders } from '../../store/Reducers/OrderReducer';
import { FaReceipt, FaSearch } from 'react-icons/fa';

const formatCurrency = (value = 0) => `${Number(value || 0).toLocaleString('vi-VN')} ₫`;

const productTotal = (order) => order.products?.reduce((total, product) => {
    const price = Number(product.price || 0);
    const quantity = Number(product.quantity || 0);
    const discount = Number(product.discount || 0);
    return total + price * quantity * (1 - discount / 100);
}, 0) || 0;

const orderTotal = (order) => {
    if (typeof order?.price === 'number') return order.price;
    const total = productTotal(order);
    return total + (total > 0 && total < 500000 ? 40000 : 0);
};

const paymentLabel = (status) => {
    if (status === 'paid' || status === 'completed') return 'Đã thanh toán';
    if (status === 'pending') return 'Chờ thanh toán';
    return 'Chưa thanh toán';
};

const paymentClass = (status) => {
    if (status === 'paid' || status === 'completed') return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100';
    if (status === 'pending') return 'bg-amber-50 text-amber-700 ring-1 ring-amber-100';
    return 'bg-rose-50 text-rose-700 ring-1 ring-rose-100';
};

const deliveryLabel = (status) => {
    switch (status) {
        case 'delivered': return 'Đã giao';
        case 'processing': return 'Đang xử lý';
        case 'warehouse': return 'Trong kho';
        case 'placed':
        case 'ordered': return 'Đã đặt';
        case 'cancelled': return 'Đã hủy';
        case 'shipped': return 'Đang giao';
        default: return 'Chờ xử lý';
    }
};

const deliveryClass = (status) => {
    switch (status) {
        case 'delivered': return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100';
        case 'processing': return 'bg-blue-50 text-blue-700 ring-1 ring-blue-100';
        case 'warehouse': return 'bg-violet-50 text-violet-700 ring-1 ring-violet-100';
        case 'placed':
        case 'ordered': return 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100';
        case 'cancelled': return 'bg-rose-50 text-rose-700 ring-1 ring-rose-100';
        case 'shipped': return 'bg-cyan-50 text-cyan-700 ring-1 ring-cyan-100';
        default: return 'bg-amber-50 text-amber-700 ring-1 ring-amber-100';
    }
};

const Orders = () => {
    const dispatch = useDispatch();
    const { myOrders, totalOrder, loader } = useSelector(state => state.order);

    const [currentPage, setCurrentPage] = useState(1);
    const [searchValue, setSearchValue] = useState('');
    const [parPage, setParPage] = useState(5);
    const [expandedOrder, setExpandedOrder] = useState(null);

    const fetchOrders = useCallback(() => {
        dispatch(get_admin_orders({
            parPage: parseInt(parPage),
            page: parseInt(currentPage),
            searchValue
        }));
    }, [dispatch, parPage, currentPage, searchValue]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const toggleOrderDetails = (orderId) => {
        setExpandedOrder(expandedOrder === orderId ? null : orderId);
    };

    return (
        <div className='admin-page'>
            <section className='admin-card p-6'>
                <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
                    <div>
                        <p className='mb-2 inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-indigo-700'>Orders</p>
                        <h1 className='admin-title'>Quản lý đơn hàng</h1>
                        <p className='admin-subtitle mt-2'>Theo dõi thanh toán, trạng thái giao hàng và chi tiết sản phẩm trong từng đơn.</p>
                    </div>
                    <div className='rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-600'>
                        Tổng: <span className='text-slate-950'>{Number(totalOrder || 0).toLocaleString('vi-VN')}</span> đơn hàng
                    </div>
                </div>
            </section>

            <section className='admin-card p-5'>
                <div className='mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
                    <label className='flex items-center gap-2 text-sm font-semibold text-slate-600'>
                        Hiển thị
                        <select
                            onChange={(e) => setParPage(parseInt(e.target.value))}
                            className='rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100'
                            defaultValue='5'
                        >
                            <option value='5'>5</option>
                            <option value='10'>10</option>
                            <option value='20'>20</option>
                        </select>
                        dòng
                    </label>

                    <div className='relative w-full md:max-w-sm'>
                        <FaSearch className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400' />
                        <input
                            onChange={(e) => setSearchValue(e.target.value)}
                            value={searchValue}
                            className='w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100'
                            type='text'
                            placeholder='Tìm mã đơn hàng...'
                        />
                    </div>
                </div>

                <div className='admin-table-wrap'>
                    <table className='admin-table'>
                        <thead>
                            <tr>
                                <th>Mã đơn hàng</th>
                                <th>Giá trị</th>
                                <th>Thanh toán</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                                <th className='text-right'>Chi tiết</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loader ? (
                                <tr>
                                    <td colSpan='6' className='py-10 text-center text-sm font-semibold text-slate-400'>Đang tải đơn hàng...</td>
                                </tr>
                            ) : myOrders?.length > 0 ? myOrders.map(order => (
                                <React.Fragment key={order._id}>
                                    <tr>
                                        <td>
                                            <div className='flex items-center gap-3'>
                                                <div className='flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600'>
                                                    <FaReceipt />
                                                </div>
                                                <div>
                                                    <p className='font-black text-slate-950'>#{order._id?.slice(-8)?.toUpperCase()}</p>
                                                    <p className='text-xs font-semibold text-slate-400'>{order.products?.length || 0} sản phẩm</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <p className='font-black text-slate-950'>{formatCurrency(orderTotal(order))}</p>
                                            <p className='mt-1 text-xs font-semibold text-slate-400'>
                                                {productTotal(order) > 0 && productTotal(order) < 500000 ? 'Đã gồm phí ship 40.000₫' : 'Miễn phí hoặc không phát sinh phí ship'}
                                            </p>
                                        </td>
                                        <td><span className={`admin-badge ${paymentClass(order.payment_status)}`}>{paymentLabel(order.payment_status)}</span></td>
                                        <td><span className={`admin-badge ${deliveryClass(order.delivery_status)}`}>{deliveryLabel(order.delivery_status)}</span></td>
                                        <td>
                                            <Link to={`/admin/order/details/${order._id}`} className='font-black text-indigo-600 transition hover:text-indigo-800'>Xem chi tiết</Link>
                                        </td>
                                        <td className='text-right'>
                                            <button onClick={() => toggleOrderDetails(order._id)} className='inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-indigo-600 hover:text-white'>
                                                {expandedOrder === order._id ? <LuArrowUpSquare size={20} /> : <LuArrowDownSquare size={20} />}
                                            </button>
                                        </td>
                                    </tr>
                                    {expandedOrder === order._id && (
                                        <tr>
                                            <td colSpan='6' className='bg-slate-50/70'>
                                                <div className='space-y-3 rounded-2xl border border-slate-100 bg-white p-4'>
                                                    <h4 className='font-black text-slate-950'>Sản phẩm trong đơn</h4>
                                                    {order.products?.length ? order.products.map((product, index) => (
                                                        <div key={index} className='flex flex-col gap-2 rounded-2xl bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between'>
                                                            <span className='text-sm font-bold text-slate-700'>{product.productId?.name || product.name || 'Sản phẩm'}</span>
                                                            <span className='text-sm font-black text-slate-950'>SL: {product.quantity || 0}</span>
                                                        </div>
                                                    )) : <p className='text-sm font-semibold text-slate-400'>Không có dữ liệu sản phẩm</p>}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            )) : (
                                <tr>
                                    <td colSpan='6' className='py-10 text-center text-sm font-semibold text-slate-400'>Không tìm thấy đơn hàng</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {totalOrder > parPage && (
                    <div className='mt-6 flex justify-center border-t border-slate-100 pt-5'>
                        <Pagination
                            pageNumber={currentPage}
                            setPageNumber={setCurrentPage}
                            totalItem={totalOrder}
                            parPage={parPage}
                            showItem={4}
                        />
                    </div>
                )}
            </section>
        </div>
    );
};

export default Orders;
