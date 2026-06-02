import React from 'react';
import Carousel from 'react-multi-carousel';
import { Link } from 'react-router-dom';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import 'react-multi-carousel/lib/styles.css';

const formatPrice = (price = 0) => new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0
}).format(price);

const calculateDiscountedPrice = (price = 0, discount = 0) => {
    if (!discount || discount === 0) return price;
    return price - Math.floor((price * discount) / 100);
};

const Products = ({ title, products = [] }) => {
    const responsive = {
        desktop: { breakpoint: { max: 4000, min: 1024 }, items: 1 },
        tablet: { breakpoint: { max: 1024, min: 464 }, items: 1 },
        mobile: { breakpoint: { max: 464, min: 0 }, items: 1 }
    };

    const ButtonGroup = ({ next, previous }) => (
        <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-black uppercase tracking-wide text-slate-950">{title}</h3>
            <div className="flex items-center gap-2">
                <button type="button" onClick={previous} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-slate-950 hover:bg-slate-950 hover:text-white">
                    <IoIosArrowBack />
                </button>
                <button type="button" onClick={next} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-slate-950 hover:bg-slate-950 hover:text-white">
                    <IoIosArrowForward />
                </button>
            </div>
        </div>
    );

    if (!products.length) {
        return null;
    }

    return (
        <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
            <Carousel
                autoPlay={false}
                infinite={false}
                arrows={false}
                responsive={responsive}
                transitionDuration={500}
                renderButtonGroupOutside
                customButtonGroup={<ButtonGroup />}
            >
                {products.map((group, i) => (
                    <div key={i} className="flex flex-col gap-3">
                        {group.map((product) => {
                            const discountedPrice = calculateDiscountedPrice(product.price, product.discount);
                            return (
                                <Link
                                    key={product._id}
                                    className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-3 transition hover:border-slate-300 hover:shadow-md"
                                    to={`/product/details/${product.slug}`}
                                >
                                    <div className="h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                                        <img
                                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            src={product.images?.[0] || '/images/fashion/product-tee.svg'}
                                            alt={product.name}
                                            onError={(e) => { e.currentTarget.src = '/images/fashion/product-tee.svg'; }}
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h4 className="line-clamp-2 text-sm font-black leading-5 text-slate-950 transition group-hover:text-red-600">{product.name}</h4>
                                        <div className="mt-2 flex flex-wrap items-baseline gap-2">
                                            <span className="font-black text-red-600">{formatPrice(discountedPrice)}</span>
                                            {product.discount > 0 && <span className="text-xs font-semibold text-slate-400 line-through">{formatPrice(product.price)}</span>}
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </Carousel>
        </div>
    );
};

export default Products;
