import { pool } from "../../config/db";

export interface Event {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface EventWithOrganizer extends Event {
  organizer: { id: number; name: string; email: string };
}

export interface CreateEventData {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export interface UpdateEventFields {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
  available_seats?: number;
}

export const createEvent = async (
  data: CreateEventData,
  organizerId: number
): Promise<Event> => {
  const result = await pool.query<Event>(
    `INSERT INTO events
       (title, description, category, date, location,
        total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      organizerId,
    ]
  );
  return result.rows[0];
};

export const findAllEvents = async (search?: string): Promise<Event[]> => {
  if (search) {
    const result = await pool.query<Event>(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`]
    );
    return result.rows;
  }

  const result = await pool.query<Event>(
    "SELECT * FROM events ORDER BY created_at DESC"
  );
  return result.rows;
};

export const findEventWithOrganizer = async (
  id: number
): Promise<EventWithOrganizer | null> => {
  const result = await pool.query<EventWithOrganizer>(
    `SELECT e.*,
            json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS organizer
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
};

export const findEventById = async (id: number): Promise<Event | null> => {
  const result = await pool.query<Event>(
    "SELECT * FROM events WHERE id = $1",
    [id]
  );
  return result.rows[0] ?? null;
};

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

export const updateEventById = async (
  id: number,
  fields: UpdateEventFields
): Promise<Event> => {
  const entries = Object.entries(fields).filter(
    ([key, value]) => UPDATABLE_COLUMNS.includes(key) && value !== undefined
  );

  const setClause = entries
    .map(([key], index) => `${key} = $${index + 1}`)
    .join(", ");
  const values = entries.map(([, value]) => value);

  const result = await pool.query<Event>(
    `UPDATE events
     SET ${setClause}, updated_at = NOW()
     WHERE id = $${values.length + 1}
     RETURNING *`,
    [...values, id]
  );
  return result.rows[0];
};

export const getSoldTickets = async (eventId: number): Promise<number> => {
  const result = await pool.query<{ sold: number }>(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );
  return result.rows[0].sold;
};

export const deleteEventById = async (id: number): Promise<void> => {
  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};