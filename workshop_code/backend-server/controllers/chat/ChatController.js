const mongoose = require('mongoose')
const adminModel = require('../../models/adminModel')
const customerModel = require('../../models/customerModel')
const sellerCustomerModel = require('../../models/chat/sellerCustomerModel')
const sellerCustomerMessage = require('../../models/chat/sellerCustomerMessage')
const { responseReturn } = require('../../utils/response')

const STORE_NAME = process.env.SHOP_NAME || 'Cửa hàng thời trang'

class ChatController {
    toObjectId = (id) => {
        if (!id || !mongoose.Types.ObjectId.isValid(String(id))) return null
        return new mongoose.Types.ObjectId(String(id))
    }

    getShopAdmin = async (candidateId = '') => {
        if (candidateId && mongoose.Types.ObjectId.isValid(String(candidateId))) {
            const matched = await adminModel.findById(candidateId).select('-password')
            if (matched) return matched
        }
        return await adminModel.findOne({ role: 'admin' }).select('-password')
    }

    ensureChatList = async (myId) => {
        const id = String(myId)
        let list = await sellerCustomerModel.findOne({ myId: id })
        if (!list) {
            list = await sellerCustomerModel.create({ myId: id, myFriends: [] })
        }
        return list
    }

    addFriend = async (ownerId, friend) => {
        const owner = await this.ensureChatList(ownerId)
        const exists = owner.myFriends.some(item => String(item.fdId) === String(friend.fdId))
        if (!exists) {
            owner.myFriends.unshift(friend)
            await sellerCustomerModel.updateOne({ myId: String(ownerId) }, { myFriends: owner.myFriends })
        }
        return owner.myFriends.find(item => String(item.fdId) === String(friend.fdId)) || friend
    }

    moveFriendToTop = async (ownerId, friendId) => {
        const owner = await this.ensureChatList(ownerId)
        const index = owner.myFriends.findIndex(item => String(item.fdId) === String(friendId))
        if (index > 0) {
            const [friend] = owner.myFriends.splice(index, 1)
            owner.myFriends.unshift(friend)
            await sellerCustomerModel.updateOne({ myId: String(ownerId) }, { myFriends: owner.myFriends })
        }
    }

    getMessages = async (senderId, receiverId) => {
        const senderObjectId = this.toObjectId(senderId)
        const receiverObjectId = this.toObjectId(receiverId)
        if (!senderObjectId || !receiverObjectId) return []

        return await sellerCustomerMessage.find({
            $or: [
                { senderId: senderObjectId, receverId: receiverObjectId },
                { senderId: receiverObjectId, receverId: senderObjectId }
            ]
        }).sort({ createdAt: 1 })
    }

    /**
     * Customer mở chat với cửa hàng. Tên route cũ vẫn dùng seller để tương thích frontend.
     */
    add_customer_friend = async (req, res) => {
        const { sellerId = '', userId } = req.body

        try {
            const shop = await this.getShopAdmin(sellerId)
            const customer = await customerModel.findById(userId)

            if (!shop || !customer) {
                return responseReturn(res, 404, { error: 'Không tìm thấy khách hàng hoặc tài khoản quản trị cửa hàng' })
            }

            const shopId = String(shop._id)
            const customerId = String(customer._id)

            const currentFd = await this.addFriend(customerId, {
                fdId: shopId,
                name: shop.name || STORE_NAME,
                image: shop.image || '',
                role: 'shop'
            })

            await this.addFriend(shopId, {
                fdId: customerId,
                name: customer.name,
                image: customer.image?.url || '',
                role: 'customer'
            })

            const MyFriends = await this.ensureChatList(customerId)
            const messages = await this.getMessages(customerId, shopId)

            responseReturn(res, 200, {
                MyFriends: MyFriends.myFriends,
                currentFd,
                messages
            })
        } catch (error) {
            console.log(error)
            responseReturn(res, 500, { error: error.message })
        }
    }

