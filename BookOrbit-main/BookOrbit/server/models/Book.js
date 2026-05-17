const mongoose = require('mongoose');
const slugify = require('slugify');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  slug: { type: String, unique: true },
  author: {
    type: String,
    required: [true, 'Author name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  publisher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  genre: [String],
  tags: [String],
  language: {
    type: String,
    default: 'English'
  },
  isbn: String,
  publishedYear: Number,
  pages: Number,
  // Files
  coverImage: {
    type: String,
    default: ''
  },
  coverPublicId: String,
  fileUrl: {
    type: String,
    required: [true, 'Book file is required']
  },
  filePublicId: String,
  fileType: {
    type: String,
    enum: ['pdf', 'epub'],
    default: 'pdf'
  },
  fileSize: Number, // in bytes
  // Stats
  downloads: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  readCount: { type: Number, default: 0 },
  // Ratings
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  ratingsCount: { type: Number, default: 0 },
  // License
  licenseType: {
    type: String,
    enum: ['free', 'creative-commons', 'open-source', 'all-rights-reserved'],
    default: 'free'
  },
  // Status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'draft'],
    default: 'pending'
  },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  // AI-generated content
  aiSummary: String,
  aiKeywords: [String],
  // Moderation
  reportCount: { type: Number, default: 0 },
  moderationNotes: String,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
bookSchema.index({ title: 'text', author: 'text', description: 'text', tags: 'text' });
bookSchema.index({ status: 1, isActive: 1 });
bookSchema.index({ category: 1 });
bookSchema.index({ publisher: 1 });
bookSchema.index({ averageRating: -1 });
bookSchema.index({ downloads: -1 });
bookSchema.index({ createdAt: -1 });
bookSchema.index({ isFeatured: 1 });
bookSchema.index({ isTrending: 1 });

// Generate slug before saving
bookSchema.pre('save', async function(next) {
  if (!this.isModified('title')) return next();
  this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + Date.now();
  next();
});

// Virtual: formatted file size
bookSchema.virtual('fileSizeFormatted').get(function() {
  if (!this.fileSize) return 'Unknown';
  const mb = this.fileSize / (1024 * 1024);
  return mb < 1 ? `${(this.fileSize / 1024).toFixed(0)} KB` : `${mb.toFixed(1)} MB`;
});

module.exports = mongoose.model('Book', bookSchema);
