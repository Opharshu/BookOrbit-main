const express = require('express')
const router = express.Router()
const {
  getBooks, getBook, createBook, updateBook, deleteBook,
  downloadBook, getPublisherBooks, getMyBooks, startReading
} = require('../controllers/bookController')
const { protect, authorize, optionalAuth } = require('../middleware/auth')
const { coverUpload, bookFileUpload } = require('../config/cloudinary')
const multer = require('multer')

// For book creation with both cover + file, we use separate upload endpoints
// and pass URLs in the body (recommended flow for large files)
router.get('/', optionalAuth, getBooks)
router.get('/my-books', protect, authorize('publisher', 'admin'), getMyBooks)
router.get('/publisher/:publisherId', getPublisherBooks)
router.get('/:id', optionalAuth, getBook)

router.post('/', protect, authorize('publisher', 'admin'), createBook)
router.put('/:id', protect, authorize('publisher', 'admin'), updateBook)
router.delete('/:id', protect, authorize('publisher', 'admin'), deleteBook)
router.post('/:id/download', protect, downloadBook)
router.post('/:id/read', protect, startReading)

module.exports = router
