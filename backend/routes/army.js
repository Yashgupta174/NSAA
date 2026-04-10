const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  getDashboard,
  getCameras,
  getAlerts,
  createAlert,
  uploadVideo,
  getAnalysis,
} = require('../controllers/armyController');
const { protect } = require('../middleware/auth');

// Multer setup for video uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, `army-${Date.now()}-${file.originalname}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB max
  fileFilter: (req, file, cb) => {
    const allowed = /mp4|avi|mov|mkv|webm/;
    const ext = path.extname(file.originalname).toLowerCase().slice(1);
    cb(null, allowed.test(ext));
  }
});

router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/cameras', getCameras);
router.get('/alerts', getAlerts);
router.post('/alert', createAlert);
router.post('/upload', upload.single('video'), uploadVideo);
router.get('/analysis', getAnalysis);

module.exports = router;
