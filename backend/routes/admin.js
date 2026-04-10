const express = require('express');
const router = express.Router();
const {
  getStats, getUsers, approveUser, rejectUser,
  blockUser, unblockUser, getLogs
} = require('../controllers/adminController');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect, requireRole('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.get('/logs', getLogs);
router.post('/approve-user', approveUser);
router.post('/reject-user', rejectUser);
router.post('/block-user', blockUser);
router.post('/unblock-user', unblockUser);

module.exports = router;
