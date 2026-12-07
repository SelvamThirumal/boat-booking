const crypto = require('crypto');
const { pool } = require('../config/db');
const {
  isValidEmail,
  isValidPhone,
  isValidFutureOrTodayDate,
  getTodayIST,
} = require('../utils/validators');
const { generateBookingInvoicePdf } = require('../services/pdfService');
const { sendAdminBookingWhatsAppNotification } = require('../services/whatsappService');

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

async function computeCouponDiscount(conn, couponCode, subtotal) {
  if (!couponCode) return { coupon: null, discountAmount: 0 };
  const code = String(couponCode).trim().toUpperCase();
  const today = getTodayIST();

  const [rows] = await conn.query(
    `SELECT * FROM coupons
     WHERE code = ? AND status = 'active'
       AND valid_from <= ? AND valid_until >= ?
     LIMIT 1 FOR UPDATE`,
    [code, today, today]
  );

  if (!rows.length) {
    throw Object.assign(new Error('Invalid or expired coupon code'), { statusCode: 400 });
  }

  const coupon = rows[0];
  if (coupon.usage_limit !== null && Number(coupon.used_count) >= Number(coupon.usage_limit)) {
    throw Object.assign(new Error('Coupon usage limit reached'), { statusCode: 400 });
  }
  if (subtotal < Number(coupon.min_order_amount)) {
    throw Object.assign(
      new Error(`Minimum order amount for ${coupon.code} is INR ${coupon.min_order_amount}`),
      { statusCode: 400 }
    );
  }

  let discount = 0;
  if (coupon.discount_type === 'percentage') {
    discount = (subtotal * Number(coupon.discount_value)) / 100;
    if (coupon.max_discount_amount !== null) {
      discount = Math.min(discount, Number(coupon.max_discount_amount));
    }
  } else {
    discount = Number(coupon.discount_value);
  }

  return {
    coupon,
    discountAmount: round2(Math.min(discount, subtotal)),
  };
}

