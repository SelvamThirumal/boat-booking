const { pool } = require('../config/db');

async function listReviews(req, res, next) {
  try {
    const featured = req.query.featured === 'true';
    let sql = `SELECT r.*, p.name AS package_name FROM reviews r
               LEFT JOIN packages p ON p.id = r.package_id
               WHERE r.status = 'approved'`;
    if (featured) sql += ' AND r.is_featured = 1';
    sql += ' ORDER BY r.is_featured DESC, r.created_at DESC';
    const [rows] = await pool.query(sql);
    res.json({ success: true, reviews: rows });
  } catch (err) {
    next(err);
  }
}

async function submitReview(req, res, next) {
  try {
    const { package_id, booking_id, customer_name, customer_location, rating, title, comment } = req.body;
    const numRating = Number(rating);
    if (!customer_name || !comment || !numRating || numRating < 1 || numRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Name, rating (1-5), and review comment are required',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO reviews (user_id, booking_id, package_id, customer_name, customer_location, rating, title, comment, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        req.user ? req.user.id : null,
        booking_id ? Number(booking_id) : null,
        package_id ? Number(package_id) : null,
        customer_name.trim(),
        customer_location ? customer_location.trim() : null,
        numRating,
        title ? title.trim() : null,
        comment.trim(),
      ]
    );

    const [rows] = await pool.query('SELECT * FROM reviews WHERE id = ?', [result.insertId]);
    res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been submitted for approval.',
      review: rows[0],
    });
  } catch (err) {
    next(err);
  }
}

async function listAdminReviews(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, p.name AS package_name FROM reviews r
       LEFT JOIN packages p ON p.id = r.package_id
       ORDER BY r.created_at DESC`
    );
    res.json({ success: true, reviews: rows });
  } catch (err) {
    next(err);
  }
}

async function updateReview(req, res, next) {
  try {
    const { id } = req.params;
    const { status, is_featured } = req.body;
    await pool.query(
      'UPDATE reviews SET status = COALESCE(?, status), is_featured = COALESCE(?, is_featured) WHERE id = ?',
      [status || null, is_featured !== undefined ? (is_featured ? 1 : 0) : null, id]
    );
    const [rows] = await pool.query('SELECT * FROM reviews WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    res.json({ success: true, message: 'Review updated', review: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function deleteReview(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM reviews WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listReviews,
  submitReview,
  listAdminReviews,
  updateReview,
  deleteReview,
};
