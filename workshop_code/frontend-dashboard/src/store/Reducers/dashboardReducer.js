import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../api/api'

export const get_admin_dashboard_data = createAsyncThunk(
    'dashboard/get_admin_dashboard_data',
    async (_, { rejectWithValue }) => {
        try {
            const { data } = await api.get('/admin/get-dashboard-data', { withCredentials: true })
            return data
        } catch (error) {
            return rejectWithValue(error.response?.data || { error: error.message })
        }
    }
)

const initialState = {
    totalSale: 0,
    totalOrder: 0,
    totalProduct: 0,
    totalCustomer: 0,
    monthlyData: [],
    orderStatusStats: [],
    paymentMethodStats: [],
    topProducts: [],
    newCustomers: [],
    recentOrder: [],
    errorMessage: '',
    successMessage: '',
    loading: false
}

const dashboardReducer = createSlice({
    name: 'dashboard',
    initialState,
    reducers: {
        messageClear: (state) => {
            state.errorMessage = ''
            state.successMessage = ''
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(get_admin_dashboard_data.pending, (state) => {
                state.loading = true
            })
            .addCase(get_admin_dashboard_data.fulfilled, (state, { payload }) => {
                state.loading = false
                state.totalSale = payload.totalSale || 0
                state.totalOrder = payload.totalOrder || 0
                state.totalProduct = payload.totalProduct || 0
                state.totalCustomer = payload.totalCustomer ?? payload.totalSeller ?? 0
                state.monthlyData = payload.monthlyData || []
                state.orderStatusStats = payload.orderStatusStats || []
                state.paymentMethodStats = payload.paymentMethodStats || []
                state.topProducts = payload.topProducts || []
                state.newCustomers = payload.newCustomers || payload.newSellers || []
                state.recentOrder = payload.recentOrders || []
                state.successMessage = 'Dashboard data loaded successfully'
            })
            .addCase(get_admin_dashboard_data.rejected, (state, { payload }) => {
                state.loading = false
                state.errorMessage = payload?.error || 'Failed to load dashboard data'
            })
    }
})

export const { messageClear } = dashboardReducer.actions
export default dashboardReducer.reducer
