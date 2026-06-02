import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

// Chat giữ lại theo mô hình một cửa hàng: admin/cửa hàng ↔ khách hàng.
// Một số endpoint backend vẫn giữ chữ "seller" để tương thích route cũ,
// nhưng không còn tài khoản seller hoặc chat admin-seller.
export const get_customers = createAsyncThunk(
    'chat/get_customers',
    async(shopId, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.get(`/chat/seller/get-customers/${shopId}`, { withCredentials: true });
            return fulfillWithValue(data);
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Lỗi lấy danh sách khách hàng' });
        }
    }
);

export const get_customer_message = createAsyncThunk(
    'chat/get_customer_message',
    async(customerId, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.get(`/chat/seller/get-customer-message/${customerId}`, { withCredentials: true });
            return fulfillWithValue(data);
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Lỗi lấy tin nhắn' });
        }
    }
);

export const send_message = createAsyncThunk(
    'chat/send_message',
    async(info, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.post('/chat/seller/send-message-to-customer', info, { withCredentials: true });
            return fulfillWithValue(data);
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: 'Lỗi gửi tin nhắn' });
        }
    }
);

export const chatReducer = createSlice({
    name: 'chat',
    initialState: {
        successMessage: '',
        errorMessage: '',
        customers: [],
        messages: [],
        activeCustomer: [],
        activeSeller: [],
        currentCustomer: {},
    },
    reducers: {
        messageClear: (state) => {
            state.errorMessage = '';
            state.successMessage = '';
        },
        updateMessage: (state, { payload }) => {
            state.messages = [...state.messages, payload];
        },
        updateSellers: (state, { payload }) => {
            // Tên reducer giữ lại để không phải đổi MainLayout; payload thực chất là admin/cửa hàng online.
            state.activeSeller = payload;
        },
        updateCustomer: (state, { payload }) => {
            state.activeCustomer = payload;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(get_customers.fulfilled, (state, { payload }) => {
                state.customers = payload.customers || [];
            })
            .addCase(get_customer_message.fulfilled, (state, { payload }) => {
                state.messages = payload.messages || [];
                state.currentCustomer = payload.currentCustomer || {};
            })
            .addCase(send_message.fulfilled, (state, { payload }) => {
                const tempCustomers = [...state.customers];
                let index = tempCustomers.findIndex(f => f.fdId === payload.message?.receverId);
                while (index > 0) {
                    const temp = tempCustomers[index];
                    tempCustomers[index] = tempCustomers[index - 1];
                    tempCustomers[index - 1] = temp;
                    index--;
                }
                state.customers = tempCustomers;
                if (payload.message) state.messages = [...state.messages, payload.message];
                state.successMessage = 'Gửi tin nhắn thành công';
            })
            .addMatcher(
                (action) => action.type.startsWith('chat/') && action.type.endsWith('/rejected'),
                (state, { payload }) => {
                    state.errorMessage = payload?.message || 'Có lỗi xảy ra với chat';
                }
            );
    }
});

export const { messageClear, updateMessage, updateSellers, updateCustomer } = chatReducer.actions;
export default chatReducer.reducer;
