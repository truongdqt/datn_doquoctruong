import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import ProductCard from './ProductCard';
import { add_to_card, add_to_wishlist, messageClear } from '../../store/reducers/cardReducer';

const ShopProducts = ({ styles = 'grid', products = [] }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { userInfo } = useSelector(state => state.auth);
    const { errorMessage, successMessage } = useSelector(state => state.card);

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

    if (!products.length) {
        return (
            <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-10 text-center">
                <h3 className="text-xl font-black text-slate-950">Không tìm thấy sản phẩm phù hợp</h3>
                <p className="mt-2 text-slate-500">Thử bỏ bớt bộ lọc hoặc tìm kiếm bằng từ khóa khác.</p>
            </div>
        );
    }

    return (
        <div className={`grid w-full gap-6 ${styles === 'grid' ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
            {products.map((product) => (
                <ProductCard
                    key={product._id}
                    product={product}
                    view={styles}
                    onAddCart={addCard}
                    onWishlist={addWishlist}
                />
            ))}
        </div>
    );
};

export default ShopProducts;
