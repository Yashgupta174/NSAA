const Alert = require('../models/Alert');
const Camera = require('../models/Camera');

// GET /api/alerts
const getAlerts = async (req, res) => {
  let query = {};
  const { status, type, limit = 50 } = req.query;

  if (req.user.role !== 'admin') {
    // Find cameras assigned to this user
    const cameras = await Camera.find({ assignedTo: req.user._id }).select('_id');
    query.cameraId = { $in: cameras.map(c => c._id) };
  }
  if (status) query.status = status;
  if (type) query.type = type;

  const alerts = await Alert.find(query)
    .sort({ timestamp: -1 })
    .limit(parseInt(limit))
    .populate('cameraId', 'name location');

  res.json({ success: true, alerts, total: alerts.length });
};

// POST /api/alerts
const createAlert = async (req, res) => {
  const { type, message, cameraId, cameraName, severity, confidence } = req.body;
  if (!type || !message) {
    return res.status(400).json({ success: false, message: 'Type and message are required' });
  }
  const alert = await Alert.create({ type, message, cameraId, cameraName, severity, confidence });
  res.status(201).json({ success: true, alert });
};

// PATCH /api/alerts/:id/resolve
const resolveAlert = async (req, res) => {
  const alert = await Alert.findByIdAndUpdate(
    req.params.id,
    { status: 'resolved', resolvedAt: new Date() },
    { new: true }
  );
  if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
  res.json({ success: true, message: 'Alert resolved', alert });
};

// DELETE /api/alerts/:id
const deleteAlert = async (req, res) => {
  const alert = await Alert.findByIdAndDelete(req.params.id);
  if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
  res.json({ success: true, message: 'Alert deleted' });
};

module.exports = { getAlerts, createAlert, resolveAlert, deleteAlert };
