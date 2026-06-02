import React, { useEffect, useState } from 'react';
import Search from '../components/Search';
import { Link, useNavigate } from 'react-router-dom';
import Pagination from '../Pagination';
import { FaEdit, FaEye, FaTrash } from 'react-icons/fa';
import { FiPlusCircle } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { get_products, delete_product, get_product, messageClear } from '../../store/Reducers/productReducer';
import { LuImageMinus } from 'react-icons/lu';
import { PropagateLoader } from 'react-spinners';
import toast from 'react-hot-toast';

const formatCurrency = (value = 0) => `${Number(value || 0).toLocaleString('vi-VN')} ₫`;

const stockClass = (stock = 0) => {
    if (stock > 10) return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100';
    if (stock > 0) return 'bg-amber-50 text-amber-700 ring-1 ring-amber-100';
    return 'bg-rose-50 text-rose-700 ring-1 ring-rose-100';
};

const Products = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { products, totalProduct, loading, successMessage, errorMessage, loader } = useSelector(state => state.product);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchValue, setSearchValue] = useState('');
    const [parPage, setParPage] = useState(10);

    useEffect(() => {
        dispatch(get_products({
            parPage: parseInt(parPage),
            page: parseInt(currentPage),
            searchValue
        }));
    }, [searchValue, currentPage, parPage, dispatch]);

    useEffect(() => {
        if (successMessage) {
            toast.success(successMessage);
            dispatch(get_products({
                parPage: parseInt(parPage),
                page: parseInt(currentPage),
                searchValue
            }));
            dispatch(messageClear());
        }
        if (errorMessage) {
            toast.error(errorMessage);
            dispatch(messageClear());
        }
    }, [successMessage, errorMessage, dispatch, currentPage, parPage, searchValue]);

    const handleDelete = (productId) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
            dispatch(delete_product(productId)).catch(() => toast.error('Không thể xóa sản phẩm'));
        }
    };

    const handleViewDetail = (productId) => {
        dispatch(get_product(productId))
            .unwrap()
            .then(() => navigate(`/admin/product-detail/${productId}`))
            .catch(() => toast.error('Không thể tải chi tiết sản phẩm'));
    };

    return (
        <div className='admin-page'>
            <section className='admin-card p-6'>
                <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
                    <div>
                        <p className='mb-2 inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-indigo-700'>Products</p>
                        <h1 className='admin-title'>Quản lý sản phẩm</h1>
                        <p className='admin-subtitle mt-2'>Theo dõi danh sách sản phẩm, tồn kho, khuyến mãi và banner hiển thị trên website.</p>
                    </div>
                    <Link to='/admin/add-product' className='admin-btn-primary'>
                        <FiPlusCircle /> Thêm sản phẩm
                    </Link>
                </div>
            </section>

            <section className='admin-card p-5'>
                <div className='mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
                    <Search
                        setParPage={setParPage}
                        setSearchValue={setSearchValue}
                        searchValue={searchValue}
                        placeholder='Tìm kiếm sản phẩm...'
                    />
                    <div className='rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-600'>
                        Tổng: <span className='text-slate-950'>{Number(totalProduct || 0).toLocaleString('vi-VN')}</span> sản phẩm
                    </div>
                </div>

                {(loading || loader) ? (
                    <div className='flex h-[320px] items-center justify-center'>
                        <PropagateLoader color='#4f46e5' size={15} />
                    </div>
                ) : (
                    <>
                        <div className='admin-table-wrap'>
                            <table className='admin-table'>
                                <thead>
                                    <tr>
                                        <th>STT</th>
                                        <th>Hình ảnh</th>
                                        <th>Tên sản phẩm</th>
                                        <th>Danh mục</th>
                                        <th>Thương hiệu</th>
                                        <th>Giá</th>
                                        <th>Giảm giá</th>
                                        <th>Tồn kho</th>
                                        <th className='text-right'>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products?.length > 0 ? products.map((product, i) => (
                                        <tr key={product._id || i}>
                                            <td className='font-black text-slate-500'>{(currentPage - 1) * parPage + i + 1}</td>
                                            <td>
                                                {product.images && product.images.length > 0 ? (
                                                    <img className='h-14 w-14 rounded-2xl object-cover ring-1 ring-slate-100' src={product.images[0]} alt={product.name} />
                                                ) : (
                                                    <div className='flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400'>
                                                        <LuImageMinus />
                                                    </div>
                                                )}
                                            </td>
                                            <td className='max-w-[260px]'>
                                                <p className='truncate font-black text-slate-950' title={product.name}>{product.name}</p>
                                            </td>
                                            <td><span className='admin-badge bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100'>{product.category || '---'}</span></td>
                                            <td className='font-semibold text-slate-600'>{product.brand || '---'}</td>
                                            <td className='font-black text-slate-950'>{formatCurrency(product.price)}</td>
                                            <td>
                                                {Number(product.discount || 0) === 0 ? (
                                                    <span className='admin-badge bg-slate-100 text-slate-500'>Không giảm</span>
                                                ) : (
                                                    <span className='admin-badge bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'>-{product.discount}%</span>
                                                )}
                                            </td>
                                            <td><span className={`admin-badge ${stockClass(product.stock)}`}>{product.stock || 0}</span></td>
                                            <td>
                                                <div className='flex justify-end gap-2'>
                                                    <Link to={`/admin/edit-product/${product._id}`} className='flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition hover:bg-blue-600 hover:text-white' title='Chỉnh sửa'>
                                                        <FaEdit />
                                                    </Link>
                                                    <Link to={`/admin/add-banner/${product._id}`} className='flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition hover:bg-violet-600 hover:text-white' title='Quản lý banner'>
                                                        <LuImageMinus />
                                                    </Link>
                                                    <button onClick={() => handleViewDetail(product._id)} className='flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition hover:bg-emerald-600 hover:text-white' title='Xem chi tiết'>
                                                        <FaEye />
                                                    </button>
                                                    <button onClick={() => handleDelete(product._id)} className='flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition hover:bg-rose-600 hover:text-white' title='Xóa sản phẩm'>
                                                        <FaTrash />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan='9' className='py-10 text-center text-sm font-semibold text-slate-400'>Không tìm thấy sản phẩm nào</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {totalProduct > parPage && (
                            <div className='mt-6 flex justify-center border-t border-slate-100 pt-5'>
                                <Pagination
                                    pageNumber={currentPage}
                                    setPageNumber={setCurrentPage}
                                    totalItem={totalProduct}
                                    parPage={parPage}
                                    showItem={3}
                                />
                            </div>
                        )}
                    </>
                )}
            </section>
        </div>
    );
};

export default Products;
