const express = require('express');
const router = express.Router();
const {
  getCameras, addCamera, deleteCamera, assignCamera, updateThreatLevel
} = require('../controllers/cameraController');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect);

router.get('/', getCameras);
router.post('/', requireRole('admin', 'general', 'army'), addCamera);
router.delete('/:id', requireRole('admin', 'general', 'army'), deleteCamera);
router.post('/assign', requireRole('admin'), assignCamera);
router.patch('/:id/threat', requireRole('admin', 'army'), updateThreatLevel);

module.exports = router;
