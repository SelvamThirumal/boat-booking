const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

function getJwtSecret(name, developmentFallback) {
  const secret = process.env[name];
  if (process.env.NODE_ENV === 'production' && (!secret || secret.length < 32)) {
    throw new Error(`${name} must be set to at least 32 characters in production`);
  }
  return secret || developmentFallback;
}

const USER_SECRET = getJwtSecret('JWT_SECRET', 'azurelagoon_dev_jwt_secret');
const ADMIN_SECRET = getJwtSecret('ADMIN_JWT_SECRET', 'azurelagoon_admin_jwt_secret');

function signUserToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, type: 'user' },
    USER_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function signAdminToken(admin) {
  return jwt.sign(
    { id: admin.id, email: admin.email, role: admin.role, type: 'admin' },
    ADMIN_SECRET,
    { expiresIn: process.env.ADMIN_JWT_EXPIRES_IN || '1d' }
  );
}

async function authenticateUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, USER_SECRET);
    if (decoded.type !== 'user') {
      return res.status(401).json({ success: false, message: 'Invalid user token' });
    }

    const [rows] = await pool.query(
      'SELECT id, full_name, email, phone, avatar_url, city, status FROM users WHERE id = ? LIMIT 1',
      [decoded.id]
    );
    if (!rows.length || rows[0].status !== 'active') {
      return res.status(401).json({ success: false, message: 'Account not found or suspended' });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

async function optionalUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return next();

    const decoded = jwt.verify(token, USER_SECRET);
    if (decoded.type === 'user') {
      const [rows] = await pool.query(
        'SELECT id, full_name, email, phone, status FROM users WHERE id = ? LIMIT 1',
        [decoded.id]
      );
      if (rows.length && rows[0].status === 'active') {
        req.user = rows[0];
      }
    }
  } catch {
    // Guest checkout allowed if token invalid/absent
  }
  next();
}

async function authenticateAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Admin authentication required' });
    }

    const decoded = jwt.verify(token, ADMIN_SECRET);
    if (decoded.type !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access denied' });
    }

    const [rows] = await pool.query(
      'SELECT id, full_name, email, role, status FROM admins WHERE id = ? LIMIT 1',
      [decoded.id]
    );
    if (!rows.length || rows[0].status !== 'active') {
      return res.status(403).json({ success: false, message: 'Admin account inactive or missing' });
    }

    req.admin = rows[0];
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired admin token' });
  }
}

function authorizeAdminRoles(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return res.status(403).json({ success: false, message: 'Insufficient admin permissions' });
    }
    next();
  };
}

module.exports = {
  signUserToken,
  signAdminToken,
  authenticateUser,
  optionalUser,
  authenticateAdmin,
  authorizeAdminRoles,
};
