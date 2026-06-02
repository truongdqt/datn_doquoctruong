import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../../api/api'
import axios from 'axios'

export const place_order = createAsyncThunk(
    'order/place_order',
    async ({ shippingInfo, orderItems, itemsPrice, taxPrice = 0, shippingPrice = 0, totalPrice, userId, paymentMethod = 'cod' }, { rejectWithValue }) => {
        try {
            const normalizedPaymentMethod = String(paymentMethod || 'cod').toLowerCase()
            if (!['cod', 'payos'].includes(normalizedPaymentMethod)) {
                return rejectWithValue({ message: 'Phương thức thanh toán không hợp lệ' })
            }

            const products = (orderItems || []).map(item => ({
                _id: item._id,
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
                discount: item.discount,
                name: item.name || 'Sản phẩm',
                image: item.image || '',
                color: item.color || '',
                size: item.size || ''
            }))

            const { data } = await api.post('/home/order/place-order', {
                shippingInfo,
                products,
                price: itemsPrice,
                taxPrice,
                shippingPrice,
                totalPrice,
                userId,
                paymentMethod: normalizedPaymentMethod,
                payment_status: 'pending',
                delivery_status: 'processing'
            })

            const confirmationData = {
                orderId: data.orderId,
                paymentMethod: data.paymentMethod || normalizedPaymentMethod,
                paymentStatus: data.paymentStatus || 'pending',
                payment: data.payment || null,
                orderDetails: {
                    shippingInfo,
                    orderItems,
                    itemsPrice,
                    taxPrice,
                    shippingPrice: data.shipping_fee ?? shippingPrice,
                    totalPrice: data.totalPrice ?? totalPrice,
                    orderId: data.orderId
                }
            }

            return confirmationData
        } catch (error) {
            return rejectWithValue(error.response?.data || error || { message: 'Có lỗi xảy ra khi tạo đơn hàng' })
        }
    }
)

export const confirm_cod_payment = createAsyncThunk(
    'order/confirm_cod',
    async (orderId, { rejectWithValue }) => {
        try {
            const { data } = await api.put(`/order/confirm-cod-payment/${orderId}`)
            return data
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: error.message })
        }
    }
)


export const get_payment_status = createAsyncThunk(
    'order/get_payment_status',
    async (orderId, { rejectWithValue }) => {
        try {
            const { data } = await api.get(`/payment/status/${orderId}`)
            return data
        } catch (error) {
            return rejectWithValue(error.response?.data || error || { message: 'Không thể kiểm tra trạng thái thanh toán' })
        }
    }
)

export const get_orders = createAsyncThunk(
    'order/get_orders',
    async ({ status = 'all', customerId, page = 1, perPage = 10 }, { rejectWithValue }) => {
        try {
            const { data } = await api.get(`/home/coustomer/get-orders/${customerId}/${status}`)
            const allOrders = data.orders || []
            const start = (page - 1) * perPage
            const orders = allOrders.slice(start, start + perPage)
            return {
                orders,
                pagination: {
                    currentPage: page,
                    totalPages: Math.max(1, Math.ceil(allOrders.length / perPage)),
                    totalOrders: allOrders.length
                }
            }
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: error.message })
        }
    }
)

export const get_order_details = createAsyncThunk(
    'order/get_order_details',
    async (orderId, { rejectWithValue }) => {
        try {
            const { data } = await api.get(`/home/coustomer/get-order-details/${orderId}`)
            return data
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: error.message })
        }
    }
)

export const get_provinces = createAsyncThunk(
    'order/get_provinces',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get('https://provinces.open-api.vn/api/p/')
            return response.data
        } catch (_) {
            return rejectWithValue({ message: 'Lỗi khi tải danh sách tỉnh/thành phố' })
        }
    }
)

export const get_districts = createAsyncThunk(
    'order/get_districts',
    async (provinceCode, { rejectWithValue }) => {
        try {
            const response = await axios.get(`https://provinces.open-api.vn/api/p/${provinceCode}?depth=2`)
            return response.data.districts
        } catch (_) {
            return rejectWithValue({ message: 'Lỗi khi tải danh sách quận/huyện' })
        }
    }
)

export const get_wards = createAsyncThunk(
    'order/get_wards',
    async (districtCode, { rejectWithValue }) => {
        try {
            const response = await axios.get(`https://provinces.open-api.vn/api/d/${districtCode}?depth=2`)
            return response.data.wards
        } catch (_) {
            return rejectWithValue({ message: 'Lỗi khi tải danh sách phường/xã' })
        }
    }
)

export const calculate_shipping_fee = createAsyncThunk(
    'order/calculate_shipping_fee',
    async (fee) => ({ fee, isFree: Number(fee) === 0 })
)

