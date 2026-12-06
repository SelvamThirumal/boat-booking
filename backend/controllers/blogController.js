const { pool } = require('../config/db');
const { slugify } = require('../utils/slugify');
const { getUploadedUrl } = require('../middleware/uploadMiddleware');

async function listBlogs(req, res, next) {
  try {
    const includeAll = req.query.includeAll === 'true' && Boolean(req.admin);
    const category = req.query.category;

    let sql = 'SELECT * FROM blogs WHERE 1=1';
    const params = [];

    if (!includeAll) {
      sql += " AND status = 'published'";
    }
    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }

    sql += ' ORDER BY published_at DESC, created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, blogs: rows });
  } catch (err) {
    next(err);
  }
}

async function getBlog(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const isNumeric = /^\d+$/.test(idOrSlug);
    const [rows] = await pool.query(
      `SELECT * FROM blogs WHERE ${isNumeric ? 'id = ?' : 'slug = ?'} LIMIT 1`,
      [idOrSlug]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }
    res.json({ success: true, blog: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function createBlog(req, res, next) {
  try {
    const { title, excerpt, content, cover_image_url, category, author_name, read_time_minutes, status } = req.body;
    const uploadedUrl = getUploadedUrl(req);
    const finalImage = uploadedUrl || cover_image_url;

    if (!title || !excerpt || !content || !finalImage) {
      return res.status(400).json({
        success: false,
        message: 'Title, excerpt, content, and cover image are required',
      });
    }

    const slug = `${slugify(title)}-${Date.now().toString().slice(-4)}`;
    const postStatus = status === 'draft' ? 'draft' : 'published';

    const [result] = await pool.query(
      `INSERT INTO blogs (title, slug, excerpt, content, cover_image_url, category, author_name, read_time_minutes, status, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        slug,
        excerpt.trim(),
        content.trim(),
        finalImage,
        category ? category.trim() : 'Travel Guide',
        author_name ? author_name.trim() : 'AzureLagoon Editorial',
        Number(read_time_minutes) || 4,
        postStatus,
        postStatus === 'published' ? new Date() : null,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM blogs WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Blog post created', blog: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function updateBlog(req, res, next) {
  try {
    const { id } = req.params;
    const [existingRows] = await pool.query('SELECT * FROM blogs WHERE id = ?', [id]);
    if (!existingRows.length) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }
    const existing = existingRows[0];
    const { title, excerpt, content, cover_image_url, category, author_name, read_time_minutes, status } = req.body;
    const uploadedUrl = getUploadedUrl(req);
    const finalImage = uploadedUrl || cover_image_url || existing.cover_image_url;
    const nextStatus = status !== undefined ? status : existing.status;
    const publishedAt =
      nextStatus === 'published' && !existing.published_at ? new Date() : existing.published_at;

    await pool.query(
      `UPDATE blogs SET
        title = ?, excerpt = ?, content = ?, cover_image_url = ?, category = ?,
        author_name = ?, read_time_minutes = ?, status = ?, published_at = ?
       WHERE id = ?`,
      [
        title !== undefined ? title.trim() : existing.title,
        excerpt !== undefined ? excerpt.trim() : existing.excerpt,
        content !== undefined ? content.trim() : existing.content,
        finalImage,
        category !== undefined ? category.trim() : existing.category,
        author_name !== undefined ? author_name.trim() : existing.author_name,
        read_time_minutes !== undefined ? Number(read_time_minutes) : existing.read_time_minutes,
        nextStatus,
        publishedAt,
        id,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM blogs WHERE id = ?', [id]);
    res.json({ success: true, message: 'Blog post updated', blog: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function deleteBlog(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM blogs WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }
    res.json({ success: true, message: 'Blog post deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
};
