import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../../api/api'
import { jwtDecode } from 'jwt-decode'

export const admin_login = createAsyncThunk(
    'auth/admin_login',
    async (info, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.post('/admin-login', info, { withCredentials: true })
            localStorage.setItem('accessToken', data.token)
            return fulfillWithValue(data)
        } catch (error) {
            return rejectWithValue(error.response?.data || { error: error.message })
        }
    }
)

export const get_user_info = createAsyncThunk(
    'auth/get_user_info',
    async (_, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.get('/get-user', { withCredentials: true })
            return fulfillWithValue(data)
        } catch (error) {
            return rejectWithValue(error.response?.data || { error: error.message })
        }
    }
)

export const logout = createAsyncThunk(
    'auth/logout',
    async ({ navigate }, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.get('/logout', { withCredentials: true })
            localStorage.removeItem('accessToken')
            navigate('/admin/login')
            return fulfillWithValue(data)
        } catch (error) {
            return rejectWithValue(error.response?.data || { error: error.message })
        }
    }
)

const returnRole = (token) => {
    if (!token) return ''
    try {
        const decoded = jwtDecode(token)
        if (new Date() > new Date(decoded.exp * 1000)) {
            localStorage.removeItem('accessToken')
            return ''
        }
        return decoded.role === 'admin' ? 'admin' : ''
    } catch (_) {
        localStorage.removeItem('accessToken')
        return ''
    }
}

const authReducer = createSlice({
    name: 'auth',
    initialState: {
        successMessage: '',
        errorMessage: '',
        loader: false,
        userInfo: null,
        role: returnRole(localStorage.getItem('accessToken')),
        token: localStorage.getItem('accessToken')
    },
    reducers: {
        messageClear: (state) => {
            state.errorMessage = ''
            state.successMessage = ''
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(admin_login.pending, (state) => {
                state.loader = true
            })
            .addCase(admin_login.rejected, (state, { payload }) => {
                state.loader = false
                state.errorMessage = payload?.error || 'Đăng nhập thất bại'
            })
            .addCase(admin_login.fulfilled, (state, { payload }) => {
                state.loader = false
                state.successMessage = payload.message
                state.token = payload.token
                state.role = returnRole(payload.token)
            })
            .addCase(get_user_info.fulfilled, (state, { payload }) => {
                state.userInfo = payload.userInfo
                state.role = payload.userInfo?.role || state.role
            })
            .addCase(get_user_info.rejected, (state) => {
                state.userInfo = null
                state.role = ''
                state.token = null
                localStorage.removeItem('accessToken')
            })
            .addCase(logout.fulfilled, (state, { payload }) => {
                state.successMessage = payload.message
                state.token = null
                state.role = ''
                state.userInfo = null
            })
    }
})

export const { messageClear } = authReducer.actions
export default authReducer.reducer