async function createBooking(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const {
      destination_id,
      package_id,
      schedule_id,
      boat_id,
      booking_date,
      passenger_count,
      customer_name,
      customer_email,
      customer_phone,
      special_requests,
      coupon_code,
      payment_option = 'full',
      passengers = [],
    } = req.body;

    if (
      !destination_id ||
      !package_id ||
      !schedule_id ||
      !boat_id ||
      !booking_date ||
      !passenger_count ||
      !customer_name ||
      !customer_phone
    ) {
      return res.status(400).json({
        success: false,
        message: 'All required booking, schedule, boat, and customer fields must be filled',
      });
    }

    const normalizedEmail = customer_email ? String(customer_email).trim().toLowerCase() : null;
    if (!isValidFutureOrTodayDate(booking_date)) {
      return res.status(400).json({
        success: false,
        message: 'Past dates cannot be booked',
      });
    }
    if (normalizedEmail && !isValidEmail(normalizedEmail)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }
    if (!isValidPhone(customer_phone)) {
      return res.status(400).json({ success: false, message: 'Valid mobile number is required' });
    }

    const guests = Number(passenger_count);
    if (!Number.isInteger(guests) || guests < 1) {
      return res.status(400).json({ success: false, message: 'Invalid passenger count' });
    }

    await conn.beginTransaction();

    // Lock destination, package, schedule, and boat rows to prevent race conditions / overbooking
    const [destRows] = await conn.query(
      "SELECT * FROM destinations WHERE id = ? AND status = 'active' LIMIT 1",
      [destination_id]
    );
    if (!destRows.length) {
      throw Object.assign(new Error('Selected destination is unavailable'), { statusCode: 400 });
    }

    const [pkgRows] = await conn.query(
      "SELECT * FROM packages WHERE id = ? AND status = 'active' LIMIT 1",
      [package_id]
    );
    if (!pkgRows.length) {
      throw Object.assign(new Error('Selected package is unavailable'), { statusCode: 400 });
    }
    const pkg = pkgRows[0];

    if (guests < Number(pkg.min_passengers) || guests > Number(pkg.max_passengers)) {
      throw Object.assign(
        new Error(
          `Passenger count for ${pkg.name} must be between ${pkg.min_passengers} and ${pkg.max_passengers}`
        ),
        { statusCode: 400 }
      );
    }

    const [slotRows] = await conn.query(
      "SELECT * FROM boat_schedules WHERE id = ? AND package_id = ? AND status = 'active' LIMIT 1 FOR UPDATE",
      [schedule_id, package_id]
    );
    if (!slotRows.length) {
      throw Object.assign(new Error('Selected time slot is unavailable'), { statusCode: 400 });
    }
    const slot = slotRows[0];

    // Prevent past slot booking on same day
    const todayStr = getTodayIST();
    if (booking_date === todayStr) {
      const nowIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
      const currentTimeStr = nowIST.toISOString().slice(11, 19);
      if (String(slot.start_time) <= currentTimeStr) {
        throw Object.assign(new Error('This departure slot has already passed for today'), {
          statusCode: 400,
        });
      }
    }

    const [boatRows] = await conn.query(
      "SELECT * FROM boats WHERE id = ? AND status = 'active' LIMIT 1 FOR UPDATE",
      [boat_id]
    );
    if (!boatRows.length || boatRows[0].availability_status !== 'available') {
      throw Object.assign(new Error('Selected boat is currently unavailable'), { statusCode: 400 });
    }
    const boat = boatRows[0];

    if (guests > Number(boat.capacity)) {
      throw Object.assign(
        new Error(`Selected boat (${boat.name}) supports up to ${boat.capacity} passengers`),
        { statusCode: 400 }
      );
    }

    // Check slot capacity under lock
    const [slotBookedRows] = await conn.query(
      `SELECT COALESCE(SUM(passenger_count), 0) AS total_booked
       FROM bookings
       WHERE booking_date = ? AND schedule_id = ?
         AND (booking_status = 'confirmed' OR (booking_status = 'pending' AND created_at >= NOW() - INTERVAL 15 MINUTE))
       FOR UPDATE`,
      [booking_date, schedule_id]
    );
    const slotBooked = Number(slotBookedRows[0].total_booked);
    if (slotBooked + guests > Number(slot.max_slots_capacity)) {
      throw Object.assign(
        new Error('Not enough capacity remaining in this time slot. Please pick another slot.'),
        { statusCode: 409 }
      );
    }

    // Check boat availability under lock
    const [boatBookedRows] = await conn.query(
      `SELECT COUNT(*) AS booking_cnt, COALESCE(SUM(passenger_count), 0) AS seat_cnt
       FROM bookings
       WHERE booking_date = ? AND schedule_id = ? AND boat_id = ?
         AND (booking_status = 'confirmed' OR (booking_status = 'pending' AND created_at >= NOW() - INTERVAL 15 MINUTE))
       FOR UPDATE`,
      [booking_date, schedule_id, boat_id]
    );
    const boatBookingCount = Number(boatBookedRows[0].booking_cnt);
    const boatBookedSeats = Number(boatBookedRows[0].seat_cnt);

    if (boat.price_type === 'per_boat' && boatBookingCount > 0) {
      throw Object.assign(
        new Error(`${boat.name} is already reserved for this date and time slot`),
        { statusCode: 409 }
      );
    }
    if (boatBookedSeats + guests > Number(boat.capacity)) {
      throw Object.assign(
        new Error(`Only ${Number(boat.capacity) - boatBookedSeats} seats left on ${boat.name} for this slot`),
        { statusCode: 409 }
      );
    }

    // Calculate pricing securely on backend
    const baseAmount = round2(Number(pkg.base_price) * guests);
    const boatAmount =
      boat.price_type === 'per_boat'
        ? round2(Number(boat.base_price))
        : round2(Number(boat.base_price) * guests);

    const subtotal = round2(baseAmount + boatAmount);
    const { coupon, discountAmount } = await computeCouponDiscount(conn, coupon_code, subtotal);
    const taxable = round2(Math.max(0, subtotal - discountAmount));
    const taxAmount = round2(taxable * 0.05);
    const totalAmount = round2(taxable + taxAmount);

    const normalizedOption = payment_option === 'advance' ? 'advance' : 'full';
    const payableNow = normalizedOption === 'advance' ? round2(totalAmount * 0.3) : totalAmount;
    const dueLater = round2(totalAmount - payableNow);

    const bookingCode = `AZL-${booking_date.replace(/-/g, '').slice(2)}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    const [insertRes] = await conn.query(
      `INSERT INTO bookings (
        booking_code, user_id, destination_id, package_id, boat_id, schedule_id,
        booking_date, passenger_count, customer_name, customer_email, customer_phone,
        special_requests, coupon_id, coupon_code, base_amount, boat_amount,
        discount_amount, tax_amount, total_amount, payment_option, paid_amount, due_amount,
        booking_status, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'unpaid')`,
      [
        bookingCode,
        req.user ? req.user.id : null,
        destination_id,
        package_id,
        boat_id,
        schedule_id,
        booking_date,
        guests,
        customer_name.trim(),
        normalizedEmail,
        customer_phone.trim(),
        special_requests ? special_requests.trim() : null,
        coupon ? coupon.id : null,
        coupon ? coupon.code : null,
        baseAmount,
        boatAmount,
        discountAmount,
        taxAmount,
        totalAmount,
        normalizedOption,
        0.0,
        totalAmount,
      ]
    );

    const bookingId = insertRes.insertId;

    // Save passengers if provided, otherwise create primary passenger record
    const passengerList =
      Array.isArray(passengers) && passengers.length > 0
        ? passengers.slice(0, guests)
        : [{ full_name: customer_name.trim(), age: null, gender: null }];

    for (const p of passengerList) {
      if (p && p.full_name) {
        await conn.query(
          `INSERT INTO booking_passengers (booking_id, full_name, age, gender, id_proof_type, id_proof_number)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            bookingId,
            String(p.full_name).trim(),
            p.age ? Number(p.age) : null,
            p.gender || null,
            p.id_proof_type || null,
            p.id_proof_number || null,
          ]
        );
      }
    }

    await conn.commit();

    const [fullRows] = await pool.query(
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
      [bookingId]
    );

    let adminWhatsAppStatus = 'not_configured';
    try {
      const notification = await sendAdminBookingWhatsAppNotification(fullRows[0]);
      adminWhatsAppStatus = notification.status;
      if (notification.status === 'not_configured') {
        console.warn(
          `[WhatsApp] Booking ${bookingCode} was saved, but admin notifications are not configured. Missing: ${notification.missing.join(', ')}`
        );
      }
    } catch (notificationError) {
      adminWhatsAppStatus = 'failed';
      console.error(
        `[WhatsApp] Failed to notify admin for booking ${bookingCode}: ${notificationError.message}`
      );
    }

    res.status(201).json({
      success: true,
      message: 'Booking reserved pending payment confirmation',
      booking: fullRows[0],
      payable_now: payableNow,
      due_after_payment: dueLater,
      notification: { admin_whatsapp: adminWhatsAppStatus },
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

async function getBookingByCode(req, res, next) {
  try {
    const { bookingCode } = req.params;
    const [rows] = await pool.query(
      `SELECT b.*,
              d.name AS destination_name, d.location_details, d.image_url AS destination_image,
              p.name AS package_name, p.duration_minutes, p.safety_info,
              bt.name AS boat_name, bt.category AS boat_category, bt.image_url AS boat_image,
              bs.slot_label, bs.start_time, bs.end_time
       FROM bookings b
       JOIN destinations d ON b.destination_id = d.id
       JOIN packages p ON b.package_id = p.id
       JOIN boats bt ON b.boat_id = bt.id
       JOIN boat_schedules bs ON b.schedule_id = bs.id
       WHERE b.booking_code = ? OR b.id = ?
       LIMIT 1`,
      [bookingCode, bookingCode]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const booking = rows[0];
    const [passengers] = await pool.query(
      'SELECT * FROM booking_passengers WHERE booking_id = ? ORDER BY id ASC',
      [booking.id]
    );
    const [payments] = await pool.query(
      'SELECT id, razorpay_order_id, razorpay_payment_id, payment_method, payment_type, amount, currency, status, paid_at FROM payments WHERE booking_id = ? ORDER BY created_at DESC',
      [booking.id]
    );

    res.json({
      success: true,
      booking,
      passengers,
      payments,
    });
  } catch (err) {
    next(err);
  }
}

async function downloadInvoice(req, res, next) {
  try {
    const { bookingCode } = req.params;
    const [rows] = await pool.query(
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
       WHERE b.booking_code = ? OR b.id = ?
       LIMIT 1`,
      [bookingCode, bookingCode]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const booking = rows[0];
    if (booking.payment_status === 'unpaid' && booking.booking_status === 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Invoice is available once payment is confirmed',
      });
    }

    const [passengers] = await pool.query(
      'SELECT * FROM booking_passengers WHERE booking_id = ? ORDER BY id ASC',
      [booking.id]
    );

    generateBookingInvoicePdf(booking, passengers, res);
  } catch (err) {
    next(err);
  }
}

async function cancelUserBooking(req, res, next) {
  try {
    const { bookingCode } = req.params;
    const { reason } = req.body;

    const [rows] = await pool.query(
      'SELECT * FROM bookings WHERE (booking_code = ? OR id = ?) AND user_id = ? LIMIT 1',
      [bookingCode, bookingCode, req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Booking not found for this account' });
    }

    const booking = rows[0];
    if (booking.booking_status === 'cancelled' || booking.booking_status === 'completed') {
      return res.status(400).json({
        success: false,
        message: `Booking cannot be cancelled because it is already ${booking.booking_status}`,
      });
    }

    const today = getTodayIST();
    if (booking.booking_date < today) {
      return res.status(400).json({
        success: false,
        message: 'Past bookings cannot be cancelled',
      });
    }

    await pool.query(
      `UPDATE bookings
       SET booking_status = 'cancelled',
           cancellation_reason = ?,
           cancelled_at = NOW(),
           payment_status = CASE WHEN paid_amount > 0 THEN 'refunded' ELSE payment_status END
       WHERE id = ?`,
      [reason ? String(reason).trim() : 'Cancelled by customer', booking.id]
    );

    res.json({
      success: true,
      message: 'Booking cancelled successfully. Any paid amount will be refunded within 5-7 business days.',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createBooking,
  getBookingByCode,
  downloadInvoice,
  cancelUserBooking,
};
