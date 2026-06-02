import React, { lazy, Suspense, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FaTruck, FaUndoAlt, FaShieldAlt, FaHeadset } from 'react-icons/fa';
import { get_products } from '../store/reducers/homeReducer';
import Header from '../components/Header';
import Banner from '../components/Banner';
import Categorys from '../components/Categorys';
import FeatureProducts from '../components/products/FeatureProducts';
import Products from '../components/products/Products';
import Footer from '../components/Footer';
import ScrollToTop from '../components/ScrollToTop';
import LoadingSkeleton from '../components/HomeSkeleton';

const LazyNewsletter = lazy(() => import('../components/Newsletter'));

const SectionHeading = ({ eyebrow, title, description, action }) => (
    <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-red-600">{eyebrow}</p>
            <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-slate-950 sm:text-4xl">{title}</h2>
            {description && <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">{description}</p>}
        </div>
        {action}
    </div>
);

const Home = () => {
    const dispatch = useDispatch();
    const { products = [], latest_product = [], topRated_product = [], discount_product = [], loading } = useSelector(state => state.home);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            await dispatch(get_products());
            setIsLoaded(true);
        };
        fetchData();
    }, [dispatch]);

    const serviceItems = [
        { icon: FaTruck, title: 'Giao nhanh toàn quốc', desc: 'Theo dõi đơn hàng rõ ràng từ lúc đặt đến khi nhận.' },
        { icon: FaUndoAlt, title: 'Đổi trả 7 ngày', desc: 'Hỗ trợ đổi size, đổi mẫu khi sản phẩm còn nguyên tem.' },
        { icon: FaShieldAlt, title: 'Chất liệu an toàn', desc: 'Ưu tiên cotton, denim và vải mặc hằng ngày dễ chăm sóc.' },
        { icon: FaHeadset, title: 'Tư vấn phối đồ', desc: 'Hỗ trợ chọn size và phối outfit phù hợp nhu cầu.' }
    ];

    return (
        <div className="flex min-h-screen flex-col bg-white text-slate-950">
            <Header />

            <main className="flex-grow">
                <Banner />

                <section className="border-b border-slate-100 bg-white py-6">
                    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
                        {serviceItems.map(({ icon: Icon, title, desc }) => (
                            <div key={title} className="rounded-3xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg">
                                <Icon className="text-2xl text-red-600" />
                                <h3 className="mt-3 text-sm font-black uppercase tracking-wide text-slate-950">{title}</h3>
                                <p className="mt-2 hidden text-sm leading-6 text-slate-500 sm:block">{desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <Categorys />

                <section className="bg-slate-50 py-14 lg:py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <SectionHeading
                            eyebrow="Best sellers"
                            title="Sản phẩm nổi bật"
                            description="Giao diện sản phẩm được làm lại theo phong cách thời trang hiện đại: ảnh lớn, giá rõ, nhãn sale và thao tác nhanh."
                            action={<Link to="/products" className="text-sm font-black uppercase tracking-wide text-slate-950 underline decoration-slate-300 underline-offset-8 transition hover:text-red-600">Xem tất cả</Link>}
                        />
                        {loading ? <LoadingSkeleton /> : <FeatureProducts products={products} />}
                    </div>
                </section>

                <section className="bg-white py-14 lg:py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="grid gap-6 lg:grid-cols-3">
                            <Link to="/products?category=Nam" className="group relative min-h-[360px] overflow-hidden rounded-[2rem] bg-slate-100">
                                <img src="/images/fashion/product-polo.svg" alt="Thời trang nam" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 to-transparent" />
                                <div className="absolute bottom-0 p-8 text-white">
                                    <p className="text-sm font-black uppercase tracking-[0.24em] text-white/60">Men collection</p>
                                    <h3 className="mt-2 text-3xl font-black uppercase">Nam</h3>
                                    <span className="mt-5 inline-flex rounded-full bg-white px-5 py-3 text-sm font-black uppercase text-slate-950">Mua ngay</span>
                                </div>
                            </Link>
                            <Link to="/products?category=Nữ" className="group relative min-h-[360px] overflow-hidden rounded-[2rem] bg-slate-100">
                                <img src="/images/fashion/product-dress.svg" alt="Thời trang nữ" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 to-transparent" />
                                <div className="absolute bottom-0 p-8 text-white">
                                    <p className="text-sm font-black uppercase tracking-[0.24em] text-white/60">Women collection</p>
                                    <h3 className="mt-2 text-3xl font-black uppercase">Nữ</h3>
                                    <span className="mt-5 inline-flex rounded-full bg-white px-5 py-3 text-sm font-black uppercase text-slate-950">Khám phá</span>
                                </div>
                            </Link>
                            <Link to="/products?category=Trẻ em" className="group relative min-h-[360px] overflow-hidden rounded-[2rem] bg-slate-100">
                                <img src="/images/fashion/product-kids.svg" alt="Thời trang trẻ em" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 to-transparent" />
                                <div className="absolute bottom-0 p-8 text-white">
                                    <p className="text-sm font-black uppercase tracking-[0.24em] text-white/60">Kids collection</p>
                                    <h3 className="mt-2 text-3xl font-black uppercase">Trẻ em</h3>
                                    <span className="mt-5 inline-flex rounded-full bg-white px-5 py-3 text-sm font-black uppercase text-slate-950">Xem thêm</span>
                                </div>
                            </Link>
                        </div>
                    </div>
                </section>

                <section className="bg-slate-50 py-14 lg:py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <SectionHeading
                            eyebrow="Product edit"
                            title="Gợi ý mua sắm"
                            description="Nhóm sản phẩm mới, bán chạy và khuyến mãi được trình bày thành các block gọn để trang chủ giống storefront thời trang chuyên nghiệp hơn."
                        />
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                            <Products title="Sản phẩm mới" products={latest_product} />
                            <Products title="Bán chạy nhất" products={topRated_product} />
                            <Products title="Khuyến mãi hot" products={discount_product} />
                        </div>
                    </div>
                </section>

                {isLoaded && (
                    <Suspense fallback={<div className="h-[220px] bg-slate-950" />}>
                        <LazyNewsletter />
                    </Suspense>
                )}
            </main>

            <Footer />
            <ScrollToTop />
        </div>
    );
};

export default Home;
