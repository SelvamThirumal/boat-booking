const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const { signUserToken, signAdminToken } = require('../middleware/authMiddleware');
const { isValidEmail, isValidPhone } = require('../utils/validators');

async function registerUser(req, res, next) {
  try {
    const { full_name, email, phone, password, city } = req.body;
    if (!full_name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid phone number' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [normalizedEmail]);
    if (existing.length) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (full_name, email, phone, password_hash, city) VALUES (?, ?, ?, ?, ?)',
      [full_name.trim(), normalizedEmail, phone.trim(), passwordHash, city ? city.trim() : null]
    );

    const [users] = await pool.query(
      'SELECT id, full_name, email, phone, avatar_url, city, status, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    const token = signUserToken(users[0]);
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: users[0],
    });
  } catch (err) {
    next(err);
  }
}

async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [rows] = await pool.query(
      'SELECT id, full_name, email, phone, password_hash, avatar_url, city, status FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = rows[0];
    if (user.status !== 'active') {
      return res.status(403).json({ success: false, message: 'Your account has been suspended' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = signUserToken(user);
    delete user.password_hash;

    res.json({
      success: true,
      message: 'Logged in successfully',
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
}

async function loginAdmin(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Admin email and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [rows] = await pool.query(
      'SELECT id, full_name, email, password_hash, role, status FROM admins WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    const admin = rows[0];
    if (admin.status !== 'active') {
      return res.status(403).json({ success: false, message: 'Admin account is inactive' });
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    await pool.query('UPDATE admins SET last_login_at = NOW() WHERE id = ?', [admin.id]);

    const token = signAdminToken(admin);
    delete admin.password_hash;

    res.json({
      success: true,
      message: 'Admin authentication successful',
      token,
      admin,
    });
  } catch (err) {
    next(err);
  }
}

async function getCurrentUser(req, res) {
  res.json({ success: true, user: req.user });
}

async function getCurrentAdmin(req, res) {
  res.json({ success: true, admin: req.admin });
}

module.exports = {
  registerUser,
  loginUser,
  loginAdmin,
  getCurrentUser,
  getCurrentAdmin,
};
