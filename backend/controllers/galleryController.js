const { pool } = require('../config/db');
const { getUploadedUrl } = require('../middleware/uploadMiddleware');

async function listGallery(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === 'true' && Boolean(req.admin);
    const { category, instagram } = req.query;

    let sql = 'SELECT * FROM gallery WHERE 1=1';
    const params = [];

    if (!includeInactive) {
      sql += " AND status = 'active'";
    }
    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (instagram === 'true') {
      sql += ' AND is_instagram = 1';
    }

    sql += ' ORDER BY display_order ASC, created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json({
      success: true,
      items: rows.map((r) => ({ ...r, is_instagram: Boolean(r.is_instagram) })),
    });
  } catch (err) {
    next(err);
  }
}

async function createGalleryItem(req, res, next) {
  try {
    const { title, caption, category, image_url, is_instagram, display_order, status } = req.body;
    const uploadedUrl = getUploadedUrl(req);
    const finalImage = uploadedUrl || image_url;

    if (!title || !finalImage) {
      return res.status(400).json({ success: false, message: 'Title and image are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO gallery (title, caption, category, image_url, is_instagram, display_order, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        caption ? caption.trim() : null,
        category || 'Backwaters',
        finalImage,
        is_instagram === true || is_instagram === 'true' || is_instagram === '1' ? 1 : 0,
        Number(display_order) || 0,
        status === 'inactive' ? 'inactive' : 'active',
      ]
    );

    const [rows] = await pool.query('SELECT * FROM gallery WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Gallery image added', item: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function updateGalleryItem(req, res, next) {
  try {
    const { id } = req.params;
    const [existingRows] = await pool.query('SELECT * FROM gallery WHERE id = ?', [id]);
    if (!existingRows.length) {
      return res.status(404).json({ success: false, message: 'Gallery item not found' });
    }
    const existing = existingRows[0];

    const { title, caption, category, image_url, is_instagram, display_order, status } = req.body;
    const uploadedUrl = getUploadedUrl(req);
    const finalImage = uploadedUrl || image_url || existing.image_url;

    await pool.query(
      `UPDATE gallery SET title = ?, caption = ?, category = ?, image_url = ?, is_instagram = ?, display_order = ?, status = ?
       WHERE id = ?`,
      [
        title !== undefined ? title.trim() : existing.title,
        caption !== undefined ? caption : existing.caption,
        category !== undefined ? category : existing.category,
        finalImage,
        is_instagram !== undefined
          ? (is_instagram === true || is_instagram === 'true' || is_instagram === '1' || is_instagram === 1 ? 1 : 0)
          : existing.is_instagram,
        display_order !== undefined ? Number(display_order) : existing.display_order,
        status !== undefined ? status : existing.status,
        id,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM gallery WHERE id = ?', [id]);
    res.json({ success: true, message: 'Gallery item updated', item: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function deleteGalleryItem(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM gallery WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Gallery item not found' });
    }
    res.json({ success: true, message: 'Gallery item deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
};
