import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import ProductCard from './ProductCard';
import { add_to_card, add_to_wishlist, messageClear } from '../../store/reducers/cardReducer';

const FeatureProducts = ({ products = [] }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { userInfo } = useSelector(state => state.auth);
    const { errorMessage, successMessage } = useSelector(state => state.card);

    const addCard = (id) => {
        if (!userInfo) return navigate('/login');
        dispatch(add_to_card({ userId: userInfo.id, quantity: 1, productId: id }));
    };

    const addWishlist = (product) => {
        if (!userInfo) return navigate('/login');
        dispatch(add_to_wishlist({
            userId: userInfo.id,
            productId: product._id,
            name: product.name,
            price: product.price,
            image: product.images?.[0],
            discount: product.discount,
            rating: product.rating,
            slug: product.slug
        }));
    };

    useEffect(() => {
        if (successMessage) {
            toast.success(successMessage);
            dispatch(messageClear());
        }
        if (errorMessage) {
            toast.error(errorMessage);
            dispatch(messageClear());
        }
    }, [successMessage, errorMessage, dispatch]);

    if (!products.length) {
        return (
            <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-10 text-center">
                <h3 className="text-xl font-black text-slate-950">Chưa có sản phẩm hiển thị</h3>
                <p className="mt-2 text-slate-500">Chạy `npm run seed:data` ở backend để tạo dữ liệu thời trang demo.</p>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {products.slice(0, 8).map((product) => (
                    <ProductCard
                        key={product._id}
                        product={product}
                        onAddCart={addCard}
                        onWishlist={addWishlist}
                    />
                ))}
            </div>
            <div className="mt-10 flex justify-center">
                <Link to="/products" className="rounded-full bg-slate-950 px-8 py-3 text-sm font-black uppercase tracking-wide text-white transition hover:bg-red-600">
                    Xem thêm sản phẩm
                </Link>
            </div>
        </div>
    );
};

export default FeatureProducts;
