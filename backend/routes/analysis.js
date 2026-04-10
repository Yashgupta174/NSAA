const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const { uploadVideo, getAnalysis, listAnalyses } = require('../controllers/analysisController');
const { protect } = require('../middleware/auth');

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.mp4', '.avi', '.mov', '.mkv', '.webm'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only video files are allowed'));
  }
});

router.use(protect);

router.get('/', listAnalyses);
router.post('/upload', upload.single('video'), uploadVideo);
router.get('/:id', getAnalysis);

module.exports = router;
