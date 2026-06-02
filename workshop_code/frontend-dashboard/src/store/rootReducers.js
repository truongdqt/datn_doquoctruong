import OrderReducer from './Reducers/OrderReducer'
import authReducer from './Reducers/authReducer'
import bannerReducer from './Reducers/bannerReducer'
import categoryReducer from './Reducers/categoryReducer'
import chatReducer from './Reducers/chatReducer'
import dashboardReducer from './Reducers/dashboardReducer'
import productReducer from './Reducers/productReducer'
import adminAccountReducer from './Reducers/adminAccountReducer'

const rootReducer = {
    auth: authReducer,
    category: categoryReducer,
    product: productReducer,
    chat: chatReducer,
    order: OrderReducer,
    dashboard: dashboardReducer,
    banner: bannerReducer,
    adminAccounts: adminAccountReducer
}

export default rootReducer
