"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cancelBookingWithSeatRestore = exports.findBookingById = exports.findBookingsByAttendee = exports.createBookingWithSeatUpdate = void 0;
const db_1 = require("../../config/db");
const createBookingWithSeatUpdate = async (eventId, attendeeId, tickets) => {
    const client = await db_1.pool.connect();
    try {
        await client.query("BEGIN");
        const seatUpdate = await client.query(`UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2 AND available_seats >= $1
       RETURNING price`, [tickets, eventId]);
        if (seatUpdate.rowCount === 0) {
            await client.query("ROLLBACK");
            return null;
        }
        const inserted = await client.query(`INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
       VALUES ($1, $2, $3, $4::numeric * $3::int)
       RETURNING *`, [eventId, attendeeId, tickets, seatUpdate.rows[0].price]);
        await client.query("COMMIT");
        return inserted.rows[0];
    }
    catch (err) {
        await client.query("ROLLBACK");
        throw err;
    }
    finally {
        client.release();
    }
};
exports.createBookingWithSeatUpdate = createBookingWithSeatUpdate;
const findBookingsByAttendee = async (attendeeId) => {
    const result = await db_1.pool.query(`SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title AS event_title,
            e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`, [attendeeId]);
    return result.rows.map((row) => ({
        id: row.id,
        event: {
            id: row.event_id,
            title: row.event_title,
            date: row.event_date,
            location: row.event_location,
        },
        tickets_booked: row.tickets_booked,
        total_price: row.total_price,
        status: row.status,
        created_at: row.created_at,
    }));
};
exports.findBookingsByAttendee = findBookingsByAttendee;
const findBookingById = async (id) => {
    const result = await db_1.pool.query(`SELECT b.*, e.date AS event_date
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.id = $1`, [id]);
    return result.rows[0] ?? null;
};
exports.findBookingById = findBookingById;
const cancelBookingWithSeatRestore = async (bookingId) => {
    const client = await db_1.pool.connect();
    try {
        await client.query("BEGIN");
        const cancelled = await client.query(`UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 AND status = 'confirmed'
       RETURNING *`, [bookingId]);
        if (cancelled.rowCount === 0) {
            await client.query("ROLLBACK");
            return null;
        }
        const booking = cancelled.rows[0];
        await client.query(`UPDATE events
       SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`, [booking.tickets_booked, booking.event_id]);
        await client.query("COMMIT");
        return booking;
    }
    catch (err) {
        await client.query("ROLLBACK");
        throw err;
    }
    finally {
        client.release();
    }
};
exports.cancelBookingWithSeatRestore = cancelBookingWithSeatRestore;
