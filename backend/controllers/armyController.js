const Alert = require('../models/Alert');
const Camera = require('../models/Camera');

// ─── Demo data ───────────────────────────────────────────────────────────────
const DEMO_CAMERAS = [
  { cameraId: 'CAM-001', name: 'Gate Alpha', location: 'North Perimeter', zone: 'Zone A', status: 'active', threatLevel: 'high', lat: 28.61, lng: 77.23, type: 'ip' },
  { cameraId: 'CAM-002', name: 'East Bunker', location: 'East Flank', zone: 'Zone B', status: 'active', threatLevel: 'critical', lat: 28.62, lng: 77.25, type: 'ip' },
  { cameraId: 'CAM-003', name: 'Command Post', location: 'HQ Building', zone: 'Zone C', status: 'active', threatLevel: 'low', lat: 28.60, lng: 77.22, type: 'rtsp' },
  { cameraId: 'CAM-004', name: 'Armory Watch', location: 'West Wing', zone: 'Zone A', status: 'active', threatLevel: 'medium', lat: 28.61, lng: 77.21, type: 'ip' },
  { cameraId: 'CAM-005', name: 'South Gate', location: 'South Perimeter', zone: 'Zone D', status: 'offline', threatLevel: 'low', lat: 28.59, lng: 77.23, type: 'ip' },
  { cameraId: 'CAM-006', name: 'Drone Relay', location: 'Air Control', zone: 'Zone B', status: 'active', threatLevel: 'medium', lat: 28.62, lng: 77.24, type: 'drone' },
  { cameraId: 'CAM-007', name: 'Warehouse Ext', location: 'Logistics Zone', zone: 'Zone D', status: 'active', threatLevel: 'low', lat: 28.60, lng: 77.26, type: 'ip' },
  { cameraId: 'CAM-008', name: 'Roof Overwatch', location: 'HQ Roof', zone: 'Zone C', status: 'active', threatLevel: 'medium', lat: 28.60, lng: 77.22, type: 'rtsp' },
  { cameraId: 'CAM-009', name: 'Main Road CCTV', location: 'Access Road', zone: 'Zone A', status: 'active', threatLevel: 'high', lat: 28.63, lng: 77.23, type: 'ip' },
];

const DEMO_ALERTS = [
  { type: 'weapon', message: 'Weapon signature detected near Gate Alpha', severity: 'critical', cameraId: 'CAM-001', zone: 'Zone A', confidence: 94, status: 'active', timestamp: new Date(Date.now() - 120000) },
  { type: 'unknown_person', message: 'Unknown individual in restricted area', severity: 'critical', cameraId: 'CAM-002', zone: 'Zone B', confidence: 89, status: 'active', timestamp: new Date(Date.now() - 300000) },
  { type: 'suspicious_movement', message: 'Erratic movement pattern detected', severity: 'warning', cameraId: 'CAM-004', zone: 'Zone A', confidence: 76, status: 'active', timestamp: new Date(Date.now() - 450000) },
  { type: 'vehicle_intrusion', message: 'Unauthorized vehicle in perimeter', severity: 'critical', cameraId: 'CAM-009', zone: 'Zone A', confidence: 91, status: 'active', timestamp: new Date(Date.now() - 600000) },
  { type: 'face_recognition', message: 'Unidentified face in watchlist zone', severity: 'warning', cameraId: 'CAM-003', zone: 'Zone C', confidence: 82, status: 'resolved', timestamp: new Date(Date.now() - 900000) },
  { type: 'perimeter_breach', message: 'Motion detected at south fence line', severity: 'warning', cameraId: 'CAM-005', zone: 'Zone D', confidence: 71, status: 'active', timestamp: new Date(Date.now() - 1200000) },
];

const DEMO_ANALYSIS = {
  id: 'ANA-2024-001',
  videoName: 'operation_recording.mp4',
  duration: '02:34',
  processedAt: new Date().toISOString(),
  riskLevel: 'HIGH',
  riskScore: 78,
  totalDetections: 14,
  suspectCount: 3,
  weaponCount: 2,
  timeline: [
    { time: '00:10', timestamp: 10, type: 'person', label: 'Person detected', severity: 'info', confidence: 91 },
    { time: '00:25', timestamp: 25, type: 'weapon', label: 'Weapon detected', severity: 'critical', confidence: 94 },
    { time: '00:48', timestamp: 48, type: 'face', label: 'Unknown face detected', severity: 'warning', confidence: 83 },
    { time: '01:05', timestamp: 65, type: 'suspicious_movement', label: 'Suspicious activity', severity: 'warning', confidence: 77 },
    { time: '01:22', timestamp: 82, type: 'vehicle', label: 'Unregistered vehicle', severity: 'critical', confidence: 88 },
    { time: '01:45', timestamp: 105, type: 'person', label: 'Multiple persons grouped', severity: 'warning', confidence: 86 },
    { time: '02:10', timestamp: 130, type: 'face', label: 'Watchlist match attempt', severity: 'critical', confidence: 79 },
    { time: '02:28', timestamp: 148, type: 'suspicious_movement', label: 'Perimeter approach pattern', severity: 'warning', confidence: 81 },
  ],
  detectedFaces: [
    { id: 'FACE-001', label: 'UNKNOWN SUBJECT', confidence: 91, threat: 'HIGH' },
    { id: 'FACE-002', label: 'UNREGISTERED', confidence: 83, threat: 'MEDIUM' },
    { id: 'FACE-003', label: 'WATCHLIST MATCH', confidence: 79, threat: 'CRITICAL' },
  ],
  suspiciousClips: [
    { start: '00:23', end: '00:31', label: 'Weapon handling', severity: 'critical' },
    { start: '01:03', end: '01:09', label: 'Covert movement', severity: 'warning' },
    { start: '02:07', end: '02:14', label: 'Unauthorized assembly', severity: 'critical' },
  ],
  recommendations: [
    'Deploy rapid response team to Gate Alpha immediately',
    'Lock down Zone A and Zone B access points',
    'Cross-reference detected faces with central intelligence database',
    'Initiate silent alarm protocol — do not alert subjects',
    'Increase patrol frequency in South Perimeter (Zone D)',
  ],
  decisionsSupport: [
    { priority: 'CRITICAL', action: 'Focus all cameras on Zone A', icon: 'target' },
    { priority: 'HIGH', action: 'Increase surveillance in Zone B', icon: 'camera' },
    { priority: 'MEDIUM', action: 'Request backup unit to East Flank', icon: 'shield' },
  ],
};

