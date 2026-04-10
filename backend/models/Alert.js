const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['motion', 'face', 'weapon', 'intrusion', 'unknown_person', 'vehicle', 'system'],
    required: true
  },
  message: { type: String, required: true },
  cameraId: { type: mongoose.Schema.Types.ObjectId, ref: 'Camera' },
  cameraName: { type: String },
  severity: { type: String, enum: ['info', 'warning', 'critical'], default: 'warning' },
  status: { type: String, enum: ['active', 'resolved'], default: 'active' },
  confidence: { type: Number, default: 0 },
  timestamp: { type: Date, default: Date.now },
  resolvedAt: { type: Date }
});

module.exports = mongoose.model('Alert', alertSchema);
