const mongoose = require('mongoose');

// ========== CATEGORY ==========
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, unique: true },
  description: String,
  icon: String,
  color: { type: String, default: '#6366f1' },
  coverImage: String,
  bookCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

categorySchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, '-');
  }
  next();
});

// ========== REVIEW ==========
const reviewSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, maxlength: 100 },
  comment: { type: String, maxlength: 1000 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isVerifiedRead: { type: Boolean, default: false },
  isHidden: { type: Boolean, default: false },
}, { timestamps: true });

reviewSchema.index({ book: 1, user: 1 }, { unique: true });
reviewSchema.index({ book: 1, createdAt: -1 });

// Update book average rating after review save/delete
reviewSchema.post('save', async function() {
  await updateBookRating(this.book);
});

reviewSchema.post('remove', async function() {
  await updateBookRating(this.book);
});

async function updateBookRating(bookId) {
  const Book = mongoose.model('Book');
  const result = await mongoose.model('Review').aggregate([
    { $match: { book: bookId } },
    { $group: { _id: '$book', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  if (result.length > 0) {
    await Book.findByIdAndUpdate(bookId, {
      averageRating: Math.round(result[0].avg * 10) / 10,
      ratingsCount: result[0].count
    });
  } else {
    await Book.findByIdAndUpdate(bookId, { averageRating: 0, ratingsCount: 0 });
  }
}

// ========== BOOKMARK ==========
const bookmarkSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  note: { type: String, maxlength: 500 },
  page: Number,
  collection: { type: String, default: 'default' },
}, { timestamps: true });

bookmarkSchema.index({ user: 1, book: 1 }, { unique: true });
bookmarkSchema.index({ user: 1, createdAt: -1 });

// ========== DOWNLOAD ==========
const downloadSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  downloadedAt: { type: Date, default: Date.now },
  ipAddress: String,
}, { timestamps: true });

downloadSchema.index({ user: 1, book: 1 });
downloadSchema.index({ book: 1 });
downloadSchema.index({ downloadedAt: -1 });

// ========== READING HISTORY ==========
const readingHistorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  currentPage: { type: Number, default: 0 },
  totalPages: Number,
  progressPercent: { type: Number, default: 0, min: 0, max: 100 },
  timeSpent: { type: Number, default: 0 }, // seconds
  lastReadAt: { type: Date, default: Date.now },
  isCompleted: { type: Boolean, default: false },
  completedAt: Date,
  sessions: [{
    startedAt: Date,
    endedAt: Date,
    duration: Number // seconds
  }]
}, { timestamps: true });

readingHistorySchema.index({ user: 1, book: 1 }, { unique: true });
readingHistorySchema.index({ user: 1, lastReadAt: -1 });

// ========== REPORT ==========
const reportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: {
    type: String,
    enum: ['copyright', 'spam', 'inappropriate', 'malware', 'other'],
    required: true
  },
  description: { type: String, required: true, maxlength: 1000 },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'resolved', 'dismissed'],
    default: 'pending'
  },
  adminNotes: String,
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: Date,
}, { timestamps: true });

reportSchema.index({ status: 1 });
reportSchema.index({ reporter: 1 });

// ========== PUBLISHER ANALYTICS ==========
const publisherAnalyticsSchema = new mongoose.Schema({
  publisher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  totalViews: { type: Number, default: 0 },
  totalDownloads: { type: Number, default: 0 },
  totalReads: { type: Number, default: 0 },
  newFollowers: { type: Number, default: 0 },
  bookStats: [{
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
    views: { type: Number, default: 0 },
    downloads: { type: Number, default: 0 },
    reads: { type: Number, default: 0 },
  }]
}, { timestamps: true });

publisherAnalyticsSchema.index({ publisher: 1, date: -1 });

// ========== NOTIFICATION ==========
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['new_book', 'review', 'follow', 'download', 'system', 'recommendation'],
    required: true
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  link: String,
  isRead: { type: Boolean, default: false },
  data: mongoose.Schema.Types.Mixed,
}, { timestamps: true });

notificationSchema.index({ user: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

module.exports = {
  Category: mongoose.model('Category', categorySchema),
  Review: mongoose.model('Review', reviewSchema),
  Bookmark: mongoose.model('Bookmark', bookmarkSchema),
  Download: mongoose.model('Download', downloadSchema),
  ReadingHistory: mongoose.model('ReadingHistory', readingHistorySchema),
  Report: mongoose.model('Report', reportSchema),
  PublisherAnalytics: mongoose.model('PublisherAnalytics', publisherAnalyticsSchema),
  Notification: mongoose.model('Notification', notificationSchema),
};
