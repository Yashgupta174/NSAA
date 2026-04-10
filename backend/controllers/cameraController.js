const Camera = require('../models/Camera');

// GET /api/cameras
const getCameras = async (req, res) => {
  // All users can see all cameras for unified global live screening
  const cameras = await Camera.find({}).populate('assignedTo', 'name email role');
  res.json({ success: true, cameras });
};

// POST /api/cameras
const addCamera = async (req, res) => {
  const { name, location, type, assignedTo, streamUrl } = req.body;
  if (!name || !location) {
    return res.status(400).json({ success: false, message: 'Name and location are required' });
  }
  let finalAssignedTo = assignedTo ? (Array.isArray(assignedTo) ? assignedTo : [assignedTo]) : [];
  if (req.user && req.user.role !== 'admin' && !finalAssignedTo.includes(req.user._id.toString())) {
    finalAssignedTo.push(req.user._id);
  }

  const camera = await Camera.create({
    name, location,
    type: type || 'ip',
    streamUrl: streamUrl || '',
    assignedTo: finalAssignedTo
  });
  res.status(201).json({ success: true, message: 'Camera added successfully', camera });
};

// DELETE /api/cameras/:id
const deleteCamera = async (req, res) => {
  try {
    const camera = await Camera.findByIdAndDelete(req.params.id);
    if (!camera) return res.status(404).json({ success: false, message: 'Camera not found' });
    res.json({ success: true, message: 'Camera deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error during deletion' });
  }
};

// POST /api/cameras/assign
const assignCamera = async (req, res) => {
  const { cameraId, userId } = req.body;
  const camera = await Camera.findById(cameraId);
  if (!camera) return res.status(404).json({ success: false, message: 'Camera not found' });

  if (!camera.assignedTo.includes(userId)) {
    camera.assignedTo.push(userId);
    await camera.save();
  }
  res.json({ success: true, message: 'Camera assigned', camera });
};

// PATCH /api/cameras/:id/threat
const updateThreatLevel = async (req, res) => {
  const { threatLevel } = req.body;
  const camera = await Camera.findByIdAndUpdate(
    req.params.id,
    { threatLevel },
    { new: true }
  );
  if (!camera) return res.status(404).json({ success: false, message: 'Camera not found' });
  res.json({ success: true, camera });
};

module.exports = { getCameras, addCamera, deleteCamera, assignCamera, updateThreatLevel };
