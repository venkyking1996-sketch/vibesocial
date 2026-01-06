const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/user');

// In-memory fallback store for development when MongoDB is unavailable
const inMemoryUsers = new Map(); // key: email -> { userId, username, email, passwordHash }
let inMemoryId = 1;

exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ msg: 'All fields required' });

    // Use real DB when connected, otherwise use in-memory store
    if (mongoose.connection.readyState === 1) {
      const userExists = await User.findOne({ email });
      if (userExists) return res.status(400).json({ msg: 'User already exists' });

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const user = await User.create({ username, email, password: hashedPassword });

      return res.status(201).json({ msg: 'User registered successfully', userId: user._id });
    }

    // In-memory fallback
    if (inMemoryUsers.has(email)) return res.status(400).json({ msg: 'User already exists' });
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = `mem_${inMemoryId++}`;
    inMemoryUsers.set(email, { userId, username, email, passwordHash: hashedPassword });
    console.warn('⚠️ Using in-memory user store (no DB connection)');
    return res.status(201).json({ msg: 'User registered (in-memory)', userId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: 'All fields required' });

    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ msg: 'User not found' });

      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(400).json({ msg: 'Wrong password' });

      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
      return res.json({ msg: 'Login success', token, userId: user._id, username: user.username });
    }

    // In-memory fallback
    const stored = inMemoryUsers.get(email);
    if (!stored) return res.status(400).json({ msg: 'User not found' });
    const match = await bcrypt.compare(password, stored.passwordHash);
    if (!match) return res.status(400).json({ msg: 'Wrong password' });

    const token = jwt.sign({ id: stored.userId }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
    console.warn('⚠️ Using in-memory auth (no DB connection)');
    return res.json({ msg: 'Login success (in-memory)', token, userId: stored.userId, username: stored.username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};