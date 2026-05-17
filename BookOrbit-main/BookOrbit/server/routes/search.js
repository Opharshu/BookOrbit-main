const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// GET /api/search?q=...&category=...&language=...&sort=...
router.get('/', async (req, res) => {
  const { q, category, language, sort = '-createdAt', page = 1, limit = 12, minRating } = req.query;

  const filter = { status: 'approved', isActive: true };

  if (q) {
    filter.$text = { $search: q };
  }
  if (category) filter.category = category;
  if (language) filter.language = { $regex: language, $options: 'i' };
  if (minRating) filter.averageRating = { $gte: parseFloat(minRating) };

  const total = await Book.countDocuments(filter);
  const books = await Book.find(
    filter,
    q ? { score: { $meta: 'textScore' } } : {}
  )
    .populate('publisher', 'name publisherInfo.publisherName')
    .populate('category', 'name slug color')
    .select('-fileUrl -filePublicId')
    .sort(q ? { score: { $meta: 'textScore' } } : sort)
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  res.json({
    success: true,
    query: q,
    count: books.length,
    total,
    pages: Math.ceil(total / limit),
    books
  });
});

// GET /api/search/suggestions?q=...
router.get('/suggestions', async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return res.json({ success: true, suggestions: [] });

  const books = await Book.find({
    status: 'approved',
    isActive: true,
    title: { $regex: q, $options: 'i' }
  })
    .select('title author coverImage slug')
    .limit(8);

  res.json({ success: true, suggestions: books });
});

module.exports = router;
