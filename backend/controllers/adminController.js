const User = require('../models/User');
const Camera = require('../models/Camera');
const Alert = require('../models/Alert');

// GET /api/admin/stats
const getStats = async (req, res) => {
  const totalUsers = await User.countDocuments({ role: { $ne: 'admin' } });
  const pendingUsers = await User.countDocuments({ status: 'pending' });
  const activeCameras = await Camera.countDocuments({ isActive: true });
  const totalAlerts = await Alert.countDocuments();
  const activeAlerts = await Alert.countDocuments({ status: 'active' });

  res.json({
    success: true,
    stats: {
      totalUsers,
      pendingUsers,
      activeCameras,
      totalAlerts,
      activeAlerts,
      systemStatus: 'operational'
    }
  });
};

// GET /api/admin/users
const getUsers = async (req, res) => {
  const users = await User.find({ role: { $ne: 'admin' } }).sort({ createdAt: -1 });
  res.json({ success: true, users });
};

// POST /api/admin/approve-user
const approveUser = async (req, res) => {
  const { userId } = req.body;
  const user = await User.findByIdAndUpdate(
    userId,
    { status: 'approved' },
    { new: true }
  );
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, message: `${user.name} approved successfully`, user });
};

// POST /api/admin/reject-user
const rejectUser = async (req, res) => {
  const { userId } = req.body;
  const user = await User.findByIdAndUpdate(
    userId,
    { status: 'blocked' },
    { new: true }
  );
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, message: `${user.name} rejected`, user });
};

// POST /api/admin/block-user
const blockUser = async (req, res) => {
  const { userId } = req.body;
  const user = await User.findByIdAndUpdate(userId, { status: 'blocked' }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, message: `${user.name} blocked`, user });
};

// POST /api/admin/unblock-user
const unblockUser = async (req, res) => {
  const { userId } = req.body;
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  const newStatus = user.role === 'army' ? 'approved' : 'active';
  user.status = newStatus;
  await user.save({ validateBeforeSave: false });
  res.json({ success: true, message: `${user.name} unblocked`, user });
};

// GET /api/admin/logs
const getLogs = async (req, res) => {
  // Return simulated activity logs since we don't have a dedicated logs collection
  const recentAlerts = await Alert.find().sort({ timestamp: -1 }).limit(20).populate('cameraId', 'name');
  const logs = recentAlerts.map(alert => ({
    id: alert._id,
    action: `Alert: ${alert.type} detected`,
    details: alert.message,
    timestamp: alert.timestamp,
    severity: alert.severity
  }));
  res.json({ success: true, logs });
};

module.exports = { getStats, getUsers, approveUser, rejectUser, blockUser, unblockUser, getLogs };
