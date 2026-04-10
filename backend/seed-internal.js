/**
 * Internal seed function — called automatically when using in-memory MongoDB.
 * For persistent MongoDB, use: node seed.js
 */
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Camera = require('./models/Camera');
const Alert = require('./models/Alert');

async function seedInternal() {
  // Skip if already seeded
  const existingAdmin = await User.findOne({ email: 'admin@nsg.com' });
  if (existingAdmin) return;

  // Admin
  const adminPass = await bcrypt.hash('admin123', 12);
  const admin = new User({ name: 'System Administrator', email: 'admin@nsg.com', password: 'placeholder', role: 'admin', status: 'active' });
  await User.collection.insertOne({ name: 'System Administrator', email: 'admin@nsg.com', password: adminPass, role: 'admin', status: 'active', createdAt: new Date() });

  // Army user (approved)
  const armyPass = await bcrypt.hash('army123', 12);
  const armyResult = await User.collection.insertOne({ name: 'Major Vikram Singh', email: 'vikram@nsg.com', password: armyPass, role: 'army', status: 'approved', createdAt: new Date() });

  // Army user (pending)
  const army2Pass = await bcrypt.hash('army456', 12);
  await User.collection.insertOne({ name: 'Captain Priya Sharma', email: 'priya@nsg.com', password: army2Pass, role: 'army', status: 'pending', createdAt: new Date() });

  // General user
  const genPass = await bcrypt.hash('general123', 12);
  const genResult = await User.collection.insertOne({ name: 'Rajan Mehta', email: 'rajan@nsg.com', password: genPass, role: 'general', status: 'active', createdAt: new Date() });

  const armyId = armyResult.insertedId;
  const genId = genResult.insertedId;

  // Cameras
  const cams = await Camera.insertMany([
    { name: 'Main Gate Camera', location: 'North Entrance Gate - Block A', type: 'fixed', assignedTo: [armyId, genId], isActive: true, threatLevel: 'low' },
    { name: 'Perimeter Camera North', location: 'North Perimeter Wall - Sector 1', type: 'ip', assignedTo: [armyId], isActive: true, threatLevel: 'medium' },
    { name: 'Command Center Feed', location: 'Central Command Building - Floor 2', type: 'rtsp', assignedTo: [armyId], isActive: true, threatLevel: 'low' },
    { name: 'South Perimeter Drone', location: 'South Zone - Aerial Coverage', type: 'drone', assignedTo: [armyId], isActive: false, threatLevel: 'high' },
    { name: 'Visitor Check Camera', location: 'Visitor Entry - Block B', type: 'webcam', assignedTo: [genId], isActive: true, threatLevel: 'low' },
  ]);

  // Alerts
  await Alert.insertMany([
    { type: 'motion', message: 'Motion detected near north perimeter at 0230 hours', cameraId: cams[1]._id, cameraName: cams[1].name, severity: 'warning', status: 'active', confidence: 87, timestamp: new Date(Date.now() - 20 * 60000) },
    { type: 'face', message: 'Unrecognized face detected at main gate', cameraId: cams[0]._id, cameraName: cams[0].name, severity: 'critical', status: 'active', confidence: 92, timestamp: new Date(Date.now() - 45 * 60000) },
    { type: 'weapon', message: 'Potential weapon signature detected — south perimeter', cameraId: cams[3]._id, cameraName: cams[3].name, severity: 'critical', status: 'active', confidence: 78, timestamp: new Date(Date.now() - 7200000) },
    { type: 'intrusion', message: 'Unauthorized access attempt to restricted zone', cameraId: cams[2]._id, cameraName: cams[2].name, severity: 'critical', status: 'resolved', confidence: 95, timestamp: new Date(Date.now() - 18000000), resolvedAt: new Date(Date.now() - 16200000) },
    { type: 'unknown_person', message: 'Unknown individual loitering at visitor check point', cameraId: cams[4]._id, cameraName: cams[4].name, severity: 'warning', status: 'active', confidence: 83, timestamp: new Date(Date.now() - 10 * 60000) },
  ]);

  console.log('✅ Demo data seeded — Accounts: admin@nsg.com/admin123 | vikram@nsg.com/army123 | rajan@nsg.com/general123');
}

module.exports = seedInternal;
