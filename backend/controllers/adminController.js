const { pool } = require('../config/db');
const { getTodayIST } = require('../utils/validators');

async function getDashboardStats(req, res, next) {
  try {
    const today = getTodayIST();

    const [[bookingCounts]] = await pool.query(
      `SELECT
        COUNT(*) AS total_bookings,
        SUM(CASE WHEN DATE(created_at) = ? OR booking_date = ? THEN 1 ELSE 0 END) AS todays_bookings,
        SUM(CASE WHEN booking_status = 'pending' THEN 1 ELSE 0 END) AS pending_bookings,
        SUM(CASE WHEN booking_status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed_bookings,
        SUM(CASE WHEN booking_status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_bookings,
        SUM(CASE WHEN booking_status = 'completed' THEN 1 ELSE 0 END) AS completed_bookings,
        COALESCE(SUM(CASE WHEN payment_status IN ('paid','partial') THEN paid_amount ELSE 0 END), 0) AS total_revenue
       FROM bookings`,
      [today, today]
    );

    const [[userCount]] = await pool.query('SELECT COUNT(*) AS total_customers FROM users');
    const [[msgCount]] = await pool.query("SELECT COUNT(*) AS unread_messages FROM contact_messages WHERE status = 'new'");
    const [[pendingReviews]] = await pool.query("SELECT COUNT(*) AS pending_reviews FROM reviews WHERE status = 'pending'");

    const [recentBookings] = await pool.query(
      `SELECT b.id, b.booking_code, b.customer_name, b.customer_phone, b.booking_date,
              b.passenger_count, b.total_amount, b.paid_amount, b.booking_status, b.payment_status,
              d.name AS destination_name, p.name AS package_name, bt.name AS boat_name, bs.slot_label
       FROM bookings b
       JOIN destinations d ON b.destination_id = d.id
       JOIN packages p ON b.package_id = p.id
       JOIN boats bt ON b.boat_id = bt.id
       JOIN boat_schedules bs ON b.schedule_id = bs.id
       ORDER BY b.created_at DESC
       LIMIT 8`
    );

    const [topPackages] = await pool.query(
      `SELECT p.id, p.name, COUNT(b.id) AS booking_count,
              COALESCE(SUM(b.paid_amount), 0) AS revenue
       FROM packages p
       LEFT JOIN bookings b ON b.package_id = p.id AND b.booking_status != 'cancelled'
       GROUP BY p.id, p.name
       ORDER BY booking_count DESC
       LIMIT 5`
    );

    res.json({
      success: true,
      stats: {
        total_bookings: Number(bookingCounts.total_bookings || 0),
        todays_bookings: Number(bookingCounts.todays_bookings || 0),
        total_customers: Number(userCount.total_customers || 0),
        total_revenue: Number(bookingCounts.total_revenue || 0),
        pending_bookings: Number(bookingCounts.pending_bookings || 0),
        confirmed_bookings: Number(bookingCounts.confirmed_bookings || 0),
        cancelled_bookings: Number(bookingCounts.cancelled_bookings || 0),
        completed_bookings: Number(bookingCounts.completed_bookings || 0),
        unread_messages: Number(msgCount.unread_messages || 0),
        pending_reviews: Number(pendingReviews.pending_reviews || 0),
      },
      recentBookings,
      topPackages,
    });
  } catch (err) {
    next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.phone, u.city, u.status, u.created_at,
              COUNT(b.id) AS total_bookings,
              COALESCE(SUM(b.paid_amount), 0) AS total_spent
       FROM users u
       LEFT JOIN bookings b ON b.user_id = u.id
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    );
    res.json({ success: true, users: rows });
  } catch (err) {
    next(err);
  }
}

async function updateUserStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const [result] = await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, message: `User ${status}` });
  } catch (err) {
    next(err);
  }
}

async function listBookings(req, res, next) {
  try {
    const { status, date } = req.query;
    let sql = `SELECT b.*,
                      d.name AS destination_name,
                      p.name AS package_name,
                      bt.name AS boat_name, bt.category AS boat_category,
                      bs.slot_label
               FROM bookings b
               JOIN destinations d ON b.destination_id = d.id
               JOIN packages p ON b.package_id = p.id
               JOIN boats bt ON b.boat_id = bt.id
               JOIN boat_schedules bs ON b.schedule_id = bs.id
               WHERE 1=1`;
    const params = [];

    if (status && status !== 'all') {
      sql += ' AND b.booking_status = ?';
      params.push(status);
    }
    if (date) {
      sql += ' AND b.booking_date = ?';
      params.push(date);
    }
    sql += ' ORDER BY b.created_at DESC';

    const [rows] = await pool.query(sql, params);
    res.json({ success: true, bookings: rows });
  } catch (err) {
    next(err);
  }
}

async function updateBookingStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { booking_status, payment_status, mark_balance_paid } = req.body;

    const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    const booking = rows[0];

    let paidAmount = Number(booking.paid_amount);
    let dueAmount = Number(booking.due_amount);
    let nextPaymentStatus = payment_status || booking.payment_status;

    if (mark_balance_paid === true) {
      paidAmount = Number(booking.total_amount);
      dueAmount = 0;
      nextPaymentStatus = 'paid';
    }

    await pool.query(
      `UPDATE bookings SET booking_status = ?, payment_status = ?, paid_amount = ?, due_amount = ? WHERE id = ?`,
      [
        booking_status || booking.booking_status,
        nextPaymentStatus,
        paidAmount,
        dueAmount,
        id,
      ]
    );

    const [updated] = await pool.query('SELECT * FROM bookings WHERE id = ?', [id]);
    res.json({ success: true, message: 'Booking updated', booking: updated[0] });
  } catch (err) {
    next(err);
  }
}

async function listPayments(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT pay.*, b.booking_code, b.customer_name, b.customer_email, b.booking_date
       FROM payments pay
       JOIN bookings b ON b.id = pay.booking_id
       ORDER BY pay.created_at DESC`
    );
    res.json({ success: true, payments: rows });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboardStats,
  listUsers,
  updateUserStatus,
  listBookings,
  updateBookingStatus,
  listPayments,
};
