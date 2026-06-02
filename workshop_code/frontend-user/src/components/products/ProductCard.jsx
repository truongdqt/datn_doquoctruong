import React from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaEye } from 'react-icons/fa';
import { RiShoppingBag3Line } from 'react-icons/ri';
import Rating from '../Rating';

const formatPrice = (price = 0) => new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0
}).format(price);

const getDiscountedPrice = (price = 0, discount = 0) => {
    if (!discount || discount <= 0) return price;
    return price - Math.floor((price * discount) / 100);
};

const ProductCard = ({ product, view = 'grid', onAddCart, onWishlist }) => {
    if (!product) return null;

    const image = product.images?.[0] || '/images/fashion/product-tee.svg';
    const discountedPrice = getDiscountedPrice(product.price, product.discount);
    const isList = view === 'list';

    const handleWishlist = (e) => {
        e.preventDefault();
        onWishlist?.(product);
    };

    const handleAddCart = (e) => {
        e.preventDefault();
        onAddCart?.(product._id);
    };

    return (
        <article className={`group overflow-hidden rounded-[1.4rem] border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${isList ? 'flex flex-col md:flex-row' : ''}`}>
            <Link to={`/product/details/${product.slug}`} className={`relative block overflow-hidden bg-slate-100 ${isList ? 'md:w-72' : 'aspect-[4/5]'}`}>
                <img
                    src={image}
                    alt={product.name}
                    className={`h-full w-full object-cover transition duration-700 group-hover:scale-105 ${isList ? 'aspect-[4/5] md:aspect-auto' : ''}`}
                    loading="lazy"
                    onError={(e) => { e.currentTarget.src = '/images/fashion/product-tee.svg'; }}
                />
                <div className="absolute left-4 top-4 flex flex-col gap-2">
                    {product.discount > 0 && (
                        <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-black text-white shadow-lg">-{product.discount}%</span>
                    )}
                    {(product.sold || 0) >= 120 && (
                        <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-black uppercase tracking-wide text-white">Bán chạy</span>
                    )}
                </div>
                <div className="absolute right-4 top-4 flex translate-x-3 flex-col gap-2 opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                    <button type="button" onClick={handleWishlist} className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-950 shadow-md transition hover:bg-red-600 hover:text-white" aria-label="Thêm yêu thích">
                        <FaHeart />
                    </button>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-950 shadow-md">
                        <FaEye />
                    </span>
                </div>
            </Link>

            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="mb-2 flex items-center justify-between gap-3 text-xs font-bold uppercase tracking-wide text-slate-400">
                    <span>{product.category || 'Fashion'}</span>
                    <span>Đã bán {product.sold || 0}</span>
                </div>
                <Link to={`/product/details/${product.slug}`}>
                    <h3 className="line-clamp-2 min-h-[48px] text-base font-black leading-6 text-slate-950 transition hover:text-red-600">
                        {product.name}
                    </h3>
                </Link>
                <div className="mt-3 flex items-center gap-2">
                    <Rating ratings={product.rating} size="small" className="space-x-0.5" />
                    <span className="text-xs font-semibold text-slate-500">{product.rating || 0}</span>
                </div>

                {product.color?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                        {product.color.slice(0, 3).map((color) => (
                            <span key={color} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{color}</span>
                        ))}
                    </div>
                )}

                <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                    <div>
                        <div className="text-xl font-black text-red-600">{formatPrice(discountedPrice)}</div>
                        {product.discount > 0 && <div className="text-sm font-semibold text-slate-400 line-through">{formatPrice(product.price)}</div>}
                    </div>
                    <button
                        type="button"
                        onClick={handleAddCart}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-950 text-xl text-white shadow-lg shadow-slate-950/10 transition hover:bg-red-600"
                        aria-label="Thêm vào giỏ"
                    >
                        <RiShoppingBag3Line />
                    </button>
                </div>
            </div>
        </article>
    );
};

export default ProductCard;
