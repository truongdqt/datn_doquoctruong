import React, { useEffect, useState } from 'react';
import Pagination from '../Pagination';
import { FaEdit, FaImage, FaPlus, FaTrash } from 'react-icons/fa';
import { IoMdClose } from 'react-icons/io';
import { PropagateLoader } from 'react-spinners';
import { overrideStyle } from '../../utils/utils';
import {
    categoryAdd,
    messageClear,
    get_category,
    updateCategory,
    deleteCategory
} from '../../store/Reducers/categoryReducer';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import Search from '../components/Search';

const Category = () => {
    const dispatch = useDispatch();
    const { loader, successMessage, errorMessage, categorys, totalCategory } = useSelector(state => state.category);

    const [currentPage, setCurrentPage] = useState(1);
    const [searchValue, setSearchValue] = useState('');
    const [parPage, setParPage] = useState(5);
    const [showForm, setShowForm] = useState(false);
    const [imagePreview, setImagePreview] = useState('');
    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState(null);

    const [categoryData, setCategoryData] = useState({
        name: '',
        image: ''
    });

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImagePreview(URL.createObjectURL(file));
            setCategoryData({
                ...categoryData,
                image: file
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!categoryData.name || !categoryData.name.trim()) {
            dispatch({
                type: 'category/categoryAdd/rejected',
                payload: { error: 'Vui lòng nhập tên danh mục' }
            });
            return;
        }

        if (!isEdit && !categoryData.image) {
            dispatch({
                type: 'category/categoryAdd/rejected',
                payload: { error: 'Vui lòng chọn hình ảnh' }
            });
            return;
        }

        try {
            if (isEdit) {
                await dispatch(updateCategory({
                    id: editId,
                    name: categoryData.name,
                    image: categoryData.image
                })).unwrap();
            } else {
                await dispatch(categoryAdd({
                    name: categoryData.name,
                    image: categoryData.image
                })).unwrap();
            }
            resetForm();
        } catch (error) {
            // Reducer đã xử lý lỗi.
        }
    };

    useEffect(() => {
        if (successMessage) {
            toast.success(successMessage, { id: 'category-success' });
            dispatch(messageClear());
        }
        if (errorMessage) {
            toast.error(errorMessage, { id: 'category-error' });
            dispatch(messageClear());
        }
    }, [successMessage, errorMessage, dispatch]);

    useEffect(() => {
        dispatch(get_category({
            parPage: parseInt(parPage),
            page: parseInt(currentPage),
            searchValue
        }));
    }, [dispatch, searchValue, currentPage, parPage]);

    const resetForm = () => {
        setCategoryData({ name: '', image: '' });
        setImagePreview('');
        setIsEdit(false);
        setEditId(null);
        setShowForm(false);
    };

    const handleEdit = (category) => {
        setCategoryData({
            name: category.name,
            image: category.image
        });
        setImagePreview(category.image);
        setEditId(category._id);
        setIsEdit(true);
        setShowForm(true);
    };

    const handleDelete = (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) {
            dispatch(deleteCategory(id));
        }
    };

    return (
        <div className='admin-page'>
            <section className='admin-card p-6'>
                <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
                    <div>
                        <p className='mb-2 inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-indigo-700'>Category</p>
                        <h1 className='admin-title'>Quản lý danh mục</h1>
                        <p className='admin-subtitle mt-2'>Tạo, cập nhật và quản lý nhóm sản phẩm hiển thị trên website khách hàng.</p>
                    </div>
                    <button onClick={() => setShowForm(true)} className='admin-btn-primary'>
                        <FaPlus /> Thêm danh mục
                    </button>
                </div>
            </section>

            <section className='admin-card p-5'>
                <div className='mb-5'>
                    <Search
                        setParPage={setParPage}
                        setSearchValue={setSearchValue}
                        searchValue={searchValue}
                        placeholder='Tìm kiếm danh mục...'
                    />
                </div>

                <div className='admin-table-wrap'>
                    <table className='admin-table'>
                        <thead>
                            <tr>
                                <th>STT</th>
                                <th>Hình ảnh</th>
                                <th>Tên danh mục</th>
                                <th className='text-right'>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categorys?.length > 0 ? categorys.map((category, index) => (
                                <tr key={category._id}>
                                    <td className='font-black text-slate-500'>{(currentPage - 1) * parPage + index + 1}</td>
                                    <td>
                                        <img
                                            src={category.image}
                                            alt={category.name}
                                            className='h-14 w-14 rounded-2xl object-cover ring-1 ring-slate-100'
                                        />
                                    </td>
                                    <td className='font-black text-slate-950'>{category.name}</td>
                                    <td>
                                        <div className='flex justify-end gap-2'>
                                            <button
                                                onClick={() => handleEdit(category)}
                                                className='flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition hover:bg-indigo-600 hover:text-white'
                                                title='Chỉnh sửa'
                                            >
                                                <FaEdit />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(category._id)}
                                                className='flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition hover:bg-rose-600 hover:text-white'
                                                title='Xóa'
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan='4' className='py-10 text-center text-sm font-semibold text-slate-400'>Không tìm thấy danh mục nào</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {totalCategory > parPage && (
                    <div className='mt-6 flex justify-center border-t border-slate-100 pt-5'>
                        <Pagination
                            pageNumber={currentPage}
                            setPageNumber={setCurrentPage}
                            totalItem={totalCategory}
                            parPage={parPage}
                            showItem={3}
                        />
                    </div>
                )}
            </section>

            {showForm && (
                <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm'>
                    <div className='w-full max-w-lg overflow-hidden rounded-[28px] bg-white shadow-2xl shadow-slate-950/30'>
                        <div className='flex items-center justify-between border-b border-slate-100 px-6 py-5'>
                            <div>
                                <h2 className='text-xl font-black text-slate-950'>{isEdit ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}</h2>
                                <p className='text-sm text-slate-500'>Điền tên và ảnh đại diện cho danh mục.</p>
                            </div>
                            <button onClick={resetForm} className='flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600'>
                                <IoMdClose size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className='space-y-5 p-6'>
                            <div>
                                <label htmlFor='name' className='mb-2 block text-sm font-bold text-slate-700'>Tên danh mục</label>
                                <input
                                    type='text'
                                    id='name'
                                    value={categoryData.name}
                                    onChange={(e) => setCategoryData({ ...categoryData, name: e.target.value })}
                                    className='admin-input'
                                    placeholder='Ví dụ: Áo thun, Váy đầm, Phụ kiện...'
                                    required
                                />
                            </div>

                            <div>
                                <label className='mb-2 block text-sm font-bold text-slate-700'>Hình ảnh</label>
                                <label
                                    htmlFor='image-upload'
                                    className='flex h-48 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 transition hover:border-indigo-300 hover:bg-indigo-50/60'
                                >
                                    {imagePreview ? (
                                        <img src={imagePreview} alt='Preview' className='h-full w-full object-cover' />
                                    ) : (
                                        <div className='flex flex-col items-center justify-center text-slate-400'>
                                            <FaImage size={34} className='mb-3' />
                                            <span className='text-sm font-bold'>Chọn hình ảnh danh mục</span>
                                        </div>
                                    )}
                                </label>
                                <input
                                    id='image-upload'
                                    type='file'
                                    onChange={handleImageChange}
                                    className='hidden'
                                    accept='image/*'
                                />
                            </div>

                            <button type='submit' disabled={loader} className={`w-full rounded-2xl py-3 text-sm font-black text-white transition ${loader ? 'bg-indigo-300' : 'bg-slate-950 hover:bg-indigo-700'}`}>
                                {loader ? <PropagateLoader color='#ffffff' cssOverride={overrideStyle} size={10} /> : isEdit ? 'Cập nhật danh mục' : 'Thêm danh mục'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Category;
