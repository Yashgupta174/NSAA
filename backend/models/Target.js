const mongoose = require('mongoose');

const targetSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  originalFilename: { type: String, trim: true },
  filePath: { type: String, required: true },
  mimetype: { type: String },
  size: { type: Number },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Target', targetSchema);
