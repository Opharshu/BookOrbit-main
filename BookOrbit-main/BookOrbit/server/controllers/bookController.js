const Book = require('../models/Book');
const { Category, Download, ReadingHistory, Bookmark } = require('../models/index');
const User = require('../models/User');

const canAccessBook = (book, user) => {
  if (!book) return false;
  if (book.status === 'approved') return true;
  if (!user) return false;
  if (user.role === 'admin') return true;
  return book.publisher.toString() === user._id.toString();
};

// @desc   Get all approved books (with filters)
// @route  GET /api/books
// @access Public
exports.getBooks = async (req, res) => {
  const {
    page = 1, limit = 12, category, language, sort = '-createdAt',
    minRating, featured, trending, status = 'approved'
  } = req.query;

  const filter = { isActive: true };
  if (status === 'approved') filter.status = 'approved';
  if (category) filter.category = category;
  if (language) filter.language = { $regex: language, $options: 'i' };
  if (minRating) filter.averageRating = { $gte: parseFloat(minRating) };
  if (featured === 'true') filter.isFeatured = true;
  if (trending === 'true') filter.isTrending = true;

  const total = await Book.countDocuments(filter);
  const books = await Book.find(filter)
    .populate('publisher', 'name avatar publisherInfo.publisherName publisherInfo.isVerified')
    .populate('category', 'name slug color icon')
    .select('-fileUrl -filePublicId')
    .sort(sort)
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  res.json({
    success: true,
    count: books.length,
    total,
    pages: Math.ceil(total / limit),
    currentPage: parseInt(page),
    books
  });
};

// @desc   Get single book by ID or slug
// @route  GET /api/books/:id
// @access Public
exports.getBook = async (req, res) => {
  const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: req.params.id }
    : { slug: req.params.id };

  const book = await Book.findOne({ ...query, isActive: true })
    .populate('publisher', 'name avatar bio publisherInfo')
    .populate('category', 'name slug color icon');

  if (!canAccessBook(book, req.user)) {
    return res.status(404).json({ success: false, message: 'Book not found' });
  }

  // Increment views
  await Book.findByIdAndUpdate(book._id, { $inc: { views: 1 } });

  // Check if user has bookmarked
  let isBookmarked = false;
  if (req.user) {
    const bm = await Bookmark.findOne({ user: req.user._id, book: book._id });
    isBookmarked = !!bm;
  }

  res.json({ success: true, book, isBookmarked });
};

// @desc   Create/upload book
// @route  POST /api/books
// @access Private (Publisher/Admin)
exports.createBook = async (req, res) => {
  const bookData = {
    ...req.body,
    publisher: req.user._id,
    status: req.user.role === 'admin' ? 'approved' : 'pending'
  };

  // Handle uploaded files
  if (req.files) {
    if (req.files.cover) {
      bookData.coverImage = req.files.cover[0].path;
      bookData.coverPublicId = req.files.cover[0].filename;
    }
    if (req.files.bookFile) {
      bookData.fileUrl = req.files.bookFile[0].path;
      bookData.filePublicId = req.files.bookFile[0].filename;
      bookData.fileSize = req.files.bookFile[0].size;
      bookData.fileType = req.files.bookFile[0].originalname.endsWith('.epub') ? 'epub' : 'pdf';
    }
  }

  const book = await Book.create(bookData);

  // Update category book count
  if (bookData.category) {
    await Category.findByIdAndUpdate(bookData.category, { $inc: { bookCount: 1 } });
  }

  // Update publisher's book count
  await User.findByIdAndUpdate(req.user._id, {
    $inc: { 'publisherInfo.totalBooks': 1 }
  });

  res.status(201).json({ success: true, book });
};