export const save_shipping_address = createAsyncThunk(
    'order/save_shipping_address',
    async (addressData, { rejectWithValue }) => {
        try {
            const { data } = await api.post('/order/save-address', addressData)
            return data
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: error.message })
        }
    }
)

export const get_saved_addresses = createAsyncThunk(
    'order/get_saved_addresses',
    async (userId, { rejectWithValue }) => {
        try {
            const { data } = await api.get(`/order/saved-addresses/${userId}`)
            return data.data || []
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: error.message })
        }
    }
)

export const update_address = createAsyncThunk(
    'order/update_address',
    async ({ addressId, addressData }, { rejectWithValue }) => {
        try {
            const { data } = await api.put(`/order/address/${addressId}`, addressData)
            return data
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: error.message })
        }
    }
)

export const delete_address = createAsyncThunk(
    'order/delete_address',
    async (addressId, { rejectWithValue }) => {
        try {
            const { data } = await api.delete(`/order/address/${addressId}`)
            return { data, addressId }
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: error.message })
        }
    }
)

export const set_default_address = createAsyncThunk(
    'order/set_default_address',
    async (addressId, { rejectWithValue }) => {
        try {
            const { data } = await api.put(`/order/address/${addressId}/default`)
            return data
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: error.message })
        }
    }
)

export const get_customer_dashboard_data = createAsyncThunk(
    'order/get_customer_dashboard_data',
    async (userId, { rejectWithValue }) => {
        try {
            const { data } = await api.get(`/home/coustomer/get-dashboard-data/${userId}`)
            return data
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: error.message })
        }
    }
)

export const get_order_statuses = createAsyncThunk(
    'order/get_order_statuses',
    async (_, { rejectWithValue }) => {
        try {
            const { data } = await api.get('/order/statuses')
            return data
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Không thể lấy danh sách trạng thái đơn hàng' })
        }
    }
)

