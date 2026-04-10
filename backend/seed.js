const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Camera = require('./models/Camera');
const Alert = require('./models/Alert');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nsa_security';

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Camera.deleteMany({});
    await Alert.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user (bypass pre-save hook for direct bcrypt)
    const adminPassword = await bcrypt.hash('admin123', 12);
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@nsg.com',
      password: adminPassword,
      role: 'admin',
      status: 'active'
    });
    // Prevent double hashing
    await User.updateOne({ _id: admin._id }, { password: adminPassword });
    console.log('👤 Admin created: admin@nsg.com / admin123');

    // Create sample army user (approved)
    const armyPassword = await bcrypt.hash('army123', 12);
    const armyUser = await User.create({
      name: 'Major Vikram Singh',
      email: 'vikram@nsg.com',
      password: armyPassword,
      role: 'army',
      status: 'approved'
    });
    await User.updateOne({ _id: armyUser._id }, { password: armyPassword });
    console.log('🪖 Army user created: vikram@nsg.com / army123');

    // Create sample army user (pending)
    const army2Password = await bcrypt.hash('army456', 12);
    const armyUser2 = await User.create({
      name: 'Captain Priya Sharma',
      email: 'priya@nsg.com',
      password: army2Password,
      role: 'army',
      status: 'pending'
    });
    await User.updateOne({ _id: armyUser2._id }, { password: army2Password });
    console.log('🪖 Army user (pending) created: priya@nsg.com / army456');

    // Create sample general user
    const generalPassword = await bcrypt.hash('general123', 12);
    const generalUser = await User.create({
      name: 'Rajan Mehta',
      email: 'rajan@nsg.com',
      password: generalPassword,
      role: 'general',
      status: 'active'
    });
    await User.updateOne({ _id: generalUser._id }, { password: generalPassword });
    console.log('👥 General user created: rajan@nsg.com / general123');

    // Create cameras
    const cameras = await Camera.insertMany([
      {
        name: 'Main Gate Camera',
        location: 'North Entrance Gate - Block A',
        type: 'fixed',
        assignedTo: [armyUser._id, generalUser._id],
        isActive: true,
        threatLevel: 'low'
      },
      {
        name: 'Perimeter Camera North',
        location: 'North Perimeter Wall - Sector 1',
        type: 'ip',
        assignedTo: [armyUser._id],
        isActive: true,
        threatLevel: 'medium'
      },
      {
        name: 'Command Center Feed',
        location: 'Central Command Building - Floor 2',
        type: 'rtsp',
        assignedTo: [armyUser._id],
        isActive: true,
        threatLevel: 'low'
      },
      {
        name: 'South Perimeter Drone',
        location: 'South Zone - Aerial Coverage',
        type: 'drone',
        assignedTo: [armyUser._id],
        isActive: false,
        threatLevel: 'high'
      },
      {
        name: 'Visitor Check Camera',
        location: 'Visitor Entry - Block B',
        type: 'webcam',
        assignedTo: [generalUser._id],
        isActive: true,
        threatLevel: 'low'
      }
    ]);
    console.log(`📷 ${cameras.length} cameras created`);

    // Create sample alerts
    await Alert.insertMany([
      {
        type: 'motion',
        message: 'Motion detected near north perimeter at 0230 hours',
        cameraId: cameras[1]._id,
        cameraName: cameras[1].name,
        severity: 'warning',
        status: 'active',
        confidence: 87,
        timestamp: new Date(Date.now() - 20 * 60 * 1000)
      },
      {
        type: 'face',
        message: 'Unrecognized face detected at main gate',
        cameraId: cameras[0]._id,
        cameraName: cameras[0].name,
        severity: 'critical',
        status: 'active',
        confidence: 92,
        timestamp: new Date(Date.now() - 45 * 60 * 1000)
      },
      {
        type: 'weapon',
        message: 'Potential weapon signature detected — south perimeter',
        cameraId: cameras[3]._id,
        cameraName: cameras[3].name,
        severity: 'critical',
        status: 'active',
        confidence: 78,
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
      },
      {
        type: 'intrusion',
        message: 'Unauthorized access attempt to restricted zone',
        cameraId: cameras[2]._id,
        cameraName: cameras[2].name,
        severity: 'critical',
        status: 'resolved',
        confidence: 95,
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        resolvedAt: new Date(Date.now() - 4.5 * 60 * 60 * 1000)
      },
      {
        type: 'unknown_person',
        message: 'Unknown individual loitering at visitor check point',
        cameraId: cameras[4]._id,
        cameraName: cameras[4].name,
        severity: 'warning',
        status: 'active',
        confidence: 83,
        timestamp: new Date(Date.now() - 10 * 60 * 1000)
      }
    ]);
    console.log('🚨 5 sample alerts created');

    console.log('\n✅ Seed complete!\n');
    console.log('📋 Test Accounts:');
    console.log('   Admin:   admin@nsg.com  / admin123');
    console.log('   Army:    vikram@nsg.com / army123  (approved)');
    console.log('   Army:    priya@nsg.com  / army456  (pending approval)');
    console.log('   General: rajan@nsg.com  / general123');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
