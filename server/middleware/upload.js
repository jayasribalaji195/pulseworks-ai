const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const { uploadDir, maxFileSize, allowedMimeTypes } = require('../config');

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = file.mimetype === 'image/png' ? '.png' : '.jpg';
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    const err = new Error('Only PNG and JPG files are allowed');
    err.status = 400;
    return cb(err);
  }
  cb(null, true);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: maxFileSize, files: 1 } });

// Wraps multer so its errors become clean 400 responses.
function uploadSingle(field = 'file') {
  return (req, res, next) => {
    upload.single(field)(req, res, (err) => {
      if (!err) return next();
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'File exceeds the 5 MB limit' });
      }
      return res.status(err.status || 400).json({ message: err.message || 'Upload failed' });
    });
  };
}

module.exports = { uploadSingle, uploadDir };
