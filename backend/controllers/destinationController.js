const { pool } = require('../config/db');
const { slugify, parseJsonField, toJsonString } = require('../utils/slugify');
const { getUploadedUrl } = require('../middleware/uploadMiddleware');

function formatDestination(row) {
  return {
    ...row,
    highlights: parseJsonField(row.highlights, []),
    is_popular: Boolean(row.is_popular),
  };
}

async function listDestinations(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === 'true' && Boolean(req.admin);
    const popularOnly = req.query.popular === 'true';

    let sql = 'SELECT * FROM destinations WHERE 1=1';
    const params = [];

    if (!includeInactive) {
      sql += ' AND status = ?';
      params.push('active');
    }
    if (popularOnly) {
      sql += ' AND is_popular = 1';
    }
    sql += ' ORDER BY display_order ASC, id ASC';

    const [rows] = await pool.query(sql, params);
    res.json({ success: true, destinations: rows.map(formatDestination) });
  } catch (err) {
    next(err);
  }
}

async function getDestination(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const isNumeric = /^\d+$/.test(idOrSlug);
    const [rows] = await pool.query(
      `SELECT * FROM destinations WHERE ${isNumeric ? 'id = ?' : 'slug = ?'} LIMIT 1`,
      [idOrSlug]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Destination not found' });
    }

    const destination = formatDestination(rows[0]);
    const [packages] = await pool.query(
      `SELECT p.* FROM packages p
       JOIN package_destinations pd ON pd.package_id = p.id
       WHERE pd.destination_id = ? AND p.status = 'active'
       ORDER BY p.is_featured DESC, p.base_price ASC`,
      [destination.id]
    );

    res.json({
      success: true,
      destination,
      packages: packages.map((pkg) => ({
        ...pkg,
        included_facilities: parseJsonField(pkg.included_facilities, []),
        is_featured: Boolean(pkg.is_featured),
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function createDestination(req, res, next) {
  try {
    const {
      name,
      tagline,
      description,
      location_details,
      latitude,
      longitude,
      highlights,
      best_time,
      image_url,
      is_popular,
      display_order,
      status,
    } = req.body;

    if (!name || !description || !location_details) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, and location details are required',
      });
    }

    const uploadedUrl = getUploadedUrl(req);
    const finalImage = uploadedUrl || image_url;
    if (!finalImage) {
      return res.status(400).json({ success: false, message: 'Destination image is required' });
    }

    const baseSlug = slugify(name);
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const [result] = await pool.query(
      `INSERT INTO destinations
       (name, slug, tagline, description, location_details, latitude, longitude, highlights, best_time, image_url, is_popular, display_order, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        slug,
        tagline ? tagline.trim() : null,
        description.trim(),
        location_details.trim(),
        latitude ? Number(latitude) : null,
        longitude ? Number(longitude) : null,
        toJsonString(highlights, []),
        best_time ? best_time.trim() : null,
        finalImage,
        is_popular === true || is_popular === 'true' || is_popular === '1' ? 1 : 0,
        Number(display_order) || 0,
        status === 'inactive' ? 'inactive' : 'active',
      ]
    );

    const [rows] = await pool.query('SELECT * FROM destinations WHERE id = ?', [result.insertId]);
    res.status(201).json({
      success: true,
      message: 'Destination created successfully',
      destination: formatDestination(rows[0]),
    });
  } catch (err) {
    next(err);
  }
}

async function updateDestination(req, res, next) {
  try {
    const { id } = req.params;
    const [existingRows] = await pool.query('SELECT * FROM destinations WHERE id = ?', [id]);
    if (!existingRows.length) {
      return res.status(404).json({ success: false, message: 'Destination not found' });
    }
    const existing = existingRows[0];

    const {
      name,
      tagline,
      description,
      location_details,
      latitude,
      longitude,
      highlights,
      best_time,
      image_url,
      is_popular,
      display_order,
      status,
    } = req.body;

    const uploadedUrl = getUploadedUrl(req);
    const finalImage = uploadedUrl || image_url || existing.image_url;

    await pool.query(
      `UPDATE destinations SET
        name = ?, tagline = ?, description = ?, location_details = ?,
        latitude = ?, longitude = ?, highlights = ?, best_time = ?,
        image_url = ?, is_popular = ?, display_order = ?, status = ?
       WHERE id = ?`,
      [
        name !== undefined ? name.trim() : existing.name,
        tagline !== undefined ? tagline.trim() : existing.tagline,
        description !== undefined ? description.trim() : existing.description,
        location_details !== undefined ? location_details.trim() : existing.location_details,
        latitude !== undefined ? (latitude ? Number(latitude) : null) : existing.latitude,
        longitude !== undefined ? (longitude ? Number(longitude) : null) : existing.longitude,
        highlights !== undefined ? toJsonString(highlights, []) : existing.highlights,
        best_time !== undefined ? best_time.trim() : existing.best_time,
        finalImage,
        is_popular !== undefined
          ? (is_popular === true || is_popular === 'true' || is_popular === '1' || is_popular === 1 ? 1 : 0)
          : existing.is_popular,
        display_order !== undefined ? Number(display_order) : existing.display_order,
        status !== undefined ? status : existing.status,
        id,
      ]
    );

    const [updated] = await pool.query('SELECT * FROM destinations WHERE id = ?', [id]);
    res.json({
      success: true,
      message: 'Destination updated successfully',
      destination: formatDestination(updated[0]),
    });
  } catch (err) {
    next(err);
  }
}

async function deleteDestination(req, res, next) {
  try {
    const { id } = req.params;
    const [bookingCheck] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM bookings WHERE destination_id = ?',
      [id]
    );
    if (bookingCheck[0].cnt > 0) {
      await pool.query("UPDATE destinations SET status = 'inactive' WHERE id = ?", [id]);
      return res.json({
        success: true,
        message: 'Destination has existing bookings and was deactivated instead of permanently deleted',
      });
    }

    const [result] = await pool.query('DELETE FROM destinations WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Destination not found' });
    }
    res.json({ success: true, message: 'Destination deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listDestinations,
  getDestination,
  createDestination,
  updateDestination,
  deleteDestination,
};