    customer_message_add = async (req, res) => {
        const { userId, sellerId = '', text, name, file } = req.body

        try {
            const shop = await this.getShopAdmin(sellerId)
            const customer = await customerModel.findById(userId)

            if (!shop || !customer) {
                return responseReturn(res, 404, { error: 'Không tìm thấy đoạn chat cửa hàng' })
            }

            const message = await sellerCustomerMessage.create({
                senderId: customer._id,
                senderName: name || customer.name,
                receverId: shop._id,
                message: text || (file ? 'Đã gửi tệp đính kèm' : ''),
                file: file || ''
            })

            await this.addFriend(customer._id, {
                fdId: String(shop._id),
                name: shop.name || STORE_NAME,
                image: shop.image || '',
                role: 'shop'
            })
            await this.addFriend(shop._id, {
                fdId: String(customer._id),
                name: customer.name,
                image: customer.image?.url || '',
                role: 'customer'
            })
            await this.moveFriendToTop(customer._id, shop._id)
            await this.moveFriendToTop(shop._id, customer._id)

            responseReturn(res, 201, { message })
        } catch (error) {
            console.log(error)
            responseReturn(res, 500, { error: error.message })
        }
    }

    get_customers = async (req, res) => {
        const { sellerId } = req.params
        try {
            const shop = await this.getShopAdmin(req.id || sellerId)
            if (!shop) return responseReturn(res, 404, { error: 'Không tìm thấy tài khoản quản trị cửa hàng' })

            const data = await this.ensureChatList(shop._id)
            responseReturn(res, 200, { customers: data.myFriends })
        } catch (error) {
            console.log(error)
            responseReturn(res, 500, { error: error.message })
        }
    }

    get_customers_seller_message = async (req, res) => {
        const { customerId } = req.params
        const { id } = req

        try {
            const shop = await this.getShopAdmin(id)
            const customer = await customerModel.findById(customerId)
            if (!shop || !customer) return responseReturn(res, 404, { error: 'Không tìm thấy đoạn chat' })

            const messages = await this.getMessages(customer._id, shop._id)
            responseReturn(res, 200, { messages, currentCustomer: customer })
        } catch (error) {
            console.log(error)
            responseReturn(res, 500, { error: error.message })
        }
    }

    seller_message_add = async (req, res) => {
        const { senderId, receverId, text, name, file } = req.body
        try {
            const shop = await this.getShopAdmin(req.id || senderId)
            const customer = await customerModel.findById(receverId)
            if (!shop || !customer) return responseReturn(res, 404, { error: 'Không tìm thấy khách hàng hoặc cửa hàng' })

            const message = await sellerCustomerMessage.create({
                senderId: shop._id,
                senderName: name || shop.name || STORE_NAME,
                receverId: customer._id,
                message: text || (file ? 'Đã gửi tệp đính kèm' : ''),
                file: file || ''
            })

            await this.addFriend(shop._id, {
                fdId: String(customer._id),
                name: customer.name,
                image: customer.image?.url || '',
                role: 'customer'
            })
            await this.addFriend(customer._id, {
                fdId: String(shop._id),
                name: shop.name || STORE_NAME,
                image: shop.image || '',
                role: 'shop'
            })
            await this.moveFriendToTop(shop._id, customer._id)
            await this.moveFriendToTop(customer._id, shop._id)

            responseReturn(res, 201, { message })
        } catch (error) {
            console.log(error)
            responseReturn(res, 500, { error: error.message })
        }
    }

    search_sellers = async (req, res) => {
        try {
            const searchValue = req.query.searchValue || req.query.query || ''
            const query = { role: 'admin' }
            if (searchValue) {
                query.$or = [
                    { name: { $regex: searchValue, $options: 'i' } },
                    { email: { $regex: searchValue, $options: 'i' } }
                ]
            }

            const admins = await adminModel.find(query).select('-password').limit(10)
            const sellers = admins.map(admin => ({
                _id: admin._id,
                name: admin.name || STORE_NAME,
                image: admin.image || '',
                shopInfo: { shopName: STORE_NAME },
                role: 'shop'
            }))

            responseReturn(res, 200, { sellers })
        } catch (error) {
            console.log(error)
            responseReturn(res, 500, { error: error.message })
        }
    }

    // Các API chat admin-seller cũ đã bỏ vì dự án đã chuyển sang mô hình 1 cửa hàng.
    get_sellers = async (req, res) => responseReturn(res, 200, { sellers: [] })
    seller_admin_message_insert = async (req, res) => responseReturn(res, 410, { error: 'Chat admin-seller đã được lược bỏ trong mô hình 1 cửa hàng' })
    get_admin_messages = async (req, res) => responseReturn(res, 200, { messages: [] })
    get_seller_messages = async (req, res) => responseReturn(res, 200, { messages: [] })
}

module.exports = new ChatController()
