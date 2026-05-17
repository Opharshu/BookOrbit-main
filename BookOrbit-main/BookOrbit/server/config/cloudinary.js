const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME || process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_KEY || process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET || process.env.CLOUDINARY_API_SECRET,
});

// Cover image storage
const coverStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'book-orbit/covers',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 400, height: 600, crop: 'fill', quality: 'auto' }],
  },
});

const bookFileStorage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const ext = file.mimetype === 'application/pdf' ? 'pdf' : 'epub';
    return {
      folder: 'book-orbit/books',
      resource_type: 'auto',  // Let Cloudinary auto-detect based on file type
      public_id: `book_${Date.now()}_${Math.round(Math.random() * 1000)}.${ext}`,
      format: ext  // Force the format to preserve PDF/ePub
    };
  },
});

// Avatar storage
const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'book-orbit/avatars',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 200, height: 200, crop: 'fill', quality: 'auto' }],
  },
});

// File size limits
const coverUpload = multer({
  storage: coverStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed for covers'), false);
  },
});

const bookFileUpload = multer({
  storage: bookFileStorage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'application/epub+zip'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only PDF and ePub files are allowed'), false);
  },
});

const avatarUpload = multer({
  storage: avatarStorage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed for avatars'), false);
  },
});

module.exports = { cloudinary, coverUpload, bookFileUpload, avatarUpload };
