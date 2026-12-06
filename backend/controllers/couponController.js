const { pool } = require('../config/db');
const { getTodayIST } = require('../utils/validators');

async function listPublicCoupons(req, res, next) {
  try {
    const today = getTodayIST();
    const [rows] = await pool.query(
      `SELECT id, code, title, description, discount_type, discount_value, min_order_amount, max_discount_amount, valid_from, valid_until
       FROM coupons
       WHERE status = 'active' AND valid_from <= ? AND valid_until >= ?
       ORDER BY discount_value DESC`,
      [today, today]
    );
    res.json({ success: true, coupons: rows });
  } catch (err) {
    next(err);
  }
}

async function validateCoupon(req, res, next) {
  try {
    const { code, order_amount = 0 } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Coupon code is required' });
    }
    const today = getTodayIST();
    const [rows] = await pool.query(
      `SELECT * FROM coupons WHERE code = ? AND status = 'active' AND valid_from <= ? AND valid_until >= ? LIMIT 1`,
      [String(code).trim().toUpperCase(), today, today]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Invalid or expired coupon code' });
    }

    const coupon = rows[0];
    if (coupon.usage_limit !== null && Number(coupon.used_count) >= Number(coupon.usage_limit)) {
      return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
    }

    const subtotal = Number(order_amount);
    if (subtotal < Number(coupon.min_order_amount)) {
      return res.status(400).json({
        success: false,
        message: `Minimum order of INR ${coupon.min_order_amount} required for ${coupon.code}`,
      });
    }

    let discount =
      coupon.discount_type === 'percentage'
        ? (subtotal * Number(coupon.discount_value)) / 100
        : Number(coupon.discount_value);
    if (coupon.discount_type === 'percentage' && coupon.max_discount_amount !== null) {
      discount = Math.min(discount, Number(coupon.max_discount_amount));
    }
    discount = Math.round(Math.min(discount, subtotal) * 100) / 100;

    res.json({
      success: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        title: coupon.title,
        discount_type: coupon.discount_type,
        discount_value: Number(coupon.discount_value),
        discount_amount: discount,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function listAdminCoupons(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json({ success: true, coupons: rows });
  } catch (err) {
    next(err);
  }
}

async function createCoupon(req, res, next) {
  try {
    const {
      code,
      title,
      description,
      discount_type,
      discount_value,
      min_order_amount,
      max_discount_amount,
      usage_limit,
      valid_from,
      valid_until,
      status,
    } = req.body;

    if (!code || !title || !discount_value || !valid_from || !valid_until) {
      return res.status(400).json({
        success: false,
        message: 'Code, title, discount value, valid_from, and valid_until are required',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO coupons
       (code, title, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, valid_from, valid_until, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(code).trim().toUpperCase(),
        title.trim(),
        description ? description.trim() : null,
        discount_type === 'fixed' ? 'fixed' : 'percentage',
        Number(discount_value),
        Number(min_order_amount) || 0,
        max_discount_amount ? Number(max_discount_amount) : null,
        usage_limit ? Number(usage_limit) : null,
        valid_from,
        valid_until,
        status === 'inactive' ? 'inactive' : 'active',
      ]
    );

    const [rows] = await pool.query('SELECT * FROM coupons WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Coupon created', coupon: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function updateCoupon(req, res, next) {
  try {
    const { id } = req.params;
    const [existingRows] = await pool.query('SELECT * FROM coupons WHERE id = ?', [id]);
    if (!existingRows.length) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }
    const existing = existingRows[0];
    const {
      code,
      title,
      description,
      discount_type,
      discount_value,
      min_order_amount,
      max_discount_amount,
      usage_limit,
      valid_from,
      valid_until,
      status,
    } = req.body;

    await pool.query(
      `UPDATE coupons SET
        code = ?, title = ?, description = ?, discount_type = ?, discount_value = ?,
        min_order_amount = ?, max_discount_amount = ?, usage_limit = ?,
        valid_from = ?, valid_until = ?, status = ?
       WHERE id = ?`,
      [
        code !== undefined ? String(code).trim().toUpperCase() : existing.code,
        title !== undefined ? title.trim() : existing.title,
        description !== undefined ? description : existing.description,
        discount_type !== undefined ? discount_type : existing.discount_type,
        discount_value !== undefined ? Number(discount_value) : existing.discount_value,
        min_order_amount !== undefined ? Number(min_order_amount) : existing.min_order_amount,
        max_discount_amount !== undefined
          ? (max_discount_amount ? Number(max_discount_amount) : null)
          : existing.max_discount_amount,
        usage_limit !== undefined ? (usage_limit ? Number(usage_limit) : null) : existing.usage_limit,
        valid_from !== undefined ? valid_from : existing.valid_from,
        valid_until !== undefined ? valid_until : existing.valid_until,
        status !== undefined ? status : existing.status,
        id,
      ]
    );

    const [updated] = await pool.query('SELECT * FROM coupons WHERE id = ?', [id]);
    res.json({ success: true, message: 'Coupon updated', coupon: updated[0] });
  } catch (err) {
    next(err);
  }
}

async function deleteCoupon(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM coupons WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listPublicCoupons,
  validateCoupon,
  listAdminCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};
