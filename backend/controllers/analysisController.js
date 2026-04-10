const path = require('path');
const Analysis = require('../models/Analysis');

// POST /api/analysis/upload — receive video, simulate AI processing
const uploadVideo = async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ success: false, message: 'No video file provided' });
  }

  // Create analysis record with processing status
  const analysis = await Analysis.create({
    userId: req.user._id,
    videoName: file.originalname,
    videoUrl: `/uploads/${file.filename}`,
    status: 'processing'
  });

  // Simulate async AI processing (2-second delay)
  setTimeout(async () => {
    const simulatedResults = generateSimulatedResults(file.originalname);
    await Analysis.findByIdAndUpdate(analysis._id, {
      status: 'completed',
      results: simulatedResults
    });
  }, 2000);

  res.status(201).json({
    success: true,
    message: 'Video uploaded. AI analysis in progress...',
    analysisId: analysis._id
  });
};

// GET /api/analysis/:id
const getAnalysis = async (req, res) => {
  const analysis = await Analysis.findById(req.params.id);
  if (!analysis) return res.status(404).json({ success: false, message: 'Analysis not found' });
  res.json({ success: true, analysis });
};

// GET /api/analysis — list user's past analyses
const listAnalyses = async (req, res) => {
  const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
  const analyses = await Analysis.find(query).sort({ createdAt: -1 }).limit(20);
  res.json({ success: true, analyses });
};

function generateSimulatedResults(filename) {
  const events = [
    { timestamp: '00:00:12', event: 'Person detected entering frame', confidence: 92, type: 'person' },
    { timestamp: '00:00:35', event: 'Suspicious behavior detected', confidence: 78, type: 'behavior' },
    { timestamp: '00:01:05', event: 'Unidentified object detected', confidence: 85, type: 'object' },
    { timestamp: '00:01:48', event: 'Face recognition attempted', confidence: 71, type: 'face' },
    { timestamp: '00:02:20', event: 'Multiple persons detected', confidence: 94, type: 'person' },
    { timestamp: '00:03:10', event: 'Motion pattern anomaly', confidence: 88, type: 'motion' },
    { timestamp: '00:04:05', event: 'Potential weapon signature', confidence: 67, type: 'weapon' },
    { timestamp: '00:05:32', event: 'Person exiting frame', confidence: 96, type: 'person' },
  ];

  const objects = [
    { name: 'Person', count: Math.floor(Math.random() * 5) + 2, confidence: 94 },
    { name: 'Vehicle', count: Math.floor(Math.random() * 3), confidence: 87 },
    { name: 'Backpack', count: Math.floor(Math.random() * 2) + 1, confidence: 82 },
    { name: 'Phone', count: Math.floor(Math.random() * 4), confidence: 79 },
    { name: 'Weapon (suspected)', count: Math.floor(Math.random() * 2), confidence: 67 },
  ];

  const suspicious = [
    { time: '00:00:35', reason: 'Loitering near restricted area', severity: 'warning' },
    { time: '00:04:05', reason: 'Potential weapon signature detected', severity: 'critical' },
    { time: '00:03:10', reason: 'Unusual movement pattern', severity: 'warning' },
  ];

  return {
    timeline: events.slice(0, Math.floor(Math.random() * 4) + 4),
    detectedObjects: objects.filter(o => o.count > 0),
    suspiciousTimestamps: suspicious,
    summary: `AI analysis complete for "${filename}". ${Math.floor(Math.random() * 3) + 1} potential threats identified. ${Math.floor(Math.random() * 5) + 2} persons tracked throughout footage.`,
    totalFrames: Math.floor(Math.random() * 5000) + 3000,
    threatsDetected: Math.floor(Math.random() * 3) + 1
  };
}

module.exports = { uploadVideo, getAnalysis, listAnalyses };
