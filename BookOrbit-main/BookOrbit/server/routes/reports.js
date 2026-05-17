// ===== REPORTS ROUTE =====
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { Report } = require('../models/index');
const Book = require('../models/Book');

// POST /api/reports — Submit a book report
router.post('/', protect, async (req, res) => {
  const { bookId, type, description } = req.body;

  if (!bookId || !type || !description) {
    return res.status(400).json({ success: false, message: 'bookId, type, and description are required' });
  }

  const validTypes = ['copyright', 'spam', 'inappropriate', 'malware', 'other'];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ success: false, message: `type must be one of: ${validTypes.join(', ')}` });
  }

  if (description.length > 1000) {
    return res.status(400).json({ success: false, message: 'Description must be under 1000 characters' });
  }

  // Verify book exists
  const book = await Book.findById(bookId).select('_id reportCount');
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

  // Prevent duplicate reports from same user for same book
  const existing = await Report.findOne({ reporter: req.user._id, book: bookId });
  if (existing) {
    return res.status(400).json({ success: false, message: 'You have already reported this book' });
  }

  const report = await Report.create({
    reporter: req.user._id,
    book: bookId,
    type,
    description,
    status: 'pending',
  });

  // Increment book report count
  await Book.findByIdAndUpdate(bookId, { $inc: { reportCount: 1 } });

  res.status(201).json({ success: true, message: 'Report submitted. Our team will review it.', report });
});

// GET /api/reports/my — Get current user's submitted reports
router.get('/my', protect, async (req, res) => {
  const reports = await Report.find({ reporter: req.user._id })
    .populate('book', 'title coverImage slug')
    .sort('-createdAt')
    .limit(20);
  res.json({ success: true, reports });
});

module.exports = router;