// @desc   Update book
// @route  PUT /api/books/:id
// @access Private (Publisher/Admin)
exports.updateBook = async (req, res) => {
  let book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

  // Check ownership
  if (book.publisher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  // Handle file updates
  if (req.files?.cover) {
    req.body.coverImage = req.files.cover[0].path;
    req.body.coverPublicId = req.files.cover[0].filename;
  }
  if (req.files?.bookFile) {
    req.body.fileUrl = req.files.bookFile[0].path;
    req.body.filePublicId = req.files.bookFile[0].filename;
    req.body.fileSize = req.files.bookFile[0].size;
  }

  book = await Book.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.json({ success: true, book });
};

// @desc   Delete book
// @route  DELETE /api/books/:id
// @access Private (Publisher/Admin)
exports.deleteBook = async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

  if (book.publisher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  await book.deleteOne();
  await Category.findByIdAndUpdate(book.category, { $inc: { bookCount: -1 } });
  await User.findByIdAndUpdate(book.publisher, { $inc: { 'publisherInfo.totalBooks': -1 } });

  res.json({ success: true, message: 'Book deleted successfully' });
};

// @desc   Download a book (track + return URL)
// @route  POST /api/books/:id/download
// @access Private
exports.downloadBook = async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!canAccessBook(book, req.user)) {
    return res.status(404).json({ success: false, message: 'Book not found' });
  }

  // Track download
  await Download.create({ user: req.user._id, book: book._id, ipAddress: req.ip });
  await Book.findByIdAndUpdate(book._id, { $inc: { downloads: 1 } });
  await User.findByIdAndUpdate(book.publisher, { $inc: { 'publisherInfo.totalDownloads': 1 } });

  // Generate an authenticated download URL using Cloudinary SDK to bypass strict delivery blocks
  let downloadUrl = book.fileUrl;
  if (downloadUrl && downloadUrl.includes('cloudinary.com')) {
    const cloudinary = require('cloudinary').v2;
    let publicId = book.filePublicId;
    if (!publicId) {
      const parts = downloadUrl.split('/upload/');
      if (parts.length > 1) {
        publicId = parts[1].split('/').slice(1).join('/');
        // Fix duplicate extension in URL
        if (publicId.endsWith('.pdf.pdf')) publicId = publicId.slice(0, -4);
        else if (publicId.endsWith('.epub.epub')) publicId = publicId.slice(0, -5);
      }
    }
    
    if (publicId) {
      downloadUrl = cloudinary.utils.private_download_url(
        publicId,
        book.fileType || 'pdf',
        { type: 'upload', resource_type: book.fileUrl.includes('/raw/') ? 'raw' : 'image' }
      );
    }
  }

  res.json({ success: true, downloadUrl });
};

// @desc   Get books by publisher
// @route  GET /api/books/publisher/:publisherId
// @access Public
exports.getPublisherBooks = async (req, res) => {
  const books = await Book.find({
    publisher: req.params.publisherId,
    isActive: true,
    status: 'approved'
  })
    .populate('category', 'name slug')
    .sort('-createdAt');

  res.json({ success: true, count: books.length, books });
};

// @desc   Get publisher's own books (all statuses)
// @route  GET /api/books/my-books
// @access Private (Publisher)
exports.getMyBooks = async (req, res) => {
  const books = await Book.find({ publisher: req.user._id })
    .populate('category', 'name slug')
    .sort('-createdAt');

  res.json({ success: true, count: books.length, books });
};

// @desc   Read a book — increment readCount, start session
// @route  POST /api/books/:id/read
// @access Private
exports.startReading = async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!canAccessBook(book, req.user)) {
    return res.status(404).json({ success: false, message: 'Book not found' });
  }

  // Upsert reading history
  await ReadingHistory.findOneAndUpdate(
    { user: req.user._id, book: book._id },
    {
      $setOnInsert: { totalPages: book.pages || 0 },
      $set: { lastReadAt: new Date() },
      $push: { sessions: { startedAt: new Date() } }
    },
    { upsert: true, new: true }
  );

  // Generate authenticated URL for Google Docs Viewer
  let fileUrl = book.fileUrl;
  if (fileUrl && fileUrl.includes('cloudinary.com')) {
    const cloudinary = require('cloudinary').v2;
    let publicId = book.filePublicId;
    if (!publicId) {
      const parts = fileUrl.split('/upload/');
      if (parts.length > 1) {
        publicId = parts[1].split('/').slice(1).join('/');
        // Fix duplicate extension in URL
        if (publicId.endsWith('.pdf.pdf')) publicId = publicId.slice(0, -4);
        else if (publicId.endsWith('.epub.epub')) publicId = publicId.slice(0, -5);
      }
    }
    
    if (publicId) {
      fileUrl = cloudinary.utils.private_download_url(
        publicId,
        book.fileType || 'pdf',
        { type: 'upload', resource_type: book.fileUrl.includes('/raw/') ? 'raw' : 'image' }
      );
    }
  }

  res.json({ success: true, fileUrl: fileUrl, fileType: book.fileType });
};
