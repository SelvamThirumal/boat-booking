const { pool } = require('../config/db');

async function listFaqs(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === 'true' && Boolean(req.admin);
    let sql = 'SELECT * FROM faqs WHERE 1=1';
    if (!includeInactive) sql += " AND status = 'active'";
    sql += ' ORDER BY display_order ASC, id ASC';
    const [rows] = await pool.query(sql);
    res.json({ success: true, faqs: rows });
  } catch (err) {
    next(err);
  }
}

async function createFaq(req, res, next) {
  try {
    const { question, answer, category, display_order, status } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ success: false, message: 'Question and answer are required' });
    }

    const [result] = await pool.query(
      'INSERT INTO faqs (question, answer, category, display_order, status) VALUES (?, ?, ?, ?, ?)',
      [
        question.trim(),
        answer.trim(),
        category ? category.trim() : 'General',
        Number(display_order) || 0,
        status === 'inactive' ? 'inactive' : 'active',
      ]
    );
    const [rows] = await pool.query('SELECT * FROM faqs WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'FAQ created', faq: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function updateFaq(req, res, next) {
  try {
    const { id } = req.params;
    const [existingRows] = await pool.query('SELECT * FROM faqs WHERE id = ?', [id]);
    if (!existingRows.length) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }
    const existing = existingRows[0];
    const { question, answer, category, display_order, status } = req.body;

    await pool.query(
      'UPDATE faqs SET question = ?, answer = ?, category = ?, display_order = ?, status = ? WHERE id = ?',
      [
        question !== undefined ? question.trim() : existing.question,
        answer !== undefined ? answer.trim() : existing.answer,
        category !== undefined ? category.trim() : existing.category,
        display_order !== undefined ? Number(display_order) : existing.display_order,
        status !== undefined ? status : existing.status,
        id,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM faqs WHERE id = ?', [id]);
    res.json({ success: true, message: 'FAQ updated', faq: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function deleteFaq(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM faqs WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }
    res.json({ success: true, message: 'FAQ deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listFaqs, createFaq, updateFaq, deleteFaq };
