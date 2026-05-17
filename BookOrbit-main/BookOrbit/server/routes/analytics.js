const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middleware/auth')
const Book = require('../models/Book')
const { Download } = require('../models/index')

// GET /api/analytics/publisher
router.get('/publisher', protect, authorize('publisher', 'admin'), async (req, res) => {
  const publisherId = req.user._id

  const books = await Book.find({ publisher: publisherId })
    .select('title downloads views readCount averageRating ratingsCount coverImage status createdAt')

  const totalDownloads = books.reduce((sum, b) => sum + b.downloads, 0)
  const totalViews = books.reduce((sum, b) => sum + b.views, 0)
  const totalReads = books.reduce((sum, b) => sum + b.readCount, 0)

  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

  const downloadsByMonth = await Download.aggregate([
    { $match: { book: { $in: books.map(b => b._id) }, downloadedAt: { $gte: sixMonthsAgo } } },
    { $group: { _id: { year: { $year: '$downloadedAt' }, month: { $month: '$downloadedAt' } }, count: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ])

  res.json({
    success: true,
    stats: { totalDownloads, totalViews, totalReads, totalBooks: books.length },
    books,
    downloadsByMonth
  })
})

module.exports = router
