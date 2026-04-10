const Target = require('../models/Target');
const fs = require('fs');

// POST /api/targets/upload
const uploadTarget = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file uploaded' });
    }

    const { originalname, path: filePath, mimetype, size } = req.file;
    // We can infer a name from originalname or explicit req.body.name
    let baseName = req.body.name || originalname.split('.').slice(0, -1).join('.');
    
    // Ensure baseName is not empty
    if (!baseName) baseName = 'Unknown Suspect';

    const target = await Target.create({
      name: baseName,
      originalFilename: originalname,
      filePath: filePath,
      mimetype: mimetype,
      size: size,
      uploadedBy: req.user?._id
    });

    res.status(201).json({ success: true, message: 'Target uploaded successfully', target });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/targets
const getTargets = async (req, res) => {
  try {
    // Both admin and simulated AI loops grab this
    const targets = await Target.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ success: true, targets });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error fetching targets' });
  }
};

// DELETE /api/targets/:id
const deleteTarget = async (req, res) => {
  try {
    const target = await Target.findByIdAndDelete(req.params.id);
    if (!target) return res.status(404).json({ success: false, message: 'Target not found' });
    
    // Optionally delete from filesystem if production ready, but ignoring for safety in hackathons
    // if(target.filePath) fs.unlink(target.filePath, () => {});

    res.json({ success: true, message: 'Target deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error deleting target' });
  }
};

module.exports = { uploadTarget, getTargets, deleteTarget };
