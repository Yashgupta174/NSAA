const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const cameraRoutes = require('./routes/cameras');
const alertRoutes = require('./routes/alerts');
const analysisRoutes = require('./routes/analysis');
const armyRoutes = require('./routes/army');

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/cameras', cameraRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/army', armyRoutes);
const targetRoutes = require('./routes/targets');
app.use('/api/targets', targetRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', dbState: mongoose.connection.readyState, timestamp: new Date().toISOString() });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

const dns = require('dns');

// Fix for queryTxt ETIMEOUT — sometimes local DNS fails to resolve SRV records
dns.setServers(['8.8.8.8', '8.8.4.4']);

async function startServer() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('❌ ERROR: MONGO_URI is not defined in .env');
    process.exit(1);
  }

  try {
    console.log('📡 Connecting to MongoDB Atlas...');
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000, // 10 seconds timeout
      socketTimeoutMS: 45000,         // 45 seconds socket timeout
    });
    console.log('✅ Connected to MongoDB Atlas');
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err.message);
    if (err.message.includes('queryTxt ETIMEOUT')) {
      console.log('💡 TIP: This is a DNS issue. Try using a different internet connection or a VPN.');
    }
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`🚀 NSA Security Backend running on http://localhost:${PORT}`);
    console.log(`📊 API Docs: http://localhost:${PORT}/api/health`);
  });
}

startServer();

module.exports = app;
