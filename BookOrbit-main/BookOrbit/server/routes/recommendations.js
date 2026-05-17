const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Book = require('../models/Book');
const { ReadingHistory, Download } = require('../models/index');

// GET /api/recommendations
router.get('/', protect, async (req, res) => {
  const history = await ReadingHistory.find({ user: req.user._id })
    .populate('book', 'category genre')
    .sort('-lastReadAt').limit(10);

  const categoryIds = [...new Set(history.map(h => h.book?.category?.toString()).filter(Boolean))];
  const readBookIds = history.map(h => h.book?._id).filter(Boolean);

  const filter = { status: 'approved', isActive: true, _id: { $nin: readBookIds } };
  if (categoryIds.length > 0) filter.category = { $in: categoryIds };

  let recs = await Book.find(filter)
    .populate('category', 'name slug color')
    .populate('publisher', 'name publisherInfo.publisherName')
    .select('-fileUrl').sort('-averageRating -downloads').limit(12);

  if (recs.length < 6) {
    const more = await Book.find({ status: 'approved', isActive: true, _id: { $nin: readBookIds } })
      .populate('category', 'name slug color')
      .populate('publisher', 'name publisherInfo.publisherName')
      .select('-fileUrl').sort('-downloads').limit(12);
    recs = [...recs, ...more.filter(b => !recs.find(r => r._id.equals(b._id)))].slice(0, 12);
  }

  res.json({ success: true, recommendations: recs });
});

module.exports = router;
