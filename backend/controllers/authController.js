const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/signup
const signup = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }
  if (!['general', 'army'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Role must be general or army' });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  const status = role === 'army' ? 'pending' : 'active';
  const user = await User.create({ name, email, password, role, status });

  res.status(201).json({
    success: true,
    message: role === 'army'
      ? 'Account created! Awaiting admin approval before you can access the system.'
      : 'Account created successfully!',
    user: user.toJSON(),
    token: role === 'general' ? generateToken(user) : null
  });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  if (user.status === 'blocked') {
    return res.status(403).json({ success: false, message: 'Your account has been blocked. Contact admin.' });
  }

  if (user.role === 'army' && user.status === 'pending') {
    return res.status(403).json({
      success: false,
      message: 'Your army account is pending admin approval. Please wait for clearance.',
      isPending: true
    });
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: 'Login successful',
    user: user.toJSON(),
    token: generateToken(user)
  });
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

module.exports = { signup, login, getMe };
