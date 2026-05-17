// ===== REVIEWS ROUTE =====
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { Review } = require('../models/index');
const Book = require('../models/Book');

// GET /api/reviews/book/:bookId
router.get('/book/:bookId', async (req, res) => {
  const reviews = await Review.find({ book: req.params.bookId, isHidden: false })
    .populate('user', 'name avatar')
    .sort('-createdAt')
    .limit(20);
  res.json({ success: true, reviews });
});

// POST /api/reviews
router.post('/', protect, async (req, res) => {
  const { book, rating, title, comment } = req.body;
  const existing = await Review.findOne({ book, user: req.user._id });
  if (existing) return res.status(400).json({ success: false, message: 'You already reviewed this book' });

  const review = await Review.create({ book, user: req.user._id, rating, title, comment });
  await review.populate('user', 'name avatar');
  res.status(201).json({ success: true, review });
});

// PUT /api/reviews/:id
router.put('/:id', protect, async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
  if (review.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  const updated = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true })
    .populate('user', 'name avatar');
  res.json({ success: true, review: updated });
});

// DELETE /api/reviews/:id
router.delete('/:id', protect, async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  await review.deleteOne();
  res.json({ success: true, message: 'Review deleted' });
});

module.exports = router;
