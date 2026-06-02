import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../../api/api'

const normalizeError = (error, fallback) => error.response?.data || { error: error.message || fallback }

export const get_admin_accounts = createAsyncThunk(
    'adminAccounts/get_admin_accounts',
    async (_, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.get('/admin/accounts', { withCredentials: true })
            return fulfillWithValue(data)
        } catch (error) {
            return rejectWithValue(normalizeError(error, 'Không thể lấy danh sách tài khoản quản lý'))
        }
    }
)

export const create_admin_account = createAsyncThunk(
    'adminAccounts/create_admin_account',
    async (accountData, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.post('/admin/accounts', accountData, { withCredentials: true })
            return fulfillWithValue(data)
        } catch (error) {
            return rejectWithValue(normalizeError(error, 'Không thể thêm tài khoản quản lý'))
        }
    }
)

export const update_admin_account = createAsyncThunk(
    'adminAccounts/update_admin_account',
    async ({ accountId, accountData }, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.put(`/admin/accounts/${accountId}`, accountData, { withCredentials: true })
            return fulfillWithValue(data)
        } catch (error) {
            return rejectWithValue(normalizeError(error, 'Không thể cập nhật tài khoản quản lý'))
        }
    }
)

export const delete_admin_account = createAsyncThunk(
    'adminAccounts/delete_admin_account',
    async (accountId, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.delete(`/admin/accounts/${accountId}`, { withCredentials: true })
            return fulfillWithValue({ ...data, accountId })
        } catch (error) {
            return rejectWithValue(normalizeError(error, 'Không thể xóa tài khoản quản lý'))
        }
    }
)

const adminAccountReducer = createSlice({
    name: 'adminAccounts',
    initialState: {
        accounts: [],
        loader: false,
        successMessage: '',
        errorMessage: ''
    },
    reducers: {
        messageClear: (state) => {
            state.successMessage = ''
            state.errorMessage = ''
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(get_admin_accounts.pending, (state) => {
                state.loader = true
            })
            .addCase(get_admin_accounts.fulfilled, (state, { payload }) => {
                state.loader = false
                state.accounts = payload.accounts || []
            })
            .addCase(get_admin_accounts.rejected, (state, { payload }) => {
                state.loader = false
                state.errorMessage = payload?.error || 'Không thể lấy danh sách tài khoản quản lý'
            })
            .addCase(create_admin_account.pending, (state) => {
                state.loader = true
                state.errorMessage = ''
            })
            .addCase(create_admin_account.fulfilled, (state, { payload }) => {
                state.loader = false
                state.successMessage = payload.message
                if (payload.account) state.accounts = [payload.account, ...state.accounts]
            })
            .addCase(create_admin_account.rejected, (state, { payload }) => {
                state.loader = false
                state.errorMessage = payload?.error || 'Không thể thêm tài khoản quản lý'
            })
            .addCase(update_admin_account.pending, (state) => {
                state.loader = true
                state.errorMessage = ''
            })
            .addCase(update_admin_account.fulfilled, (state, { payload }) => {
                state.loader = false
                state.successMessage = payload.message
                if (payload.account) {
                    state.accounts = state.accounts.map(account => account._id === payload.account._id ? payload.account : account)
                }
            })
            .addCase(update_admin_account.rejected, (state, { payload }) => {
                state.loader = false
                state.errorMessage = payload?.error || 'Không thể cập nhật tài khoản quản lý'
            })
            .addCase(delete_admin_account.pending, (state) => {
                state.loader = true
                state.errorMessage = ''
            })
            .addCase(delete_admin_account.fulfilled, (state, { payload }) => {
                state.loader = false
                state.successMessage = payload.message
                state.accounts = state.accounts.filter(account => account._id !== payload.accountId)
            })
            .addCase(delete_admin_account.rejected, (state, { payload }) => {
                state.loader = false
                state.errorMessage = payload?.error || 'Không thể xóa tài khoản quản lý'
            })
    }
})

export const { messageClear } = adminAccountReducer.actions
export default adminAccountReducer.reducer
