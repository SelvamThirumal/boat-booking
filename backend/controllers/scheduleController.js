const { pool } = require('../config/db');
const { isValidFutureOrTodayDate, getTodayIST } = require('../utils/validators');
const { parseJsonField } = require('../utils/slugify');

async function checkAvailability(req, res, next) {
  try {
    const { package_id, booking_date, passenger_count = 1, schedule_id } = req.query;

    if (!package_id || !booking_date) {
      return res.status(400).json({
        success: false,
        message: 'package_id and booking_date are required',
      });
    }

    if (!isValidFutureOrTodayDate(booking_date)) {
      return res.status(400).json({
        success: false,
        message: 'Past dates cannot be booked. Please choose today or a future date.',
      });
    }

    const guests = Math.max(1, Number(passenger_count) || 1);

    const [pkgRows] = await pool.query(
      "SELECT * FROM packages WHERE id = ? AND status = 'active' LIMIT 1",
      [package_id]
    );
    if (!pkgRows.length) {
      return res.status(404).json({ success: false, message: 'Active package not found' });
    }

    const [slots] = await pool.query(
      `SELECT bs.*,
              COALESCE(SUM(
                CASE
                  WHEN b.booking_status = 'confirmed' OR (b.booking_status = 'pending' AND b.created_at >= NOW() - INTERVAL 15 MINUTE)
                  THEN b.passenger_count
                  ELSE 0
                END
              ), 0) AS booked_passengers
       FROM boat_schedules bs
       LEFT JOIN bookings b
         ON b.schedule_id = bs.id
        AND b.booking_date = ?
       WHERE bs.package_id = ?
         AND bs.status = 'active'
       GROUP BY bs.id
       ORDER BY bs.start_time ASC`,
      [booking_date, package_id]
    );

    const nowIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const todayStr = getTodayIST();
    const currentTimeStr = nowIST.toISOString().slice(11, 19);

    const formattedSlots = slots.map((slot) => {
      const remaining = Math.max(0, Number(slot.max_slots_capacity) - Number(slot.booked_passengers));
      const isPastSlotToday = booking_date === todayStr && String(slot.start_time) <= currentTimeStr;
      const isAvailable = !isPastSlotToday && remaining >= guests;

      return {
        id: slot.id,
        package_id: slot.package_id,
        boat_id: slot.boat_id,
        slot_label: slot.slot_label,
        start_time: slot.start_time,
        end_time: slot.end_time,
        max_slots_capacity: Number(slot.max_slots_capacity),
        booked_passengers: Number(slot.booked_passengers),
        remaining_seats: remaining,
        is_past_today: isPastSlotToday,
        is_available: isAvailable,
        unavailable_reason: isPastSlotToday
          ? 'Departure time passed'
          : remaining < guests
          ? 'Sold out for selected guests'
          : null,
      };
    });

    // Also compute boat-level availability if schedule_id is provided or across all active boats
    const targetScheduleId = schedule_id ? Number(schedule_id) : null;
    const [boats] = await pool.query(
      "SELECT * FROM boats WHERE status = 'active' ORDER BY capacity ASC"
    );

    let boatBookingsMap = {};
    if (targetScheduleId) {
      const [boatCounts] = await pool.query(
        `SELECT boat_id,
                COUNT(*) AS active_bookings,
                COALESCE(SUM(passenger_count), 0) AS booked_seats
         FROM bookings
         WHERE booking_date = ?
           AND schedule_id = ?
           AND (booking_status = 'confirmed' OR (booking_status = 'pending' AND created_at >= NOW() - INTERVAL 15 MINUTE))
         GROUP BY boat_id`,
        [booking_date, targetScheduleId]
      );
      for (const row of boatCounts) {
        boatBookingsMap[row.boat_id] = {
          active_bookings: Number(row.active_bookings),
          booked_seats: Number(row.booked_seats),
        };
      }
    }

    const availableBoats = boats.map((boat) => {
      const usage = boatBookingsMap[boat.id] || { active_bookings: 0, booked_seats: 0 };
      const isMaint = boat.availability_status !== 'available';
      let remainingSeats = Math.max(0, Number(boat.capacity) - usage.booked_seats);
      let canBook = !isMaint && Number(boat.capacity) >= guests;

      if (boat.price_type === 'per_boat' && usage.active_bookings > 0) {
        remainingSeats = 0;
        canBook = false;
      } else if (remainingSeats < guests) {
        canBook = false;
      }

      return {
        ...boat,
        base_price: Number(boat.base_price),
        features: parseJsonField(boat.features, []),
        safety_equipment: parseJsonField(boat.safety_equipment, []),
        remaining_seats: remainingSeats,
        is_available: canBook,
        unavailable_reason: isMaint
          ? `Under ${boat.availability_status}`
          : Number(boat.capacity) < guests
          ? `Max capacity ${boat.capacity}`
          : !canBook
          ? 'Already reserved for this slot'
          : null,
      };
    });

    res.json({
      success: true,
      booking_date,
      package: pkgRows[0],
      slots: formattedSlots,
      boats: availableBoats,
    });
  } catch (err) {
    next(err);
  }
}

