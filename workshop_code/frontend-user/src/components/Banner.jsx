import React, { useEffect } from 'react';
import Carousel from 'react-multi-carousel';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { get_banners } from '../store/reducers/homeReducer';
import 'react-multi-carousel/lib/styles.css';

const fallbackBanners = [
    {
        href: '/products',
        title: 'Summer Sale',
        subtitle: 'Giảm đến 50% cho áo thun, polo và đồ mặc nhà',
        banner: '/images/fashion/banner-summer.svg'
    },
    {
        href: '/products?sort=new',
        title: 'New Arrivals',
        subtitle: 'Bộ sưu tập mới cho nam, nữ và trẻ em',
        banner: '/images/fashion/banner-new.svg'
    },
    {
        href: '/products?category=Trẻ em',
        title: 'Family Look',
        subtitle: 'Phối đồ đồng điệu cho cả gia đình',
        banner: '/images/fashion/banner-family.svg'
    }
];

const resolveBannerLink = (banner) => {
    if (banner.href) return banner.href;
    if (!banner.link) return '/products';
    return banner.link.startsWith('/') ? banner.link : `/product/details/${banner.link}`;
};

const CustomDot = ({ onClick, active }) => (
    <button
        type="button"
        onClick={onClick}
        className={`mx-1 h-2 rounded-full transition-all ${active ? 'w-9 bg-slate-950' : 'w-2 bg-slate-300 hover:bg-slate-500'}`}
        aria-label="Chọn banner"
    />
);

const Banner = () => {
    const dispatch = useDispatch();
    const { banners = [] } = useSelector(state => state.home);
    const displayBanners = banners.length > 0 ? banners : fallbackBanners;

    useEffect(() => {
        dispatch(get_banners());
    }, [dispatch]);

    const responsive = {
        desktop: { breakpoint: { max: 4000, min: 1024 }, items: 1 },
        tablet: { breakpoint: { max: 1024, min: 640 }, items: 1 },
        mobile: { breakpoint: { max: 640, min: 0 }, items: 1 }
    };

    return (
        <section className="bg-white">
            <div className="mx-auto max-w-[1600px] px-0 sm:px-4 lg:px-6">
                <Carousel
                    autoPlay
                    autoPlaySpeed={5200}
                    infinite
                    arrows={false}
                    showDots={displayBanners.length > 1}
                    responsive={responsive}
                    swipeable
                    draggable
                    transitionDuration={650}
                    customTransition="transform 650ms cubic-bezier(0.22, 1, 0.36, 1)"
                    dotListClass="!bottom-5"
                    customDot={<CustomDot />}
                    itemClass="sm:px-2"
                >
                    {displayBanners.map((banner, index) => (
                        <Link
                            key={banner._id || index}
                            to={resolveBannerLink(banner)}
                            className="group block overflow-hidden bg-slate-100 sm:rounded-[2rem]"
                        >
                            <div className="relative min-h-[380px] sm:min-h-[460px] lg:min-h-[560px]">
                                {banner.banner ? (
                                    <img
                                        src={banner.banner}
                                        alt={banner.title || `Banner ${index + 1}`}
                                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]"
                                        loading={index === 0 ? 'eager' : 'lazy'}
                                    />
                                ) : (
                                    <div className="absolute inset-0 bg-gradient-to-br from-amber-100 via-rose-100 to-slate-100" />
                                )}

                                <div className="absolute inset-0 bg-gradient-to-r from-white/92 via-white/62 to-transparent" />
                                <div className="relative z-10 flex h-full min-h-[380px] max-w-7xl flex-col justify-center px-6 py-14 sm:min-h-[460px] sm:px-12 lg:min-h-[560px] lg:px-20">
                                    <p className="mb-4 w-fit rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.24em] text-white">
                                        Fashion For All
                                    </p>
                                    <h1 className="max-w-2xl text-4xl font-black uppercase leading-[0.95] tracking-tight text-slate-950 sm:text-5xl lg:text-7xl">
                                        {banner.title || 'Bộ sưu tập mới'}
                                    </h1>
                                    <p className="mt-5 max-w-xl text-base font-medium leading-7 text-slate-700 sm:text-lg">
                                        {banner.subtitle || 'Trang phục thanh lịch, dễ phối và phù hợp cho mọi ngày.'}
                                    </p>
                                    <div className="mt-8 flex flex-wrap items-center gap-3">
                                        <span className="rounded-full bg-red-600 px-7 py-3 text-sm font-black uppercase tracking-wide text-white shadow-lg shadow-red-600/20 transition group-hover:bg-slate-950">
                                            Mua ngay
                                        </span>
                                        <span className="rounded-full border border-slate-300 bg-white/70 px-7 py-3 text-sm font-black uppercase tracking-wide text-slate-950 backdrop-blur transition group-hover:border-slate-950">
                                            Xem bộ sưu tập
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </Carousel>
            </div>
        </section>
    );
};

export default Banner;
