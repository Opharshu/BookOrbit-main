const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { coverUpload, bookFileUpload, avatarUpload } = require('../config/cloudinary');
const User = require('../models/User');

// POST /api/uploads/avatar
router.post('/avatar', protect, avatarUpload.single('avatar'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: req.file.path, avatarPublicId: req.file.filename },
    { new: true }
  );

  res.json({ success: true, avatar: req.file.path, user });
});

// POST /api/uploads/cover
router.post('/cover', protect, authorize('publisher', 'admin'), coverUpload.single('cover'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
  res.json({ success: true, url: req.file.path, publicId: req.file.filename });
});

// POST /api/uploads/book-file
router.post('/book-file', protect, authorize('publisher', 'admin'), bookFileUpload.single('bookFile'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
  res.json({
    success: true,
    url: req.file.path,
    publicId: req.file.filename,
    size: req.file.size,
    type: req.file.originalname.endsWith('.epub') ? 'epub' : 'pdf'
  });
});

module.exports = router;
