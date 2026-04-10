const mongoose = require('mongoose');

const cameraSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  type: { type: String, enum: ['webcam', 'ip', 'rtsp', 'drone', 'fixed', 'phone'], default: 'ip' },
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isActive: { type: Boolean, default: true },
  threatLevel: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'low' },
  streamUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Camera', cameraSchema);
