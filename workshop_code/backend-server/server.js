const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
const cookieParser = require('cookie-parser')
const dotenv = require('dotenv')
const path = require('path')
const http = require('http')
const socket = require('socket.io')
const { dbConnect } = require('./utils/db')

dotenv.config()

const app = express()
const server = http.createServer(app)

const BACKEND_PORT = process.env.PORT || process.env.BACKEND_PORT || 5000
const USER_PORT = process.env.USER_PORT || 3000
const ADMIN_PORT = process.env.ADMIN_PORT || 3001

// Port map rõ ràng:
// - backend-server: API + Socket.IO => BACKEND_PORT/PORT, mặc định 5000
// - frontend-user: website khách hàng => USER_PORT, mặc định 3000
// - frontend-dashboard: admin dashboard => ADMIN_PORT, mặc định 3001
const CLIENT_URL = process.env.CLIENT_URL || `http://localhost:${USER_PORT}`
const DASHBOARD_URL = process.env.DASHBOARD_URL || `http://localhost:${ADMIN_PORT}`
const allowedOrigins = Array.from(new Set([
    CLIENT_URL,
    DASHBOARD_URL,
    `http://127.0.0.1:${USER_PORT}`,
    `http://127.0.0.1:${ADMIN_PORT}`
]))

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
        return callback(new Error(`CORS blocked for origin: ${origin}`))
    },
    credentials: true
}

app.use(cors(corsOptions))

const io = socket(server, {
    cors: corsOptions
})

let allCustomer = []
let allAdmin = []

const addCustomer = (customerId, socketId, userInfo = {}) => {
    if (!customerId) return
    const existing = allCustomer.find(u => u.customerId === customerId)
    if (existing) {
        existing.socketId = socketId
        existing.userInfo = userInfo
        return
    }
    allCustomer.push({ customerId, socketId, userInfo })
}

const addAdmin = (adminInfo = {}, socketId) => {
    const adminId = String(adminInfo._id || adminInfo.id || 'shop-admin')
    const safeAdminInfo = { ...adminInfo }
    delete safeAdminInfo.email
    delete safeAdminInfo.password

    const existing = allAdmin.find(u => u.adminId === adminId)
    if (existing) {
        existing.socketId = socketId
        existing.userInfo = safeAdminInfo
        return
    }
    allAdmin.push({ adminId, socketId, userInfo: safeAdminInfo })
}

const findCustomer = (customerId) => allCustomer.find(c => String(c.customerId) === String(customerId))
const findAdmin = (adminId) => {
    if (adminId) {
        const matched = allAdmin.find(a => String(a.adminId) === String(adminId))
        if (matched) return matched
    }
    return allAdmin[0]
}

const removeSocket = (socketId) => {
    allCustomer = allCustomer.filter(c => c.socketId !== socketId)
    allAdmin = allAdmin.filter(a => a.socketId !== socketId)
}

const emitActiveShop = () => {
    // Giữ tên event activeSeller để frontend cũ không vỡ, nhưng dữ liệu là admin/cửa hàng.
    io.emit('activeSeller', allAdmin.map(admin => ({
        sellerId: admin.adminId,
        adminId: admin.adminId,
        socketId: admin.socketId,
        userInfo: admin.userInfo
    })))
    io.emit('activeCustomer', allCustomer)
}

io.on('connection', (soc) => {
    soc.on('add_user', (customerId, userInfo) => {
        addCustomer(customerId, soc.id, userInfo)
        emitActiveShop()
    })

    soc.on('add_admin', (adminInfo) => {
        addAdmin(adminInfo, soc.id)
        emitActiveShop()
    })

    // Tương thích với frontend cũ: seller hiện được hiểu là admin/cửa hàng.
    soc.on('add_seller', (sellerId, userInfo) => {
        addAdmin({ ...(userInfo || {}), _id: sellerId }, soc.id)
        emitActiveShop()
    })

    soc.on('send_customer_message', (msg) => {
        const receiver = findAdmin(msg.receverId || msg.receiverId)
        if (receiver) {
            soc.to(receiver.socketId).emit('customer_message', msg)
        }
    })

    soc.on('send_seller_message', (msg) => {
        const customer = findCustomer(msg.receverId || msg.receiverId)
        if (customer) {
            soc.to(customer.socketId).emit('seller_message', msg)
        }
    })

    soc.on('disconnect', () => {
        removeSocket(soc.id)
        emitActiveShop()
    })
})

app.use(bodyParser.json({ limit: '50mb' }))
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }))
app.use(cookieParser())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use('/public', express.static(path.join(__dirname, 'public')))

app.use('/api/home', require('./routes/home/homeRoutes'))
app.use('/api', require('./routes/authRoutes'))
app.use('/api', require('./routes/order/orderRoutes'))
app.use('/api', require('./routes/home/cardRoutes'))
app.use('/api', require('./routes/dashboard/categoryRoutes'))
app.use('/api', require('./routes/dashboard/productRoutes'))
app.use('/api', require('./routes/home/customerAuthRoutes'))
app.use('/api', require('./routes/chatRoutes'))
app.use('/api', require('./routes/dashboard/dashboardRoutes'))
app.use('/api/order', require('./routes/order/shippingAddressRoutes'))
app.use('/api/order', require('./routes/order/shippingFeeRoutes'))

app.get('/', (req, res) => res.send('Clothing store API is running'))

const port = BACKEND_PORT
dbConnect()
server.listen(port, () => {
    console.log(`Backend API + Socket.IO: http://localhost:${port}`)
    console.log(`User website allowed: ${CLIENT_URL}`)
    console.log(`Admin dashboard allowed: ${DASHBOARD_URL}`)
})