async function listAllSchedules(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT bs.*, p.name AS package_name, bt.name AS boat_name
       FROM boat_schedules bs
       JOIN packages p ON p.id = bs.package_id
       LEFT JOIN boats bt ON bt.id = bs.boat_id
       ORDER BY bs.package_id ASC, bs.start_time ASC`
    );
    res.json({ success: true, schedules: rows });
  } catch (err) {
    next(err);
  }
}

async function createSchedule(req, res, next) {
  try {
    const { package_id, boat_id, slot_label, start_time, end_time, max_slots_capacity, status } = req.body;
    if (!package_id || !slot_label || !start_time || !end_time) {
      return res.status(400).json({
        success: false,
        message: 'package_id, slot_label, start_time, and end_time are required',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO boat_schedules (package_id, boat_id, slot_label, start_time, end_time, max_slots_capacity, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(package_id),
        boat_id ? Number(boat_id) : null,
        slot_label.trim(),
        start_time,
        end_time,
        Number(max_slots_capacity) || 20,
        status === 'inactive' ? 'inactive' : 'active',
      ]
    );

    const [rows] = await pool.query('SELECT * FROM boat_schedules WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Time slot created', schedule: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function updateSchedule(req, res, next) {
  try {
    const { id } = req.params;
    const [existingRows] = await pool.query('SELECT * FROM boat_schedules WHERE id = ?', [id]);
    if (!existingRows.length) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }
    const existing = existingRows[0];
    const { package_id, boat_id, slot_label, start_time, end_time, max_slots_capacity, status } = req.body;

    await pool.query(
      `UPDATE boat_schedules SET
        package_id = ?, boat_id = ?, slot_label = ?, start_time = ?, end_time = ?, max_slots_capacity = ?, status = ?
       WHERE id = ?`,
      [
        package_id !== undefined ? Number(package_id) : existing.package_id,
        boat_id !== undefined ? (boat_id ? Number(boat_id) : null) : existing.boat_id,
        slot_label !== undefined ? slot_label.trim() : existing.slot_label,
        start_time !== undefined ? start_time : existing.start_time,
        end_time !== undefined ? end_time : existing.end_time,
        max_slots_capacity !== undefined ? Number(max_slots_capacity) : existing.max_slots_capacity,
        status !== undefined ? status : existing.status,
        id,
      ]
    );

    const [updated] = await pool.query('SELECT * FROM boat_schedules WHERE id = ?', [id]);
    res.json({ success: true, message: 'Time slot updated', schedule: updated[0] });
  } catch (err) {
    next(err);
  }
}

async function deleteSchedule(req, res, next) {
  try {
    const { id } = req.params;
    const [bookingCheck] = await pool.query('SELECT COUNT(*) AS cnt FROM bookings WHERE schedule_id = ?', [id]);
    if (bookingCheck[0].cnt > 0) {
      await pool.query("UPDATE boat_schedules SET status = 'inactive' WHERE id = ?", [id]);
      return res.json({
        success: true,
        message: 'Slot has bookings and was marked inactive instead of deleted',
      });
    }

    const [result] = await pool.query('DELETE FROM boat_schedules WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }
    res.json({ success: true, message: 'Time slot deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  checkAvailability,
  listAllSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
};
