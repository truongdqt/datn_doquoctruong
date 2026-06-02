import React, { useMemo } from 'react';
import Carousel from 'react-multi-carousel';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import 'react-multi-carousel/lib/styles.css';

const responsive = {
    xl: { breakpoint: { max: 4000, min: 1280 }, items: 6 },
    lg: { breakpoint: { max: 1280, min: 1024 }, items: 5 },
    md: { breakpoint: { max: 1024, min: 768 }, items: 4 },
    sm: { breakpoint: { max: 768, min: 520 }, items: 3 },
    xs: { breakpoint: { max: 520, min: 0 }, items: 2 }
};

const fallbackCategories = [
    { name: 'Nam', image: '/images/fashion/category-men.svg' },
    { name: 'Nữ', image: '/images/fashion/category-women.svg' },
    { name: 'Trẻ em', image: '/images/fashion/category-kids.svg' },
    { name: 'Áo thun', image: '/images/fashion/category-tee.svg' },
    { name: 'Sơ mi', image: '/images/fashion/category-shirt.svg' },
    { name: 'Quần jeans', image: '/images/fashion/category-jeans.svg' },
    { name: 'Váy đầm', image: '/images/fashion/category-dress.svg' },
    { name: 'Phụ kiện', image: '/images/fashion/category-accessories.svg' }
];

const Categorys = () => {
    const { categorys = [] } = useSelector(state => state.home);
    const displayCategories = useMemo(() => categorys.length > 0 ? categorys : fallbackCategories, [categorys]);

    return (
        <section className="w-full bg-white py-14 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-sm font-black uppercase tracking-[0.24em] text-red-600">Shop by category</p>
                        <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-slate-950 sm:text-4xl">Danh mục nổi bật</h2>
                    </div>
                    <Link to="/products" className="text-sm font-black uppercase tracking-wide text-slate-950 underline decoration-slate-300 underline-offset-8 transition hover:text-red-600">
                        Xem tất cả
                    </Link>
                </div>

                <Carousel
                    responsive={responsive}
                    infinite={displayCategories.length > 6}
                    autoPlay={displayCategories.length > 6}
                    autoPlaySpeed={3200}
                    arrows={false}
                    itemClass="px-2"
                    pauseOnHover
                    swipeable
                >
                    {displayCategories.map((category) => (
                        <Link
                            key={category._id || category.name}
                            to={`/products?category=${encodeURIComponent(category.name)}`}
                            className="group block overflow-hidden rounded-[1.6rem] bg-slate-100"
                        >
                            <div className="relative aspect-square overflow-hidden">
                                <img
                                    src={category.image || '/images/fashion/category-tee.svg'}
                                    alt={category.name}
                                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                                    loading="lazy"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-5">
                                    <h3 className="text-xl font-black uppercase tracking-wide text-white">{category.name}</h3>
                                    <span className="mt-2 inline-flex rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-wide text-slate-950 transition group-hover:bg-red-600 group-hover:text-white">
                                        Khám phá
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </Carousel>
            </div>
        </section>
    );
};

export default Categorys;
