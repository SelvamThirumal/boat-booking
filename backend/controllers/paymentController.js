const crypto = require('crypto');
const { pool } = require('../config/db');
const {
  createRazorpayOrder,
  verifyRazorpaySignature,
  signTestPaymentForSandbox,
  hasConfiguredRazorpayKeys,
} = require('../services/razorpayService');
const { sendBookingConfirmationEmail } = require('../services/emailService');

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

async function createOrder(req, res, next) {
  try {
    const { booking_id, payment_option } = req.body;
    if (!booking_id) {
      return res.status(400).json({ success: false, message: 'booking_id is required' });
    }

    const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [booking_id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const booking = rows[0];
    if (booking.booking_status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Cancelled booking cannot be paid' });
    }
    if (booking.payment_status === 'paid') {
      return res.status(400).json({ success: false, message: 'Booking is already paid in full' });
    }

    const option = payment_option || booking.payment_option || 'full';
    const amountToPay =
      option === 'advance' && Number(booking.paid_amount) === 0
        ? round2(Number(booking.total_amount) * 0.3)
        : round2(Number(booking.total_amount) - Number(booking.paid_amount));

    if (amountToPay <= 0) {
      return res.status(400).json({ success: false, message: 'No remaining amount to pay' });
    }

    const order = await createRazorpayOrder({
      amountInr: amountToPay,
      receipt: booking.booking_code,
      notes: {
        booking_id: String(booking.id),
        booking_code: booking.booking_code,
        payment_type: option,
      },
    });

    await pool.query(
      `INSERT INTO payments (booking_id, user_id, razorpay_order_id, payment_method, payment_type, amount, currency, status)
       VALUES (?, ?, ?, 'razorpay', ?, ?, 'INR', 'created')`,
      [booking.id, booking.user_id || null, order.orderId, option === 'advance' ? 'advance' : 'full', amountToPay]
    );

    res.json({
      success: true,
      order: {
        ...order,
        amount_inr: amountToPay,
        booking_code: booking.booking_code,
        customer_name: booking.customer_name,
        customer_email: booking.customer_email,
        customer_phone: booking.customer_phone,
        is_live_razorpay_keys: hasConfiguredRazorpayKeys(),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function createTestSignature(req, res, next) {
  try {
    const { razorpay_order_id } = req.body;
    if (!razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'razorpay_order_id is required' });
    }
    const paymentId = `pay_test_${crypto.randomBytes(6).toString('hex')}`;
    const signature = signTestPaymentForSandbox({
      orderId: razorpay_order_id,
      paymentId,
    });
    if (!signature) {
      return res.status(403).json({
        success: false,
        message: 'Test sandbox signature generator is disabled when live Razorpay keys are active',
      });
    }

    res.json({
      success: true,
      razorpay_order_id,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    });
  } catch (err) {
    next(err);
  }
}

async function verifyPayment(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const {
      booking_id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      payment_method = 'razorpay',
    } = req.body;

    if (!booking_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Incomplete Razorpay payment verification payload',
      });
    }

    const isSignatureValid = verifyRazorpaySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isSignatureValid) {
      await pool.query(
        "UPDATE payments SET status = 'failed' WHERE razorpay_order_id = ? AND status = 'created'",
        [razorpay_order_id]
      );
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed. Booking was NOT marked as paid.',
      });
    }

    await conn.beginTransaction();

    const [paymentRows] = await conn.query(
      'SELECT * FROM payments WHERE razorpay_order_id = ? AND booking_id = ? LIMIT 1 FOR UPDATE',
      [razorpay_order_id, booking_id]
    );
    if (!paymentRows.length) {
      throw Object.assign(new Error('Matching payment order record not found'), { statusCode: 404 });
    }
    const paymentRecord = paymentRows[0];

    const [bookingRows] = await conn.query(
      'SELECT * FROM bookings WHERE id = ? LIMIT 1 FOR UPDATE',
      [booking_id]
    );
    if (!bookingRows.length) {
      throw Object.assign(new Error('Booking record not found'), { statusCode: 404 });
    }
    const booking = bookingRows[0];

    if (paymentRecord.status === 'captured') {
      await conn.commit();
      return res.json({
        success: true,
        message: 'Payment already verified',
        booking_code: booking.booking_code,
      });
    }

    await conn.query(
      `UPDATE payments
       SET razorpay_payment_id = ?, razorpay_signature = ?, payment_method = ?, status = 'captured', paid_at = NOW(), raw_payload = ?
       WHERE id = ?`,
      [
        razorpay_payment_id,
        razorpay_signature,
        payment_method,
        JSON.stringify({ razorpay_order_id, razorpay_payment_id, payment_method }),
        paymentRecord.id,
      ]
    );

    const newPaidAmount = round2(Number(booking.paid_amount) + Number(paymentRecord.amount));
    const newDueAmount = round2(Math.max(0, Number(booking.total_amount) - newPaidAmount));
    const newPaymentStatus = newDueAmount <= 0.01 ? 'paid' : 'partial';

    await conn.query(
      `UPDATE bookings
       SET paid_amount = ?, due_amount = ?, payment_status = ?, booking_status = 'confirmed'
       WHERE id = ?`,
      [newPaidAmount, newDueAmount, newPaymentStatus, booking.id]
    );

    if (booking.coupon_id && Number(booking.paid_amount) === 0) {
      await conn.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?', [
        booking.coupon_id,
      ]);
    }

    await conn.commit();

    const [confirmedRows] = await pool.query(
      `SELECT b.*,
              d.name AS destination_name,
              p.name AS package_name, p.duration_minutes,
              bt.name AS boat_name, bt.category AS boat_category,
              bs.slot_label, bs.start_time, bs.end_time
       FROM bookings b
       JOIN destinations d ON b.destination_id = d.id
       JOIN packages p ON b.package_id = p.id
       JOIN boats bt ON b.boat_id = bt.id
       JOIN boat_schedules bs ON b.schedule_id = bs.id
       WHERE b.id = ?`,
      [booking.id]
    );

    const confirmedBooking = confirmedRows[0];
    sendBookingConfirmationEmail(confirmedBooking).catch((err) => {
      console.error(`[Email Service Error] Failed to send confirmation for ${booking.booking_code}:`, err.message);
    });

    res.json({
      success: true,
      message: 'Payment verified and booking confirmed',
      booking: confirmedBooking,
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

module.exports = {
  createOrder,
  createTestSignature,
  verifyPayment,
};