// ─── Controllers ─────────────────────────────────────────────────────────────

exports.getDashboard = async (req, res) => {
  try {
    let cameraCount = DEMO_CAMERAS.filter(c => c.status === 'active').length;
    let alertCount = DEMO_ALERTS.filter(a => a.status === 'active').length;

    try {
      const dbCameras = await Camera.find({ assignedTo: req.user._id, status: 'active' });
      if (dbCameras.length > 0) cameraCount = dbCameras.length;
    } catch (_) {}

    try {
      const dbAlerts = await Alert.find({ status: 'active' });
      if (dbAlerts.length > 0) alertCount = dbAlerts.length;
    } catch (_) {}

    const criticalAlerts = DEMO_ALERTS.filter(a => a.severity === 'critical' && a.status === 'active').length;
    const threatLevel = criticalAlerts >= 2 ? 'CRITICAL' : criticalAlerts === 1 ? 'HIGH' : alertCount > 0 ? 'ELEVATED' : 'LOW';

    res.json({
      success: true,
      data: {
        activeCameras: cameraCount,
        totalCameras: DEMO_CAMERAS.length,
        activeAlerts: alertCount,
        criticalAlerts,
        threatLevel,
        droneStatus: 'OPERATIONAL',
        sensorGrid: { online: 12, offline: 2, total: 14 },
        lastUpdated: new Date().toISOString(),
        zones: ['Zone A', 'Zone B', 'Zone C', 'Zone D'],
        systemStatus: 'OPERATIONAL',
        aiEngine: 'ACTIVE',
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCameras = async (req, res) => {
  try {
    let cameras = DEMO_CAMERAS;

    try {
      const dbCameras = await Camera.find({ assignedTo: req.user._id }).sort({ createdAt: -1 });
      if (dbCameras.length > 0) {
        cameras = dbCameras.map((c, i) => ({
          _id: c._id, // Ensure internal ID is passed for deletion/management
          cameraId: c._id.toString().slice(-6).toUpperCase(),
          name: c.name,
          location: c.location,
          zone: `Zone ${String.fromCharCode(65 + (i % 4))}`,
          status: c.isActive ? 'active' : 'offline',
          threatLevel: c.threatLevel || 'low',
          type: c.type || 'ip',
          url: c.streamUrl || '',
          lat: 28.60 + (Math.random() * 0.05),
          lng: 77.22 + (Math.random() * 0.05),
        }));
      }
    } catch (_) {}

    res.json({ success: true, data: { cameras, total: cameras.length } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAlerts = async (req, res) => {
  try {
    let alerts = DEMO_ALERTS;

    try {
      const dbAlerts = await Alert.find({}).sort({ timestamp: -1 }).limit(50);
      if (dbAlerts.length > 0) {
        alerts = dbAlerts;
      }
    } catch (_) {}

    res.json({ success: true, data: { alerts, total: alerts.length } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createAlert = async (req, res) => {
  try {
    const { type, message, cameraId, zone, severity, confidence } = req.body;

    const alert = new Alert({
      type: type || 'unknown',
      message: message || 'Army alert triggered',
      cameraId,
      severity: severity || 'warning',
      confidence: confidence || Math.floor(70 + Math.random() * 25),
      status: 'active',
      timestamp: new Date(),
    });

    await alert.save();
    res.status(201).json({ success: true, data: alert });
  } catch (err) {
    // Return success with dummy data if DB not available
    res.status(201).json({
      success: true,
      data: {
        _id: `demo-${Date.now()}`,
        type: req.body.type || 'unknown',
        message: req.body.message || 'Army alert triggered',
        severity: req.body.severity || 'warning',
        status: 'active',
        timestamp: new Date().toISOString(),
      }
    });
  }
};

exports.uploadVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No video file uploaded' });
    }

    res.json({
      success: true,
      data: {
        fileId: `VID-${Date.now()}`,
        filename: req.file.originalname,
        size: req.file.size,
        path: req.file.path,
        status: 'queued',
        estimatedTime: '45 seconds',
        message: 'Video uploaded. Analysis queued.',
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAnalysis = async (req, res) => {
  try {
    res.json({ success: true, data: DEMO_ANALYSIS });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
