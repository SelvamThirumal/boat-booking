const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ALLOWED_FOLDERS = new Set([
  'destinations',
  'packages',
  'boats',
  'gallery',
  'blogs',
  'avatars',
  'general',
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = ALLOWED_FOLDERS.has(req.query.folder) ? req.query.folder : (req.uploadFolder || 'general');
    const targetDir = path.join(__dirname, '..', 'uploads', folder);
    fs.mkdirSync(targetDir, { recursive: true });
    cb(null, targetDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40)
      .toLowerCase();
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${safeBase || 'img'}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, PNG, WEBP, and AVIF image files are allowed'));
  }
};

const uploadImage = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

function withFolder(folder) {
  return (req, res, next) => {
    req.uploadFolder = ALLOWED_FOLDERS.has(folder) ? folder : 'general';
    next();
  };
}

function getUploadedUrl(req) {
  if (!req.file) return null;
  const folder = ALLOWED_FOLDERS.has(req.query.folder)
    ? req.query.folder
    : (req.uploadFolder || 'general');
  return `/uploads/${folder}/${req.file.filename}`;
}

module.exports = { uploadImage, withFolder, getUploadedUrl };
