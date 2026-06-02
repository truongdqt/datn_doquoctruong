import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { get_payment_status } from '../store/reducers/orderReducer';
import { formatPrice } from '../utils/format';
import { toast } from 'react-hot-toast';
import { FiCheckCircle, FiClock, FiCopy, FiExternalLink, FiRefreshCw } from 'react-icons/fi';

const PaymentQR = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { orderId } = useParams();
    const redirectedRef = useRef(false);

    const stateData = location.state || {};
    const [payment, setPayment] = useState(stateData.payment || null);
    const [paymentStatus, setPaymentStatus] = useState(stateData.paymentStatus || stateData.payment?.status || 'pending');
    const [orderDetails, setOrderDetails] = useState(stateData.orderDetails || null);
    const [checking, setChecking] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(0);

    const qrImage = useMemo(() => {
        if (!payment?.qrCode) return '';
        return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(payment.qrCode)}`;
    }, [payment?.qrCode]);

    const totalPrice = orderDetails?.totalPrice || payment?.amount || 0;

    const updateFromServer = async ({ silent = false } = {}) => {
        if (!orderId) return;
        try {
            setChecking(true);
            const result = await dispatch(get_payment_status(orderId)).unwrap();
            if (result.payment) setPayment(result.payment);
            if (result.paymentStatus || result.payment?.status) {
                setPaymentStatus(result.paymentStatus === 'paid' ? 'paid' : (result.payment?.status || result.paymentStatus));
            }
            if (result.order) {
                setOrderDetails(prev => prev || {
                    orderId,
                    totalPrice: result.order.price,
                    shippingInfo: result.order.shippingAddress,
                    orderItems: result.order.products || []
                });
            }

            if ((result.paymentStatus === 'paid' || result.payment?.status === 'paid') && !redirectedRef.current) {
                redirectedRef.current = true;
                toast.success('Thanh toán thành công. Đơn hàng đã được xác nhận.');
                navigate('/order-confirmation', {
                    state: {
                        orderId,
                        paymentMethod: 'payos',
                        paymentStatus: 'paid',
                        orderDetails: stateData.orderDetails || orderDetails
                    }
                });
            } else if (!silent) {
                toast.success('Đã cập nhật trạng thái thanh toán');
            }
        } catch (error) {
            if (!silent) toast.error(error?.message || 'Không thể kiểm tra trạng thái thanh toán');
        } finally {
            setChecking(false);
        }
    };

    useEffect(() => {
        if (!orderId) {
            toast.error('Không tìm thấy mã đơn hàng');
            navigate('/');
            return;
        }

        if (!payment) updateFromServer({ silent: true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderId]);

    useEffect(() => {
        if (!payment?.expiredAt) {
            setSecondsLeft(0);
            return;
        }

        const updateCountdown = () => {
            const remain = Math.max(0, Number(payment.expiredAt) - Math.floor(Date.now() / 1000));
            setSecondsLeft(remain);
        };
        updateCountdown();
        const timer = setInterval(updateCountdown, 1000);
        return () => clearInterval(timer);
    }, [payment?.expiredAt]);

    useEffect(() => {
        if (!orderId || paymentStatus === 'paid' || paymentStatus === 'failed' || paymentStatus === 'expired' || paymentStatus === 'cancelled') return;
        const timer = setInterval(() => updateFromServer({ silent: true }), 5000);
        return () => clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderId, paymentStatus]);

    const copyTransferContent = async () => {
        try {
            await navigator.clipboard.writeText(payment?.description || String(payment?.orderCode || orderId));
            toast.success('Đã sao chép nội dung chuyển khoản');
        } catch (_) {
            toast.error('Không sao chép được nội dung chuyển khoản');
        }
    };

    const statusLabel = {
        pending: 'Đang chờ thanh toán',
        paid: 'Đã thanh toán',
        failed: 'Thanh toán thất bại',
        expired: 'Mã QR đã hết hạn',
        cancelled: 'Giao dịch đã hủy'
    }[paymentStatus] || 'Đang chờ thanh toán';

    const countdownText = secondsLeft > 0
        ? `${Math.floor(secondsLeft / 60).toString().padStart(2, '0')}:${(secondsLeft % 60).toString().padStart(2, '0')}`
        : 'Đã hết hạn hoặc không có thời hạn';

    return (
        <div className='min-h-screen flex flex-col bg-gray-50'>
            <Header />

            <section className='bg-gradient-to-r from-red-500 to-red-600 py-14 text-white'>
                <div className='container mx-auto px-4 text-center'>
                    <h1 className='text-3xl font-bold'>Thanh toán QR ngân hàng</h1>
                    <p className='mt-3 text-red-50'>Quét mã QR để hoàn tất đơn hàng #{orderId}</p>
                </div>
            </section>

            <main className='container mx-auto px-4 py-10 flex-grow'>
                <div className='mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]'>
                    <div className='rounded-2xl bg-white p-6 shadow-sm'>
                        <div className='mb-5 flex items-center justify-between gap-3'>
                            <div>
                                <h2 className='text-xl font-bold text-gray-900'>Mã QR thanh toán</h2>
                                <p className='mt-1 text-sm text-gray-500'>Trạng thái sẽ tự cập nhật sau khi ngân hàng xác nhận giao dịch.</p>
                            </div>
                            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {statusLabel}
                            </span>
                        </div>

                        <div className='flex flex-col items-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-6'>
                            {qrImage ? (
                                <img src={qrImage} alt='Mã QR thanh toán' className='h-[280px] w-[280px] rounded-xl bg-white p-3 shadow-sm' />
                            ) : (
                                <div className='flex h-[280px] w-[280px] items-center justify-center rounded-xl bg-white text-center text-gray-500 shadow-sm'>
                                    Chưa có dữ liệu QR. Vui lòng kiểm tra lại cấu hình PayOS.
                                </div>
                            )}

                            <div className='mt-5 flex flex-wrap items-center justify-center gap-3'>
                                <button
                                    onClick={() => updateFromServer({ silent: false })}
                                    disabled={checking}
                                    className='inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60'
                                >
                                    <FiRefreshCw className={checking ? 'animate-spin' : ''} /> Kiểm tra trạng thái
                                </button>

                                {payment?.checkoutUrl && (
                                    <a
                                        href={payment.checkoutUrl}
                                        target='_blank'
                                        rel='noreferrer'
                                        className='inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50'
                                    >
                                        Mở trang thanh toán <FiExternalLink />
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className='rounded-2xl bg-white p-6 shadow-sm'>
                        <h2 className='text-xl font-bold text-gray-900'>Thông tin giao dịch</h2>
                        <div className='mt-5 space-y-4 text-sm'>
                            <div className='flex justify-between border-b border-gray-100 pb-3'>
                                <span className='text-gray-500'>Mã đơn hàng</span>
                                <span className='font-semibold text-gray-900'>#{orderId}</span>
                            </div>
                            <div className='flex justify-between border-b border-gray-100 pb-3'>
                                <span className='text-gray-500'>Mã giao dịch</span>
                                <span className='font-semibold text-gray-900'>{payment?.orderCode || 'Đang tạo'}</span>
                            </div>
                            <div className='flex justify-between border-b border-gray-100 pb-3'>
                                <span className='text-gray-500'>Số tiền</span>
                                <span className='font-bold text-red-600'>{formatPrice(totalPrice)}</span>
                            </div>
                            <div className='flex justify-between border-b border-gray-100 pb-3'>
                                <span className='text-gray-500'>Nội dung chuyển khoản</span>
                                <button onClick={copyTransferContent} className='inline-flex items-center gap-2 font-semibold text-gray-900 hover:text-red-600'>
                                    {payment?.description || payment?.orderCode || orderId} <FiCopy />
                                </button>
                            </div>
                            <div className='flex justify-between border-b border-gray-100 pb-3'>
                                <span className='inline-flex items-center gap-2 text-gray-500'><FiClock /> Thời gian còn lại</span>
                                <span className='font-semibold text-gray-900'>{countdownText}</span>
                            </div>
                            <div className='rounded-xl bg-blue-50 p-4 text-blue-800'>
                                Sau khi thanh toán thành công, website sẽ tự chuyển sang trang xác nhận đơn hàng. Nếu đã chuyển khoản nhưng trạng thái chưa đổi, bấm “Kiểm tra trạng thái”.
                            </div>
                            {paymentStatus === 'paid' && (
                                <div className='rounded-xl bg-green-50 p-4 text-green-700 flex items-center gap-2'>
                                    <FiCheckCircle /> Đã nhận thanh toán thành công.
                                </div>
                            )}
                        </div>

                        <Link to='/dashboard/my-orders' className='mt-6 block text-center text-sm font-semibold text-red-600 hover:text-red-700'>
                            Xem đơn hàng của tôi
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default PaymentQR;
