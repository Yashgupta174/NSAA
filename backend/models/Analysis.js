const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  videoName: { type: String },
  videoUrl: { type: String },
  status: { type: String, enum: ['processing', 'completed', 'failed'], default: 'processing' },
  results: {
    timeline: [{ timestamp: String, event: String, confidence: Number, type: String }],
    detectedObjects: [{ name: String, count: Number, confidence: Number }],
    suspiciousTimestamps: [{ time: String, reason: String, severity: String }],
    summary: { type: String },
    totalFrames: { type: Number },
    threatsDetected: { type: Number }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Analysis', analysisSchema);
