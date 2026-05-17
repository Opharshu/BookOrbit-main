const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Book = require('../models/Book');
const { Report, Download, Review } = require('../models/index');

// All admin routes require authentication and admin role
router.use(protect, authorize('admin'));

// GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  const [totalUsers, totalBooks, totalDownloads, totalReports, pendingBooks, pendingReports] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Book.countDocuments({ isActive: true }),
    Download.countDocuments(),
    Report.countDocuments(),
    Book.countDocuments({ status: 'pending' }),
    Report.countDocuments({ status: 'pending' })
  ]);

  // Recent registrations (last 7 days)
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const newUsers = await User.countDocuments({ createdAt: { $gte: weekAgo } });
  const newBooks = await Book.countDocuments({ createdAt: { $gte: weekAgo } });

  // Top books by downloads
  const topBooks = await Book.find({ status: 'approved' })
    .sort('-downloads').limit(5)
    .select('title author downloads averageRating coverImage');

  res.json({
    success: true,
    stats: { totalUsers, totalBooks, totalDownloads, totalReports, pendingBooks, pendingReports, newUsers, newBooks },
    topBooks
  });
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  const { page = 1, limit = 20, role, search, isActive } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } }
  ];
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .select('-password')
    .sort('-createdAt')
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  res.json({ success: true, total, users });
});

// PUT /api/admin/users/:id
router.put('/users/:id', async (req, res) => {
  const { isActive, role, 'publisherInfo.isVerified': isVerified } = req.body;
  const updates = {};
  if (isActive !== undefined) updates.isActive = isActive;
  if (role) updates.role = role;
  if (isVerified !== undefined) {
    updates['publisherInfo.isVerified'] = isVerified;
    if (isVerified) updates['publisherInfo.verificationDate'] = new Date();
  }

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
  res.json({ success: true, user });
});

// GET /api/admin/books
router.get('/books', async (req, res) => {
  const { page = 1, limit = 20, status, search } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (search) filter.$or = [
    { title: { $regex: search, $options: 'i' } },
    { author: { $regex: search, $options: 'i' } }
  ];

  const total = await Book.countDocuments(filter);
  const books = await Book.find(filter)
    .populate('publisher', 'name email')
    .populate('category', 'name')
    .sort('-createdAt')
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  res.json({ success: true, total, books });
});

// PUT /api/admin/books/:id/status
router.put('/books/:id/status', async (req, res) => {
  const { status, moderationNotes, isFeatured, isTrending } = req.body;
  const updates = {};
  if (status) updates.status = status;
  if (moderationNotes) updates.moderationNotes = moderationNotes;
  if (isFeatured !== undefined) updates.isFeatured = isFeatured;
  if (isTrending !== undefined) updates.isTrending = isTrending;

  const book = await Book.findByIdAndUpdate(req.params.id, updates, { new: true });
  res.json({ success: true, book });
});

// GET /api/admin/reports
router.get('/reports', async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const total = await Report.countDocuments(filter);
  const reports = await Report.find(filter)
    .populate('reporter', 'name email')
    .populate('book', 'title coverImage')
    .sort('-createdAt')
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  res.json({ success: true, total, reports });
});

// PUT /api/admin/reports/:id
router.put('/reports/:id', async (req, res) => {
  const { status, adminNotes } = req.body;
  const report = await Report.findByIdAndUpdate(
    req.params.id,
    { status, adminNotes, resolvedBy: req.user._id, resolvedAt: new Date() },
    { new: true }
  );
  res.json({ success: true, report });
});

// GET /api/admin/analytics — growth charts data
router.get('/analytics', async (req, res) => {
  const months = 6;
  const chartData = [];

  for (let i = months - 1; i >= 0; i--) {
    const start = new Date();
    start.setMonth(start.getMonth() - i);
    start.setDate(1); start.setHours(0,0,0,0);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    const [users, books, downloads] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: start, $lt: end } }),
      Book.countDocuments({ createdAt: { $gte: start, $lt: end } }),
      Download.countDocuments({ createdAt: { $gte: start, $lt: end } }),
    ]);

    chartData.push({
      month: start.toLocaleString('default', { month: 'short', year: '2-digit' }),
      users, books, downloads
    });
  }

  // Role distribution
  const [readers, publishers, admins] = await Promise.all([
    User.countDocuments({ role: 'reader' }),
    User.countDocuments({ role: 'publisher' }),
    User.countDocuments({ role: 'admin' }),
  ]);

  // Category distribution
  const categoryStats = await Book.aggregate([
    { $match: { status: 'approved' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 6 },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
    { $project: { name: { $arrayElemAt: ['$cat.name', 0] }, count: 1 } }
  ]);

  res.json({
    success: true,
    chartData,
    userRoles: { readers, publishers, admins },
    categoryStats: categoryStats.map(c => ({ name: c.name || 'Unknown', count: c.count }))
  });
});

module.exports = router;
