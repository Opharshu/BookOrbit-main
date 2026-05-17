const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const { Bookmark, ReadingHistory, Download, Notification } = require('../models/index');

// GET /api/users/:id — public profile
router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id).select('-password -resetPasswordToken');
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, user });
});

// GET /api/users/me/bookmarks
router.get('/me/bookmarks', protect, async (req, res) => {
  const bookmarks = await Bookmark.find({ user: req.user._id })
    .populate({ path: 'book', select: 'title author coverImage averageRating slug category', populate: { path: 'category', select: 'name' } })
    .sort('-createdAt');
  res.json({ success: true, bookmarks });
});

// POST /api/users/me/bookmarks
router.post('/me/bookmarks', protect, async (req, res) => {
  const { bookId, note, page } = req.body;
  const existing = await Bookmark.findOne({ user: req.user._id, book: bookId });
  if (existing) {
    await existing.deleteOne();
    return res.json({ success: true, bookmarked: false, message: 'Bookmark removed' });
  }
  const bookmark = await Bookmark.create({ user: req.user._id, book: bookId, note, page });
  res.status(201).json({ success: true, bookmarked: true, bookmark });
});

// GET /api/users/me/reading-history
router.get('/me/reading-history', protect, async (req, res) => {
  const history = await ReadingHistory.find({ user: req.user._id })
    .populate('book', 'title author coverImage averageRating slug')
    .sort('-lastReadAt')
    .limit(20);
  res.json({ success: true, history });
});

// PUT /api/users/me/reading-progress
router.put('/me/reading-progress', protect, async (req, res) => {
  const { bookId, currentPage, totalPages, timeSpent } = req.body;
  const progress = totalPages ? Math.round((currentPage / totalPages) * 100) : 0;
  const justCompleted = progress >= 100;

  const history = await ReadingHistory.findOneAndUpdate(
    { user: req.user._id, book: bookId },
    {
      currentPage,
      totalPages,
      progressPercent: progress,
      lastReadAt: new Date(),
      $inc: { timeSpent: timeSpent || 0 },
      ...(justCompleted && { isCompleted: true, completedAt: new Date() })
    },
    { upsert: true, new: true }
  );

  // Update streak and orbit score
  const user = await User.findById(req.user._id);
  const today = new Date(); today.setHours(0,0,0,0);
  const lastRead = user.readerInfo?.lastReadDate ? new Date(user.readerInfo.lastReadDate) : null;
  if (lastRead) lastRead.setHours(0,0,0,0);

  const dayDiff = lastRead ? Math.floor((today - lastRead) / 86400000) : null;
  let streakUpdate = {};

  if (dayDiff === null || dayDiff > 1) {
    // New streak start
    streakUpdate = {
      'readerInfo.currentStreak': 1,
      'readerInfo.lastReadDate': new Date()
    };
  } else if (dayDiff === 1) {
    // Continued streak
    const newStreak = (user.readerInfo.currentStreak || 0) + 1;
    streakUpdate = {
      'readerInfo.currentStreak': newStreak,
      'readerInfo.lastReadDate': new Date(),
      ...(newStreak > (user.readerInfo.longestStreak || 0) && { 'readerInfo.longestStreak': newStreak })
    };
  } else {
    // Same day — just update lastReadDate
    streakUpdate = { 'readerInfo.lastReadDate': new Date() };
  }

  // Orbit score: +5 per reading session, +50 for completing a book
  let scoreGain = 2;
  if (justCompleted && !history.isCompleted) scoreGain += 50;

  await User.findByIdAndUpdate(req.user._id, {
    $inc: { 'readerInfo.orbitScore': scoreGain, 'readerInfo.booksRead': justCompleted && !history.isCompleted ? 1 : 0 },
    $set: streakUpdate
  });

  res.json({ success: true, history });
});

// GET /api/users/me/downloads
router.get('/me/downloads', protect, async (req, res) => {
  const downloads = await Download.find({ user: req.user._id })
    .populate('book', 'title author coverImage averageRating slug')
    .sort('-downloadedAt')
    .limit(50);
  res.json({ success: true, downloads });
});

// POST /api/users/follow/:publisherId
router.post('/follow/:publisherId', protect, async (req, res) => {
  if (req.params.publisherId === req.user._id.toString()) {
    return res.status(400).json({ success: false, message: "Can't follow yourself" });
  }

  const publisher = await User.findById(req.params.publisherId);
  if (!publisher || publisher.role !== 'publisher') {
    return res.status(404).json({ success: false, message: 'Publisher not found' });
  }

  const isFollowing = publisher.publisherInfo.followers.includes(req.user._id);

  if (isFollowing) {
    await User.findByIdAndUpdate(req.params.publisherId, {
      $pull: { 'publisherInfo.followers': req.user._id }
    });
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { 'readerInfo.following': req.params.publisherId }
    });
    res.json({ success: true, following: false, message: 'Unfollowed' });
  } else {
    await User.findByIdAndUpdate(req.params.publisherId, {
      $addToSet: { 'publisherInfo.followers': req.user._id }
    });
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { 'readerInfo.following': req.params.publisherId }
    });
    // Notify publisher
    await Notification.create({
      user: req.params.publisherId,
      type: 'follow',
      title: 'New Follower',
      message: `${req.user.name} started following you!`,
    });
    res.json({ success: true, following: true, message: 'Following' });
  }
});

// GET /api/users/me/notifications
router.get('/me/notifications', protect, async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort('-createdAt').limit(20);
  res.json({ success: true, notifications });
});

// PUT /api/users/me/notifications/read
router.put('/me/notifications/read', protect, async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ success: true });
});

module.exports = router;
