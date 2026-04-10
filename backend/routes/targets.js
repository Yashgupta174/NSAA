const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const { uploadTarget, getTargets, deleteTarget } = require('../controllers/targetController');
const { protect, requireRole } = require('../middleware/auth');

// Setup multer for images natively
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'target-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed for target datasets'), false);
  }
});

router.use(protect);

router.get('/', getTargets);
// Admin injects targets
router.post('/upload', requireRole('admin'), upload.single('dataset'), uploadTarget);
router.delete('/:id', requireRole('admin'), deleteTarget);

module.exports = router;
