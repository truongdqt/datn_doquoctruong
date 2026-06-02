import React, { useEffect, useMemo, useState } from 'react'
import { FaEdit, FaPlus, FaTrash, FaUserShield, FaTimes } from 'react-icons/fa'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { PropagateLoader } from 'react-spinners'
import { overrideStyle } from '../../utils/utils'
import {
    create_admin_account,
    delete_admin_account,
    get_admin_accounts,
    messageClear,
    update_admin_account
} from '../../store/Reducers/adminAccountReducer'

const emptyForm = {
    name: '',
    email: '',
    password: '',
    phone: '',
    account_type: 'staff',
    status: 'active'
}

const accountTypeLabel = {
    owner: 'Chủ cửa hàng',
    manager: 'Quản lý',
    staff: 'Nhân viên'
}

const statusLabel = {
    active: 'Đang hoạt động',
    inactive: 'Đã khóa'
}

const AdminAccounts = () => {
    const dispatch = useDispatch()
    const { userInfo } = useSelector(state => state.auth)
    const { accounts, loader, successMessage, errorMessage } = useSelector(state => state.adminAccounts)
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [formData, setFormData] = useState(emptyForm)

    const isOwner = !userInfo?.account_type || userInfo?.account_type === 'owner'
    const currentUserId = userInfo?._id || userInfo?.id

    const stats = useMemo(() => ({
        total: accounts.length,
        active: accounts.filter(account => account.status !== 'inactive').length,
        staff: accounts.filter(account => account.account_type === 'staff').length,
        manager: accounts.filter(account => account.account_type === 'manager').length
    }), [accounts])

    useEffect(() => {
        if (isOwner) dispatch(get_admin_accounts())
    }, [dispatch, isOwner])

    useEffect(() => {
        if (successMessage) {
            toast.success(successMessage, { id: 'admin-account-success' })
            dispatch(messageClear())
        }
        if (errorMessage) {
            toast.error(errorMessage, { id: 'admin-account-error' })
            dispatch(messageClear())
        }
    }, [successMessage, errorMessage, dispatch])

    const resetForm = () => {
        setFormData(emptyForm)
        setEditingId(null)
        setShowForm(false)
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleEdit = (account) => {
        setEditingId(account._id)
        setFormData({
            name: account.name || '',
            email: account.email || '',
            password: '',
            phone: account.phone || '',
            account_type: account.account_type || 'manager',
            status: account.status || 'active'
        })
        setShowForm(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const payload = { ...formData }
        if (editingId && !payload.password) delete payload.password

        try {
            if (editingId) {
                await dispatch(update_admin_account({ accountId: editingId, accountData: payload })).unwrap()
            } else {
                await dispatch(create_admin_account(payload)).unwrap()
            }
            resetForm()
        } catch (_) {
            // Reducer đã ghi lỗi để toast hiển thị.
        }
    }

    const handleDelete = async (account) => {
        if (String(account._id) === String(currentUserId)) {
            toast.error('Không thể xóa chính tài khoản đang đăng nhập')
            return
        }
        if (window.confirm(`Bạn có chắc muốn xóa tài khoản ${account.name || account.email}?`)) {
            await dispatch(delete_admin_account(account._id))
        }
    }

    if (!isOwner) {
        return (
            <div className='admin-page'>
                <section className='admin-card p-8 text-center'>
                    <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-50 text-rose-600'>
                        <FaUserShield size={28} />
                    </div>
                    <h1 className='admin-title'>Không có quyền quản lý tài khoản</h1>
                    <p className='admin-subtitle mx-auto mt-2 max-w-xl'>Chỉ tài khoản chủ cửa hàng mới được tạo, cập nhật hoặc khóa tài khoản quản lý/nhân viên.</p>
                </section>
            </div>
        )
    }

    return (
        <div className='admin-page'>
            <section className='admin-card p-6'>
                <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
                    <div>
                        <p className='mb-2 inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-indigo-700'>Admin accounts</p>
                        <h1 className='admin-title'>Quản lý tài khoản nhân viên</h1>
                        <p className='admin-subtitle mt-2'>Tạo tài khoản đăng nhập dashboard cho quản lý hoặc nhân viên ngoài tài khoản chủ cửa hàng.</p>
                    </div>
                    <button onClick={() => setShowForm(true)} className='admin-btn-primary'>
                        <FaPlus /> Thêm tài khoản
                    </button>
                </div>
            </section>

            <section className='grid gap-4 md:grid-cols-4'>
                <div className='admin-card p-5'>
                    <p className='text-sm font-bold text-slate-500'>Tổng tài khoản</p>
                    <h2 className='mt-2 text-3xl font-black text-slate-950'>{stats.total}</h2>
                </div>
                <div className='admin-card p-5'>
                    <p className='text-sm font-bold text-slate-500'>Đang hoạt động</p>
                    <h2 className='mt-2 text-3xl font-black text-emerald-600'>{stats.active}</h2>
                </div>
                <div className='admin-card p-5'>
                    <p className='text-sm font-bold text-slate-500'>Quản lý</p>
                    <h2 className='mt-2 text-3xl font-black text-indigo-600'>{stats.manager}</h2>
                </div>
                <div className='admin-card p-5'>
                    <p className='text-sm font-bold text-slate-500'>Nhân viên</p>
                    <h2 className='mt-2 text-3xl font-black text-sky-600'>{stats.staff}</h2>
                </div>
            </section>

            <section className='admin-card p-5'>
                <div className='admin-table-wrap'>
                    <table className='admin-table'>
                        <thead>
                            <tr>
                                <th>Họ tên</th>
                                <th>Email</th>
                                <th>Số điện thoại</th>
                                <th>Loại tài khoản</th>
                                <th>Trạng thái</th>
                                <th>Lần đăng nhập cuối</th>
                                <th className='text-right'>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {accounts?.length > 0 ? accounts.map(account => (
                                <tr key={account._id}>
                                    <td>
                                        <div className='flex items-center gap-3'>
                                            <img src={account.image || '/images/admin.png'} alt={account.name} className='h-11 w-11 rounded-2xl object-cover ring-1 ring-slate-100' />
                                            <div>
                                                <p className='font-black text-slate-950'>{account.name}</p>
                                                {String(account._id) === String(currentUserId) && <span className='text-xs font-semibold text-indigo-600'>Tài khoản hiện tại</span>}
                                            </div>
                                        </div>
                                    </td>
                                    <td className='font-semibold text-slate-700'>{account.email}</td>
                                    <td>{account.phone || '—'}</td>
                                    <td>
                                        <span className='rounded-full bg-indigo-50 px-3 py-1 text-xs font-black text-indigo-700'>
                                            {accountTypeLabel[account.account_type || 'manager'] || account.account_type}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`rounded-full px-3 py-1 text-xs font-black ${account.status === 'inactive' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                                            {statusLabel[account.status || 'active']}
                                        </span>
                                    </td>
                                    <td>{account.lastLogin ? new Date(account.lastLogin).toLocaleString('vi-VN') : 'Chưa đăng nhập'}</td>
                                    <td>
                                        <div className='flex justify-end gap-2'>
                                            <button onClick={() => handleEdit(account)} className='flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition hover:bg-indigo-600 hover:text-white' title='Chỉnh sửa'>
                                                <FaEdit />
                                            </button>
                                            <button onClick={() => handleDelete(account)} className='flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition hover:bg-rose-600 hover:text-white' title='Xóa'>
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan='7' className='py-10 text-center text-sm font-semibold text-slate-400'>Chưa có tài khoản quản lý nào</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {showForm && (
                <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm'>
                    <div className='w-full max-w-2xl overflow-hidden rounded-[28px] bg-white shadow-2xl shadow-slate-950/30'>
                        <div className='flex items-center justify-between border-b border-slate-100 px-6 py-5'>
                            <div>
                                <h2 className='text-xl font-black text-slate-950'>{editingId ? 'Cập nhật tài khoản' : 'Thêm tài khoản quản lý'}</h2>
                                <p className='text-sm text-slate-500'>Tài khoản này có thể đăng nhập vào dashboard quản trị cửa hàng.</p>
                            </div>
                            <button onClick={resetForm} className='flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600'>
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className='grid gap-5 p-6 md:grid-cols-2'>
                            <div>
                                <label className='mb-2 block text-sm font-bold text-slate-700'>Họ tên</label>
                                <input className='admin-input' name='name' value={formData.name} onChange={handleChange} placeholder='Nguyễn Văn A' required />
                            </div>
                            <div>
                                <label className='mb-2 block text-sm font-bold text-slate-700'>Email đăng nhập</label>
                                <input className='admin-input' type='email' name='email' value={formData.email} onChange={handleChange} placeholder='nhanvien@example.com' required />
                            </div>
                            <div>
                                <label className='mb-2 block text-sm font-bold text-slate-700'>Mật khẩu {editingId && <span className='font-medium text-slate-400'>(bỏ trống nếu không đổi)</span>}</label>
                                <input className='admin-input' type='password' name='password' value={formData.password} onChange={handleChange} placeholder='Tối thiểu 8 ký tự, có chữ hoa/số/ký tự đặc biệt' required={!editingId} />
                            </div>
                            <div>
                                <label className='mb-2 block text-sm font-bold text-slate-700'>Số điện thoại</label>
                                <input className='admin-input' name='phone' value={formData.phone} onChange={handleChange} placeholder='090...' />
                            </div>
                            <div>
                                <label className='mb-2 block text-sm font-bold text-slate-700'>Loại tài khoản</label>
                                <select className='admin-input' name='account_type' value={formData.account_type} onChange={handleChange}>
                                    <option value='owner'>Chủ cửa hàng</option>
                                    <option value='manager'>Quản lý</option>
                                    <option value='staff'>Nhân viên</option>
                                </select>
                            </div>
                            <div>
                                <label className='mb-2 block text-sm font-bold text-slate-700'>Trạng thái</label>
                                <select className='admin-input' name='status' value={formData.status} onChange={handleChange}>
                                    <option value='active'>Đang hoạt động</option>
                                    <option value='inactive'>Khóa tài khoản</option>
                                </select>
                            </div>
                            <div className='md:col-span-2 flex justify-end gap-3 border-t border-slate-100 pt-5'>
                                <button type='button' onClick={resetForm} className='rounded-2xl border border-slate-200 px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50'>Hủy</button>
                                <button disabled={loader} className='admin-btn-primary min-w-[160px] justify-center'>
                                    {loader ? <PropagateLoader color='#fff' cssOverride={overrideStyle} size={9} /> : (editingId ? 'Lưu thay đổi' : 'Tạo tài khoản')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminAccounts
