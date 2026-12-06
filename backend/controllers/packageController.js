const { pool } = require('../config/db');
const { slugify, parseJsonField, toJsonString } = require('../utils/slugify');
const { getUploadedUrl } = require('../middleware/uploadMiddleware');

function formatPackage(row, destinations = []) {
  return {
    ...row,
    base_price: Number(row.base_price),
    included_facilities: parseJsonField(row.included_facilities, []),
    is_featured: Boolean(row.is_featured),
    destinations,
  };
}

async function listPackages(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === 'true' && Boolean(req.admin);
    const featuredOnly = req.query.featured === 'true';
    const destinationId = req.query.destination_id ? Number(req.query.destination_id) : null;

    let sql = 'SELECT DISTINCT p.* FROM packages p';
    const params = [];

    if (destinationId) {
      sql += ' JOIN package_destinations pd ON pd.package_id = p.id';
    }
    sql += ' WHERE 1=1';

    if (!includeInactive) {
      sql += ' AND p.status = ?';
      params.push('active');
    }
    if (featuredOnly) {
      sql += ' AND p.is_featured = 1';
    }
    if (destinationId) {
      sql += ' AND pd.destination_id = ?';
      params.push(destinationId);
    }

    sql += ' ORDER BY p.is_featured DESC, p.base_price ASC';

    const [packages] = await pool.query(sql, params);
    const [mappings] = await pool.query(
      `SELECT pd.package_id, pd.stop_order, d.id, d.name, d.slug, d.image_url
       FROM package_destinations pd
       JOIN destinations d ON d.id = pd.destination_id
       ORDER BY pd.stop_order ASC`
    );

    const destByPkg = {};
    for (const m of mappings) {
      if (!destByPkg[m.package_id]) destByPkg[m.package_id] = [];
      destByPkg[m.package_id].push(m);
    }

    res.json({
      success: true,
      packages: packages.map((pkg) => formatPackage(pkg, destByPkg[pkg.id] || [])),
    });
  } catch (err) {
    next(err);
  }
}

async function getPackage(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const isNumeric = /^\d+$/.test(idOrSlug);
    const [rows] = await pool.query(
      `SELECT * FROM packages WHERE ${isNumeric ? 'id = ?' : 'slug = ?'} LIMIT 1`,
      [idOrSlug]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    const pkg = rows[0];
    const [destinations] = await pool.query(
      `SELECT d.*, pd.stop_order FROM destinations d
       JOIN package_destinations pd ON pd.destination_id = d.id
       WHERE pd.package_id = ?
       ORDER BY pd.stop_order ASC`,
      [pkg.id]
    );

    const [schedules] = await pool.query(
      `SELECT * FROM boat_schedules WHERE package_id = ? AND status = 'active' ORDER BY start_time ASC`,
      [pkg.id]
    );

    const [reviews] = await pool.query(
      `SELECT * FROM reviews WHERE package_id = ? AND status = 'approved' ORDER BY created_at DESC LIMIT 10`,
      [pkg.id]
    );

    res.json({
      success: true,
      package: formatPackage(
        pkg,
        destinations.map((d) => ({ ...d, highlights: parseJsonField(d.highlights, []) }))
      ),
      schedules,
      reviews,
    });
  } catch (err) {
    next(err);
  }
}

async function createPackage(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const {
      name,
      short_description,
      description,
      duration_minutes,
      base_price,
      min_passengers,
      max_passengers,
      included_facilities,
      safety_info,
      image_url,
      is_featured,
      status,
      destination_ids,
    } = req.body;

    if (!name || !short_description || !description || !duration_minutes || !base_price) {
      return res.status(400).json({
        success: false,
        message: 'Name, short description, description, duration, and price are required',
      });
    }

    const uploadedUrl = getUploadedUrl(req);
    const finalImage = uploadedUrl || image_url;
    if (!finalImage) {
      return res.status(400).json({ success: false, message: 'Package image is required' });
    }

    await conn.beginTransaction();
    const slug = `${slugify(name)}-${Date.now().toString().slice(-4)}`;

    const [result] = await conn.query(
      `INSERT INTO packages
       (name, slug, short_description, description, duration_minutes, base_price, min_passengers, max_passengers, included_facilities, safety_info, image_url, is_featured, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        slug,
        short_description.trim(),
        description.trim(),
        Number(duration_minutes),
        Number(base_price),
        Number(min_passengers) || 1,
        Number(max_passengers) || 20,
        toJsonString(included_facilities, []),
        safety_info ? safety_info.trim() : 'Life jackets mandatory for all passengers.',
        finalImage,
        is_featured === true || is_featured === 'true' || is_featured === '1' ? 1 : 0,
        status === 'inactive' ? 'inactive' : 'active',
      ]
    );

    const pkgId = result.insertId;
    let parsedDestIds = [];
    if (destination_ids) {
      parsedDestIds = Array.isArray(destination_ids)
        ? destination_ids
        : parseJsonField(destination_ids, String(destination_ids).split(',').map((s) => Number(s.trim())));
    }

    for (let i = 0; i < parsedDestIds.length; i++) {
      const dId = Number(parsedDestIds[i]);
      if (dId) {
        await conn.query(
          'INSERT IGNORE INTO package_destinations (package_id, destination_id, stop_order) VALUES (?, ?, ?)',
          [pkgId, dId, i + 1]
        );
      }
    }

    // Create default departure slots if none added yet
    const defaultSlots = [
      ['Morning Breeze (08:30 AM)', '08:30:00', '10:00:00'],
      ['Mid-Morning Cruise (10:30 AM)', '10:30:00', '12:00:00'],
      ['Afternoon Lagoon (02:30 PM)', '14:30:00', '16:00:00'],
      ['Golden Sunset (04:30 PM)', '16:30:00', '18:00:00'],
    ];
    for (const [label, start, end] of defaultSlots) {
      await conn.query(
        'INSERT INTO boat_schedules (package_id, slot_label, start_time, end_time, max_slots_capacity, status) VALUES (?, ?, ?, ?, ?, ?)',
        [pkgId, label, start, end, Number(max_passengers) || 20, 'active']
      );
    }

    await conn.commit();
    const [rows] = await pool.query('SELECT * FROM packages WHERE id = ?', [pkgId]);
    res.status(201).json({
      success: true,
      message: 'Package created successfully',
      package: formatPackage(rows[0]),
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

async function updatePackage(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;
    const [existingRows] = await conn.query('SELECT * FROM packages WHERE id = ?', [id]);
    if (!existingRows.length) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }
    const existing = existingRows[0];

    const {
      name,
      short_description,
      description,
      duration_minutes,
      base_price,
      min_passengers,
      max_passengers,
      included_facilities,
      safety_info,
      image_url,
      is_featured,
      status,
      destination_ids,
    } = req.body;

    const uploadedUrl = getUploadedUrl(req);
    const finalImage = uploadedUrl || image_url || existing.image_url;

    await conn.beginTransaction();
    await conn.query(
      `UPDATE packages SET
        name = ?, short_description = ?, description = ?, duration_minutes = ?,
        base_price = ?, min_passengers = ?, max_passengers = ?, included_facilities = ?,
        safety_info = ?, image_url = ?, is_featured = ?, status = ?
       WHERE id = ?`,
      [
        name !== undefined ? name.trim() : existing.name,
        short_description !== undefined ? short_description.trim() : existing.short_description,
        description !== undefined ? description.trim() : existing.description,
        duration_minutes !== undefined ? Number(duration_minutes) : existing.duration_minutes,
        base_price !== undefined ? Number(base_price) : existing.base_price,
        min_passengers !== undefined ? Number(min_passengers) : existing.min_passengers,
        max_passengers !== undefined ? Number(max_passengers) : existing.max_passengers,
        included_facilities !== undefined ? toJsonString(included_facilities, []) : existing.included_facilities,
        safety_info !== undefined ? safety_info.trim() : existing.safety_info,
        finalImage,
        is_featured !== undefined
          ? (is_featured === true || is_featured === 'true' || is_featured === '1' || is_featured === 1 ? 1 : 0)
          : existing.is_featured,
        status !== undefined ? status : existing.status,
        id,
      ]
    );

    if (destination_ids !== undefined) {
      await conn.query('DELETE FROM package_destinations WHERE package_id = ?', [id]);
      const parsedDestIds = Array.isArray(destination_ids)
        ? destination_ids
        : parseJsonField(destination_ids, String(destination_ids).split(',').map((s) => Number(s.trim())));
      for (let i = 0; i < parsedDestIds.length; i++) {
        const dId = Number(parsedDestIds[i]);
        if (dId) {
          await conn.query(
            'INSERT IGNORE INTO package_destinations (package_id, destination_id, stop_order) VALUES (?, ?, ?)',
            [id, dId, i + 1]
          );
        }
      }
    }

    await conn.commit();
    const [updated] = await pool.query('SELECT * FROM packages WHERE id = ?', [id]);
    res.json({
      success: true,
      message: 'Package updated successfully',
      package: formatPackage(updated[0]),
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

async function deletePackage(req, res, next) {
  try {
    const { id } = req.params;
    const [bookingCheck] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM bookings WHERE package_id = ?',
      [id]
    );
    if (bookingCheck[0].cnt > 0) {
      await pool.query("UPDATE packages SET status = 'inactive' WHERE id = ?", [id]);
      return res.json({
        success: true,
        message: 'Package has existing bookings and was deactivated instead of deleted',
      });
    }

    const [result] = await pool.query('DELETE FROM packages WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }
    res.json({ success: true, message: 'Package deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listPackages,
  getPackage,
  createPackage,
  updatePackage,
  deletePackage,
};
