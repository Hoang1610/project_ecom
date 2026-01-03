import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import { defaultErrorHandler } from './middlewares/error.middleware'
import geminiRoute from './routes/gemini.route'
import userRoute from './routes/user.route'
import cors from 'cors'
import mediaRouter from './routes/media.route'
import staticRouter from './routes/static.route'
import productRoute from './routes/product.route'
import orderRoute from './routes/order.route'
import paymentRoute from './routes/payment.route'
import messageRoute from './routes/message.route'
import { generateGeminiReply } from './controllers/gemini.controller'
import databaseService from './services/database.service'
import Message from './models/schema/message.shema'
const app = express()
const httpServer = createServer(app)
const port = 3000
app.use(
  cors({
    origin: 'http://localhost:5173', // Chỉ cho phép Frontend này gọi tới
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true // Cho phép gửi cookie/auth headers nếu cần
  })
)

const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
})

const adminSocketIds = new Set<string>()

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`)

  // Theo dõi Admin online
  socket.on('register_admin', () => {
    adminSocketIds.add(socket.id)
  })

  socket.on('new_order', (data) => {
    io.emit('order', data)
  })
  socket.on('order_change', (data) => {
    io.emit('order_update', data)
  })
  // Handle chat messages
  socket.on('new_message', async (data) => {
    io.emit('new_message', data) // Broadcast cho Admin

    // Nếu người gửi không phải admin VÀ không có admin nào online -> AI trả lời
    if (data.sender_id !== 'admin' && adminSocketIds.size === 0) {
      io.emit('ai_generating', { receiver_id: data.sender_id })
      try {
        const aiResponse = await generateGeminiReply(data.text)

        const aiMessage = {
          receiver_id: data.sender_id,
          text: aiResponse.text,
          product_recommendations: aiResponse.products
        }

        // Lưu tin nhắn AI vào DB
        await databaseService.message().insertOne(new Message(aiMessage))

        // Gửi lại cho User
        io.emit('new_message', aiMessage)
      } catch (error) {
        console.error('AI Auto-reply error:', error)
      }
    }
  })
  socket.on('disconnect', () => {
    adminSocketIds.delete(socket.id) // Xóa Admin khỏi danh sách khi disconnect
    console.log(`User disconnected: ${socket.id}`)
  })
})

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.get('/', (req, res) => {
  res.send('Hello World!')
})
app.use('', geminiRoute)
app.use('', userRoute)
app.use('', productRoute)
app.use('', orderRoute)
app.use('', paymentRoute)
app.use('', messageRoute)
app.use('/media', mediaRouter)
app.use('/static', staticRouter)
app.use(defaultErrorHandler)
httpServer.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
