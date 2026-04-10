const express = require('express');
const router = express.Router();
const { getAlerts, createAlert, resolveAlert, deleteAlert } = require('../controllers/alertController');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect);

router.get('/', getAlerts);
router.post('/', createAlert);
router.patch('/:id/resolve', resolveAlert);
router.delete('/:id', requireRole('admin'), deleteAlert);

module.exports = router;
