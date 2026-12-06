const { pool } = require('../config/db');
const { slugify, parseJsonField, toJsonString } = require('../utils/slugify');
const { getUploadedUrl } = require('../middleware/uploadMiddleware');

function formatBoat(row) {
  return {
    ...row,
    base_price: Number(row.base_price),
    features: parseJsonField(row.features, []),
    safety_equipment: parseJsonField(row.safety_equipment, []),
  };
}

async function listBoats(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === 'true' && Boolean(req.admin);
    const category = req.query.category;

    let sql = 'SELECT * FROM boats WHERE 1=1';
    const params = [];

    if (!includeInactive) {
      sql += " AND status = 'active'";
    }
    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    sql += ' ORDER BY FIELD(category, "Speed Boat", "Motor Boat", "Family Boat", "Premium Boat", "Group Boat"), capacity ASC';

    const [rows] = await pool.query(sql, params);
    res.json({ success: true, boats: rows.map(formatBoat) });
  } catch (err) {
    next(err);
  }
}

async function getBoat(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const isNumeric = /^\d+$/.test(idOrSlug);
    const [rows] = await pool.query(
      `SELECT * FROM boats WHERE ${isNumeric ? 'id = ?' : 'slug = ?'} LIMIT 1`,
      [idOrSlug]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Boat not found' });
    }
    res.json({ success: true, boat: formatBoat(rows[0]) });
  } catch (err) {
    next(err);
  }
}

async function createBoat(req, res, next) {
  try {
    const {
      name,
      category,
      capacity,
      base_price,
      price_type,
      description,
      features,
      safety_equipment,
      image_url,
      availability_status,
      status,
    } = req.body;

    if (!name || !category || !capacity || !description) {
      return res.status(400).json({
        success: false,
        message: 'Boat name, category, capacity, and description are required',
      });
    }

    const uploadedUrl = getUploadedUrl(req);
    const finalImage = uploadedUrl || image_url;
    if (!finalImage) {
      return res.status(400).json({ success: false, message: 'Boat image is required' });
    }

    const slug = `${slugify(name)}-${Date.now().toString().slice(-4)}`;
    const [result] = await pool.query(
      `INSERT INTO boats
       (name, slug, category, capacity, base_price, price_type, description, features, safety_equipment, image_url, availability_status, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        slug,
        category,
        Number(capacity),
        Number(base_price) || 0,
        price_type === 'per_boat' ? 'per_boat' : 'per_person',
        description.trim(),
        toJsonString(features, []),
        toJsonString(safety_equipment, ['Life Jackets', 'First Aid Kit', 'Lifebuoy Ring']),
        finalImage,
        availability_status || 'available',
        status === 'inactive' ? 'inactive' : 'active',
      ]
    );

    const [rows] = await pool.query('SELECT * FROM boats WHERE id = ?', [result.insertId]);
    res.status(201).json({
      success: true,
      message: 'Boat added successfully',
      boat: formatBoat(rows[0]),
    });
  } catch (err) {
    next(err);
  }
}

async function updateBoat(req, res, next) {
  try {
    const { id } = req.params;
    const [existingRows] = await pool.query('SELECT * FROM boats WHERE id = ?', [id]);
    if (!existingRows.length) {
      return res.status(404).json({ success: false, message: 'Boat not found' });
    }
    const existing = existingRows[0];

    const {
      name,
      category,
      capacity,
      base_price,
      price_type,
      description,
      features,
      safety_equipment,
      image_url,
      availability_status,
      status,
    } = req.body;

    const uploadedUrl = getUploadedUrl(req);
    const finalImage = uploadedUrl || image_url || existing.image_url;

    await pool.query(
      `UPDATE boats SET
        name = ?, category = ?, capacity = ?, base_price = ?, price_type = ?,
        description = ?, features = ?, safety_equipment = ?, image_url = ?,
        availability_status = ?, status = ?
       WHERE id = ?`,
      [
        name !== undefined ? name.trim() : existing.name,
        category !== undefined ? category : existing.category,
        capacity !== undefined ? Number(capacity) : existing.capacity,
        base_price !== undefined ? Number(base_price) : existing.base_price,
        price_type !== undefined ? price_type : existing.price_type,
        description !== undefined ? description.trim() : existing.description,
        features !== undefined ? toJsonString(features, []) : existing.features,
        safety_equipment !== undefined ? toJsonString(safety_equipment, []) : existing.safety_equipment,
        finalImage,
        availability_status !== undefined ? availability_status : existing.availability_status,
        status !== undefined ? status : existing.status,
        id,
      ]
    );

    const [updated] = await pool.query('SELECT * FROM boats WHERE id = ?', [id]);
    res.json({
      success: true,
      message: 'Boat updated successfully',
      boat: formatBoat(updated[0]),
    });
  } catch (err) {
    next(err);
  }
}

async function deleteBoat(req, res, next) {
  try {
    const { id } = req.params;
    const [bookingCheck] = await pool.query('SELECT COUNT(*) AS cnt FROM bookings WHERE boat_id = ?', [id]);
    if (bookingCheck[0].cnt > 0) {
      await pool.query("UPDATE boats SET status = 'inactive', availability_status = 'retired' WHERE id = ?", [id]);
      return res.json({
        success: true,
        message: 'Boat has booking history and was marked inactive instead of deleted',
      });
    }

    const [result] = await pool.query('DELETE FROM boats WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Boat not found' });
    }
    res.json({ success: true, message: 'Boat deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listBoats,
  getBoat,
  createBoat,
  updateBoat,
  deleteBoat,
};
