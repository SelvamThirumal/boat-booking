const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const { isValidPhone } = require('../utils/validators');
const { getUploadedUrl } = require('../middleware/uploadMiddleware');

async function getProfile(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, full_name, email, phone, avatar_url, city, status, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { full_name, phone, city } = req.body;
    if (!full_name || !phone) {
      return res.status(400).json({ success: false, message: 'Full name and phone are required' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ success: false, message: 'Valid phone number is required' });
    }

    const avatarUrl = getUploadedUrl(req);
    if (avatarUrl) {
      await pool.query(
        'UPDATE users SET full_name = ?, phone = ?, city = ?, avatar_url = ? WHERE id = ?',
        [full_name.trim(), phone.trim(), city ? city.trim() : null, avatarUrl, req.user.id]
      );
    } else {
      await pool.query(
        'UPDATE users SET full_name = ?, phone = ?, city = ? WHERE id = ?',
        [full_name.trim(), phone.trim(), city ? city.trim() : null, req.user.id]
      );
    }

    const [rows] = await pool.query(
      'SELECT id, full_name, email, phone, avatar_url, city, status, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    res.json({ success: true, message: 'Profile updated successfully', user: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password || String(new_password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password (min 6 chars) are required',
      });
    }

    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    const valid = await bcrypt.compare(current_password, rows[0].password_hash);
    if (!valid) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    const nextHash = await bcrypt.hash(new_password, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [nextHash, req.user.id]);

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
}

async function getMyBookings(req, res, next) {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*,
              d.name AS destination_name, d.image_url AS destination_image,
              p.name AS package_name, p.duration_minutes,
              bt.name AS boat_name, bt.category AS boat_category,
              bs.slot_label, bs.start_time, bs.end_time
       FROM bookings b
       JOIN destinations d ON b.destination_id = d.id
       JOIN packages p ON b.package_id = p.id
       JOIN boats bt ON b.boat_id = bt.id
       JOIN boat_schedules bs ON b.schedule_id = bs.id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );

    res.json({ success: true, bookings });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getMyBookings,
};
