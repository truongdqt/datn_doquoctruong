import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../../api/api'

export const get_admin_orders = createAsyncThunk(
    'orders/get_admin_orders',
    async ({ parPage, page, searchValue }, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.get(`/admin/orders?page=${page}&searchValue=${searchValue}&parPage=${parPage}`, { withCredentials: true })
            return fulfillWithValue(data)
        } catch (error) {
            return rejectWithValue(error.response?.data || { error: error.message })
        }
    }
)

export const get_admin_order = createAsyncThunk(
    'orders/get_admin_order',
    async (orderId, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.get(`/admin/order/${orderId}`, { withCredentials: true })
            return fulfillWithValue(data)
        } catch (error) {
            return rejectWithValue(error.response?.data || { error: error.message })
        }
    }
)

export const admin_order_status_update = createAsyncThunk(
    'orders/admin_order_status_update',
    async ({ orderId, info }, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.put(`/admin/order-status/update/${orderId}`, info, { withCredentials: true })
            return fulfillWithValue(data)
        } catch (error) {
            return rejectWithValue(error.response?.data || { error: error.message })
        }
    }
)

const OrderReducer = createSlice({
    name: 'order',
    initialState: {
        successMessage: '',
        errorMessage: '',
        totalOrder: 0,
        order: {},
        myOrders: [],
        loader: false
    },
    reducers: {
        messageClear: (state) => {
            state.errorMessage = ''
            state.successMessage = ''
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(get_admin_orders.pending, (state) => {
                state.loader = true
            })
            .addCase(get_admin_orders.fulfilled, (state, { payload }) => {
                state.loader = false
                state.myOrders = payload.orders || []
                state.totalOrder = payload.totalOrder || 0
            })
            .addCase(get_admin_orders.rejected, (state, { payload }) => {
                state.loader = false
                state.errorMessage = payload?.error || 'Không tải được danh sách đơn hàng'
            })
            .addCase(get_admin_order.pending, (state) => {
                state.loader = true
            })
            .addCase(get_admin_order.fulfilled, (state, { payload }) => {
                state.loader = false
                state.order = payload.order || {}
            })
            .addCase(get_admin_order.rejected, (state, { payload }) => {
                state.loader = false
                state.errorMessage = payload?.error || 'Không tải được chi tiết đơn hàng'
            })
            .addCase(admin_order_status_update.pending, (state) => {
                state.loader = true
            })
            .addCase(admin_order_status_update.fulfilled, (state, { payload }) => {
                state.loader = false
                state.successMessage = payload.message
                if (payload.order) state.order = payload.order
            })
            .addCase(admin_order_status_update.rejected, (state, { payload }) => {
                state.loader = false
                state.errorMessage = payload?.error || payload?.message || 'Cập nhật trạng thái thất bại'
            })
    }
})

export const { messageClear } = OrderReducer.actions
export default OrderReducer.reducer
