"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteEventById = exports.getSoldTickets = exports.updateEventById = exports.findEventById = exports.findEventWithOrganizer = exports.findAllEvents = exports.createEvent = void 0;
const db_1 = require("../../config/db");
const createEvent = async (data, organizerId) => {
    const result = await db_1.pool.query(`INSERT INTO events
       (title, description, category, date, location,
        total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`, [
        data.title,
        data.description,
        data.category,
        data.date,
        data.location,
        data.total_seats,
        data.price,
        organizerId,
    ]);
    return result.rows[0];
};
exports.createEvent = createEvent;
const findAllEvents = async (search) => {
    if (search) {
        const result = await db_1.pool.query(`SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`, [`%${search}%`]);
        return result.rows;
    }
    const result = await db_1.pool.query("SELECT * FROM events ORDER BY created_at DESC");
    return result.rows;
};
exports.findAllEvents = findAllEvents;
const findEventWithOrganizer = async (id) => {
    const result = await db_1.pool.query(`SELECT e.*,
            json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS organizer
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`, [id]);
    return result.rows[0] ?? null;
};
exports.findEventWithOrganizer = findEventWithOrganizer;
const findEventById = async (id) => {
    const result = await db_1.pool.query("SELECT * FROM events WHERE id = $1", [id]);
    return result.rows[0] ?? null;
};
exports.findEventById = findEventById;
const UPDATABLE_COLUMNS = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
    "available_seats",
];
const updateEventById = async (id, fields) => {
    const entries = Object.entries(fields).filter(([key, value]) => UPDATABLE_COLUMNS.includes(key) && value !== undefined);
    const setClause = entries
        .map(([key], index) => `${key} = $${index + 1}`)
        .join(", ");
    const values = entries.map(([, value]) => value);
    const result = await db_1.pool.query(`UPDATE events
     SET ${setClause}, updated_at = NOW()
     WHERE id = $${values.length + 1}
     RETURNING *`, [...values, id]);
    return result.rows[0];
};
exports.updateEventById = updateEventById;
const getSoldTickets = async (eventId) => {
    const result = await db_1.pool.query(`SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`, [eventId]);
    return result.rows[0].sold;
};
exports.getSoldTickets = getSoldTickets;
const deleteEventById = async (id) => {
    await db_1.pool.query("DELETE FROM events WHERE id = $1", [id]);
};
exports.deleteEventById = deleteEventById;
