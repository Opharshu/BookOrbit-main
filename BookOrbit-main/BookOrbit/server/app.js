require('dotenv').config()
require('express-async-errors')

const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const compression = require('compression')
const mongoSanitize = require('express-mongo-sanitize')
const rateLimit = require('express-rate-limit')
const hpp = require('hpp')

const connectDB = require('./config/db')
const errorHandler = require('./middleware/errorHandler')
const notFound = require('./middleware/notFound')

// Route imports
const authRoutes = require('./routes/auth')
const bookRoutes = require('./routes/books')
const userRoutes = require('./routes/users')
const reviewRoutes = require('./routes/reviews')
const categoryRoutes = require('./routes/categories')
const searchRoutes = require('./routes/search')
const uploadRoutes = require('./routes/uploads')
const analyticsRoutes = require('./routes/analytics')
const adminRoutes = require('./routes/admin')
const recommendationRoutes = require('./routes/recommendations')
const reportRoutes = require('./routes/reports')

const app = express()
connectDB()

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))

app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:5173',
    process.env.ADMIN_URL || 'http://localhost:5174'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5000, message: { success: false, message: 'Too many requests' } })
app.use('/api/', limiter)

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 1000, message: { success: false, message: 'Too many auth attempts' } })

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(mongoSanitize())
app.use(hpp())
app.use(compression())

if (process.env.NODE_ENV === 'development') app.use(morgan('dev'))

app.get('/health', (req, res) => res.json({ status: 'ok', message: 'Book Orbit API running 🚀', timestamp: new Date().toISOString() }))

app.use('/api/auth', authLimiter, authRoutes)
app.use('/api/books', bookRoutes)
app.use('/api/users', userRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/search', searchRoutes)
app.use('/api/uploads', uploadRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/recommendations', recommendationRoutes)
app.use('/api/reports', reportRoutes)
app.use('/uploads', express.static('uploads'))

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000
const server = app.listen(PORT, () => {
  console.log(`\n🚀 Book Orbit Server running on port ${PORT}`)
  console.log(`📚 Environment: ${process.env.NODE_ENV}`)
})

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message)
  server.close(() => process.exit(1))
})

module.exports = app