const orderReducer = createSlice({
    name: 'order',
    initialState: {
        successMessage: '',
        errorMessage: '',
        loading: false,
        myOrders: [],
        myOrder: null,
        pagination: { currentPage: 1, totalPages: 1, totalOrders: 0 },
        orderStatuses: { deliveryStatuses: [], paymentStatuses: [] },
        provinces: [],
        districts: [],
        wards: [],
        savedAddresses: [],
        addressLoading: false,
        addressError: null,
        shippingFee: 40000,
        isFreeShipping: false,
        currentOrder: null,
        paymentStatus: 'pending',
        dashboardData: null
    },
    reducers: {
        messageClear: (state) => {
            state.successMessage = ''
            state.errorMessage = ''
            state.addressError = null
        },
        resetPaymentStatus: (state) => {
            state.paymentStatus = 'pending'
        },
        clearLocationData: (state) => {
            state.districts = []
            state.wards = []
        },
        setCurrentOrder: (state, { payload }) => {
            state.currentOrder = payload
            state.myOrder = payload
        },
        clearPaymentIntent: () => {},
        clear_order_error: (state) => {
            state.errorMessage = ''
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(place_order.pending, (state) => { state.loading = true })
            .addCase(place_order.fulfilled, (state, { payload }) => {
                state.loading = false
                state.successMessage = 'Đặt hàng thành công'
                state.currentOrder = payload
            })
            .addCase(place_order.rejected, (state, { payload }) => {
                state.loading = false
                state.errorMessage = payload?.message || 'Đặt hàng thất bại'
            })
            .addCase(confirm_cod_payment.fulfilled, (state, { payload }) => {
                state.successMessage = payload.message
                if (payload.order) state.myOrder = payload.order
            })
            .addCase(confirm_cod_payment.rejected, (state, { payload }) => {
                state.errorMessage = payload?.message || 'Xác nhận COD thất bại'
            })
            .addCase(get_payment_status.fulfilled, (state, { payload }) => {
                state.paymentStatus = payload.paymentStatus || payload.payment?.status || state.paymentStatus
                state.currentOrder = payload
                if (payload.order) state.myOrder = payload.order
            })
            .addCase(get_payment_status.rejected, (state, { payload }) => {
                state.errorMessage = payload?.message || 'Không thể kiểm tra trạng thái thanh toán'
            })
            .addCase(get_orders.pending, (state) => { state.loading = true })
            .addCase(get_orders.fulfilled, (state, { payload }) => {
                state.loading = false
                state.myOrders = payload.orders || []
                state.pagination = payload.pagination || state.pagination
            })
            .addCase(get_orders.rejected, (state, { payload }) => {
                state.loading = false
                state.errorMessage = payload?.message || 'Lỗi khi tải danh sách đơn hàng'
            })
            .addCase(get_order_details.pending, (state) => { state.loading = true })
            .addCase(get_order_details.fulfilled, (state, { payload }) => {
                state.loading = false
                state.myOrder = payload.order
            })
            .addCase(get_order_details.rejected, (state, { payload }) => {
                state.loading = false
                state.errorMessage = payload?.message || 'Lỗi khi tải thông tin đơn hàng'
            })
            .addCase(get_provinces.pending, (state) => { state.addressLoading = true })
            .addCase(get_provinces.fulfilled, (state, { payload }) => {
                state.addressLoading = false
                state.provinces = Array.isArray(payload) ? payload : []
            })
            .addCase(get_provinces.rejected, (state, { payload }) => {
                state.addressLoading = false
                state.addressError = payload?.message
                state.errorMessage = payload?.message
            })
            .addCase(get_districts.pending, (state) => { state.addressLoading = true })
            .addCase(get_districts.fulfilled, (state, { payload }) => {
                state.addressLoading = false
                state.districts = Array.isArray(payload) ? payload : []
                state.wards = []
            })
            .addCase(get_districts.rejected, (state, { payload }) => {
                state.addressLoading = false
                state.addressError = payload?.message
                state.errorMessage = payload?.message
            })
            .addCase(get_wards.pending, (state) => { state.addressLoading = true })
            .addCase(get_wards.fulfilled, (state, { payload }) => {
                state.addressLoading = false
                state.wards = Array.isArray(payload) ? payload : []
            })
            .addCase(get_wards.rejected, (state, { payload }) => {
                state.addressLoading = false
                state.addressError = payload?.message
                state.errorMessage = payload?.message
            })
            .addCase(calculate_shipping_fee.fulfilled, (state, { payload }) => {
                state.shippingFee = payload.fee
                state.isFreeShipping = payload.isFree
            })
            .addCase(get_saved_addresses.pending, (state) => { state.addressLoading = true })
            .addCase(get_saved_addresses.fulfilled, (state, { payload }) => {
                state.addressLoading = false
                state.savedAddresses = Array.isArray(payload) ? payload : []
            })
            .addCase(get_saved_addresses.rejected, (state, { payload }) => {
                state.addressLoading = false
                state.errorMessage = payload?.message || 'Lỗi khi tải địa chỉ đã lưu'
            })
            .addCase(save_shipping_address.fulfilled, (state, { payload }) => {
                state.addressLoading = false
                state.successMessage = payload.message
                if (payload.address) state.savedAddresses = [...state.savedAddresses, payload.address]
            })
            .addCase(save_shipping_address.rejected, (state, { payload }) => {
                state.addressLoading = false
                state.errorMessage = payload?.message || 'Lỗi khi lưu địa chỉ'
            })
            .addCase(update_address.fulfilled, (state, { payload }) => {
                state.addressLoading = false
                state.successMessage = payload.message
                if (payload.address) {
                    state.savedAddresses = state.savedAddresses.map(address => address._id === payload.address._id ? payload.address : address)
                }
            })
            .addCase(update_address.rejected, (state, { payload }) => {
                state.addressLoading = false
                state.errorMessage = payload?.message || 'Lỗi khi cập nhật địa chỉ'
            })
            .addCase(delete_address.fulfilled, (state, { payload }) => {
                state.addressLoading = false
                state.successMessage = payload.data?.message
                state.savedAddresses = state.savedAddresses.filter(address => address._id !== payload.addressId)
            })
            .addCase(delete_address.rejected, (state, { payload }) => {
                state.addressLoading = false
                state.errorMessage = payload?.message || 'Lỗi khi xóa địa chỉ'
            })
            .addCase(set_default_address.fulfilled, (state, { payload }) => {
                state.addressLoading = false
                state.successMessage = payload.message
                if (payload.address) {
                    state.savedAddresses = state.savedAddresses.map(address => ({ ...address, isDefault: address._id === payload.address._id }))
                }
            })
            .addCase(set_default_address.rejected, (state, { payload }) => {
                state.addressLoading = false
                state.errorMessage = payload?.message || 'Lỗi khi đặt địa chỉ mặc định'
            })
            .addCase(get_customer_dashboard_data.fulfilled, (state, { payload }) => {
                state.dashboardData = payload
            })
            .addCase(get_order_statuses.fulfilled, (state, { payload }) => {
                state.orderStatuses = {
                    deliveryStatuses: payload.deliveryStatuses || [],
                    paymentStatuses: payload.paymentStatuses || []
                }
            })
    }
})

export const { messageClear, resetPaymentStatus, clearLocationData, setCurrentOrder, clearPaymentIntent, clear_order_error } = orderReducer.actions
export default orderReducer.reducer
