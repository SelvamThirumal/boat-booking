const { pool } = require('../config/db');
const { isValidEmail, isValidPhone } = require('../utils/validators');

async function submitContactMessage(req, res, next) {
  try {
    const { full_name, email, phone, subject, message } = req.body;
    if (!full_name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, subject, and message are required',
      });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email' });
    }

    const [result] = await pool.query(
      'INSERT INTO contact_messages (full_name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
      [full_name.trim(), email.trim().toLowerCase(), phone ? phone.trim() : null, subject.trim(), message.trim()]
    );

    const [rows] = await pool.query('SELECT * FROM contact_messages WHERE id = ?', [result.insertId]);
    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Our concierge team will respond shortly.',
      contact: rows[0],
    });
  } catch (err) {
    next(err);
  }
}

async function submitChatbotLead(req, res, next) {
  try {
    const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
    if (!isValidPhone(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid international phone number',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO contact_messages (full_name, email, phone, subject, message)
       VALUES (?, NULL, ?, ?, ?)`,
      [
        'Chatbot visitor',
        phone,
        'Chatbot booking inquiry',
        'Guest shared their phone number through the booking chatbot and requested boat and slot information.',
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Your phone number was saved for the booking team. WhatsApp was not opened.',
      lead_id: result.insertId,
    });
  } catch (err) {
    next(err);
  }
}

async function listContactMessages(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
    res.json({ success: true, messages: rows });
  } catch (err) {
    next(err);
  }
}

async function updateContactMessage(req, res, next) {
  try {
    const { id } = req.params;
    const { status, admin_notes } = req.body;
    await pool.query(
      'UPDATE contact_messages SET status = COALESCE(?, status), admin_notes = COALESCE(?, admin_notes) WHERE id = ?',
      [status || null, admin_notes !== undefined ? admin_notes : null, id]
    );
    const [rows] = await pool.query('SELECT * FROM contact_messages WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }
    res.json({ success: true, message: 'Message updated', contact: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function deleteContactMessage(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM contact_messages WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }
    res.json({ success: true, message: 'Message deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  submitContactMessage,
  submitChatbotLead,
  listContactMessages,
  updateContactMessage,
  deleteContactMessage,
};
