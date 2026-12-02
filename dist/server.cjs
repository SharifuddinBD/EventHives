
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/app.ts
var import_express4 = __toESM(require("express"), 1);

// src/utils/AppError.ts
var AppError = class extends Error {
  statusCode;
  errors;
  constructor(statusCode, message, errors) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
};

// src/middleware/error.middleware.ts
var errorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...err.errors && { errors: err.errors }
    });
    return;
  }
  if (typeof err === "object" && err !== null && err.type === "entity.parse.failed") {
    res.status(400).json({
      success: false,
      message: "Invalid JSON body"
    });
    return;
  }
  console.error(err);
  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
};

// src/modules/auth/auth.route.ts
var import_express = require("express");

// src/middleware/validate.middleware.ts
var validate = (schema, source = "body") => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || source,
      message: issue.message
    }));
    throw new AppError(400, "Validation Error", errors);
  }
  if (source === "body") {
    req.body = result.data;
  }
  next();
};

// src/modules/auth/auth.service.ts
var import_bcrypt = __toESM(require("bcrypt"), 1);
var import_jsonwebtoken = __toESM(require("jsonwebtoken"), 1);

// src/config/env.ts
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var requireEnv = (key) => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};
var env = {
  port: Number(process.env.PORT) || 3e3,
  databaseUrl: requireEnv("DATABASE_URL"),
  jwtSecret: requireEnv("JWT_SECRET"),
  jwtExpiresIn: requireEnv("JWT_EXPIRES_IN")
};

// src/config/db.ts
var import_pg = require("pg");
var pool = new import_pg.Pool({
  connectionString: env.databaseUrl,
  ssl: env.databaseUrl.includes("localhost") ? false : { rejectUnauthorized: false }
});
pool.on("error", (err) => {
  console.error("Unexpected error: ", err.message);
});

// src/modules/auth/auth.repository.ts
var findUserByEmail = async (email) => {
  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  return result.rows[0] ?? null;
};
var createUser = async (name, email, hashedPassword, role) => {
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role]
  );
  return result.rows[0];
};

// src/modules/auth/auth.service.ts
var SALT_ROUNDS = 10;
var signup = async (input) => {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new AppError(409, "Email already registered");
  }
  const hashedPassword = await import_bcrypt.default.hash(input.password, SALT_ROUNDS);
  const role = input.role ?? "attendee";
  try {
    return await createUser(input.name, input.email, hashedPassword, role);
  } catch (err) {
    if (err.code === "23505") {
      throw new AppError(409, "Email already registered");
    }
    throw err;
  }
};
var login = async (input) => {
  const user = await findUserByEmail(input.email);
  const passwordMatches = user ? await import_bcrypt.default.compare(input.password, user.password) : false;
  if (!user || !passwordMatches) {
    throw new AppError(401, "Invalid email or password");
  }
  const token = import_jsonwebtoken.default.sign({ id: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};

// src/modules/auth/auth.controller.ts
var signupController = async (req, res) => {
  const user = await signup(req.body);
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user
  });
};
var loginController = async (req, res) => {
  const result = await login(req.body);
  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result
  });
};

// src/modules/auth/auth.validation.ts
var import_zod = require("zod");
var signupSchema = import_zod.z.object({
  name: import_zod.z.string({ error: "Name is required" }).trim().min(1, "Name is required"),
  email: import_zod.z.email({ error: "Invalid email address" }),
  password: import_zod.z.string({ error: "Password is required" }).min(1, "Password is required"),
  role: import_zod.z.enum(["attendee", "organizer"], {
    error: "Role must be attendee or organizer"
  }).optional()
});
var loginSchema = import_zod.z.object({
  email: import_zod.z.email({ error: "Invalid email address" }),
  password: import_zod.z.string({ error: "Password is required" }).min(1, "Password is required")
});

// src/modules/auth/auth.route.ts
var router = (0, import_express.Router)();
router.post("/signup", validate(signupSchema), signupController);
router.post("/login", validate(loginSchema), loginController);
var auth_route_default = router;

// src/modules/booking/booking.route.ts
var import_express2 = require("express");

// src/middleware/auth.middleware.ts
var import_jsonwebtoken2 = __toESM(require("jsonwebtoken"), 1);
var authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) {
    throw new AppError(401, "Authentication token is missing");
  }
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : header.trim();
  if (!token) {
    throw new AppError(401, "Authentication token is missing");
  }
  let decoded;
  try {
    decoded = import_jsonwebtoken2.default.verify(token, env.jwtSecret);
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
  if (typeof decoded === "string" || typeof decoded.id !== "number" || decoded.role !== "attendee" && decoded.role !== "organizer") {
    throw new AppError(401, "Invalid or expired token");
  }
  req.user = { id: decoded.id, role: decoded.role };
  next();
};
var authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new AppError(403, "Forbidden: insufficient permissions");
  }
  next();
};

// src/modules/event/event.repository.ts
var createEvent = async (data, organizerId) => {
  const result = await pool.query(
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
      organizerId
    ]
  );
  return result.rows[0];
};
var findAllEvents = async (search) => {
  if (search) {
    const result2 = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`]
    );
    return result2.rows;
  }
  const result = await pool.query(
    "SELECT * FROM events ORDER BY created_at DESC"
  );
  return result.rows;
};
var findEventWithOrganizer = async (id) => {
  const result = await pool.query(
    `SELECT e.*,
            json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS organizer
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
};
var findEventById = async (id) => {
  const result = await pool.query(
    "SELECT * FROM events WHERE id = $1",
    [id]
  );
  return result.rows[0] ?? null;
};
var UPDATABLE_COLUMNS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
  "available_seats"
];
var updateEventById = async (id, fields) => {
  const entries = Object.entries(fields).filter(
    ([key, value]) => UPDATABLE_COLUMNS.includes(key) && value !== void 0
  );
  const setClause = entries.map(([key], index) => `${key} = $${index + 1}`).join(", ");
  const values = entries.map(([, value]) => value);
  const result = await pool.query(
    `UPDATE events
     SET ${setClause}, updated_at = NOW()
     WHERE id = $${values.length + 1}
     RETURNING *`,
    [...values, id]
  );
  return result.rows[0];
};
var getSoldTickets = async (eventId) => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );
  return result.rows[0].sold;
};
var deleteEventById = async (id) => {
  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};

// src/modules/booking/booking.repository.ts
var createBookingWithSeatUpdate = async (eventId, attendeeId, tickets) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const seatUpdate = await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2 AND available_seats >= $1
       RETURNING price`,
      [tickets, eventId]
    );
    if (seatUpdate.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }
    const inserted = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
       VALUES ($1, $2, $3, $4::numeric * $3::int)
       RETURNING *`,
      [eventId, attendeeId, tickets, seatUpdate.rows[0].price]
    );
    await client.query("COMMIT");
    return inserted.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};
var findBookingsByAttendee = async (attendeeId) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title AS event_title,
            e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId]
  );
  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at
  }));
};
var findBookingById = async (id) => {
  const result = await pool.query(
    `SELECT b.*, e.date AS event_date
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
};
var cancelBookingWithSeatRestore = async (bookingId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const cancelled = await client.query(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 AND status = 'confirmed'
       RETURNING *`,
      [bookingId]
    );
    if (cancelled.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }
    const booking = cancelled.rows[0];
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );
    await client.query("COMMIT");
    return booking;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

// src/modules/booking/booking.service.ts
var createBookingService = async (input, userId) => {
  const event = await findEventById(input.event_id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id === userId) {
    throw new AppError(403, "Organizers cannot book tickets for their own events");
  }
  if (event.date.getTime() <= Date.now()) {
    throw new AppError(400, "Cannot book tickets for an event that has already passed");
  }
  if (event.available_seats < input.tickets_booked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }
  const booking = await createBookingWithSeatUpdate(
    input.event_id,
    userId,
    input.tickets_booked
  );
  if (!booking) {
    throw new AppError(400, "Insufficient available seats for this event");
  }
  return booking;
};
var getMyBookingsService = async (userId) => {
  return findBookingsByAttendee(userId);
};
var cancelBookingService = async (bookingId, userId) => {
  const existing = await findBookingById(bookingId);
  if (!existing) {
    throw new AppError(404, "Booking not found");
  }
  if (existing.attendee_id !== userId) {
    throw new AppError(403, "You can only cancel your own bookings");
  }
  if (existing.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }
  if (existing.event_date.getTime() <= Date.now()) {
    throw new AppError(400, "Cannot cancel a booking after the event has started");
  }
  const cancelled = await cancelBookingWithSeatRestore(bookingId);
  if (!cancelled) {
    throw new AppError(409, "Booking is already cancelled");
  }
  return cancelled;
};

// src/modules/booking/booking.controller.ts
var createBookingController = async (req, res) => {
  const booking = await createBookingService(
    req.body,
    req.user.id
  );
  res.status(201).json({
    success: true,
    message: "Tickets booked successfully",
    data: booking
  });
};
var getMyBookingsController = async (req, res) => {
  const bookings = await getMyBookingsService(req.user.id);
  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings
  });
};
var cancelBookingController = async (req, res) => {
  const booking = await cancelBookingService(
    Number(req.params.id),
    req.user.id
  );
  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: booking
  });
};

// src/modules/booking/booking.validation.ts
var import_zod2 = require("zod");
var createBookingSchema = import_zod2.z.object({
  event_id: import_zod2.z.number({ error: "Event id must be a number" }).int("Must be a whole number").min(1, "Must be at least 1").max(2147483647, "Event id is too large"),
  tickets_booked: import_zod2.z.number({ error: "Tickets booked must be a number" }).int("Must be a whole number").min(1, "Must be at least 1").max(2147483647, "Tickets booked is too large")
});
var bookingIdParamSchema = import_zod2.z.object({
  id: import_zod2.z.coerce.number({ error: "Invalid booking id" }).int("Invalid booking id").min(1, "Invalid booking id").max(2147483647, "Invalid booking id")
});

// src/modules/booking/booking.route.ts
var router2 = (0, import_express2.Router)();
router2.post(
  "/",
  authenticate,
  validate(createBookingSchema),
  createBookingController
);
router2.get("/", authenticate, getMyBookingsController);
router2.patch(
  "/:id/cancel",
  authenticate,
  validate(bookingIdParamSchema, "params"),
  cancelBookingController
);
var booking_route_default = router2;

// src/modules/event/event.route.ts
var import_express3 = require("express");

// src/modules/event/event.service.ts
var createEventService = async (input, organizerId) => {
  return createEvent(input, organizerId);
};
var getAllEventsService = async (search) => {
  return findAllEvents(search);
};
var getEventByIdService = async (id) => {
  const event = await findEventWithOrganizer(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  return event;
};
var updateEventService = async (id, userId, input) => {
  const event = await findEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only update your own events");
  }
  const fields = { ...input };
  if (input.total_seats !== void 0) {
    const sold = await getSoldTickets(id);
    const availableSeats = input.total_seats - sold;
    if (availableSeats < 0) {
      throw new AppError(
        400,
        "Total seats cannot be lower than the tickets already sold"
      );
    }
    fields.available_seats = availableSeats;
  }
  return updateEventById(id, fields);
};
var deleteEventService = async (id, userId) => {
  const event = await findEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only delete your own events");
  }
  const sold = await getSoldTickets(id);
  if (sold > 0) {
    throw new AppError(
      400,
      "Cannot delete an event that has confirmed bookings"
    );
  }
  await deleteEventById(id);
};

// src/modules/event/event.controller.ts
var createEventController = async (req, res) => {
  const event = await createEventService(req.body, req.user.id);
  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event
  });
};
var getAllEventsController = async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search : void 0;
  const events = await getAllEventsService(search);
  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: events
  });
};
var getEventByIdController = async (req, res) => {
  const event = await getEventByIdService(Number(req.params.id));
  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: event
  });
};
var updateEventController = async (req, res) => {
  const event = await updateEventService(
    Number(req.params.id),
    req.user.id,
    req.body
  );
  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: event
  });
};
var deleteEventController = async (req, res) => {
  await deleteEventService(Number(req.params.id), req.user.id);
  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null
  });
};

// src/modules/event/event.validation.ts
var import_zod3 = require("zod");
var eventFields = import_zod3.z.object({
  title: import_zod3.z.string({ error: "Title is required" }).trim().min(1, "Title is required").max(255, "Title is too long"),
  description: import_zod3.z.string({ error: "Description is required" }).trim().min(1, "Description is required"),
  category: import_zod3.z.string({ error: "Category is required" }).trim().min(1, "Category is required").max(100, "Category is too long"),
  date: import_zod3.z.string({ error: "Date must be a valid date string" }).refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date").transform((value) => new Date(value).toISOString()),
  location: import_zod3.z.string({ error: "Location is required" }).trim().min(1, "Location is required").max(255, "Location is too long"),
  total_seats: import_zod3.z.number({ error: "Total seats must be a number" }).int("Must be a whole number").min(1, "Must be at least 1").max(2147483647, "Total seats is too large"),
  price: import_zod3.z.number({ error: "Price must be a number" }).min(0, "Must be 0 or greater").max(9999999999e-2, "Price is too large")
});
var createEventSchema = eventFields;
var updateEventSchema = eventFields.partial().refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided"
);
var eventIdParamSchema = import_zod3.z.object({
  id: import_zod3.z.coerce.number({ error: "Invalid event id" }).int("Invalid event id").min(1, "Invalid event id").max(2147483647, "Invalid event id")
});
var searchQuerySchema = import_zod3.z.object({
  search: import_zod3.z.string().trim().optional()
});

// src/modules/event/event.route.ts
var router3 = (0, import_express3.Router)();
router3.post(
  "/",
  authenticate,
  authorize("organizer"),
  validate(createEventSchema),
  createEventController
);
router3.get("/", validate(searchQuerySchema, "query"), getAllEventsController);
router3.get(
  "/:id",
  validate(eventIdParamSchema, "params"),
  getEventByIdController
);
router3.patch(
  "/:id",
  authenticate,
  authorize("organizer"),
  validate(eventIdParamSchema, "params"),
  validate(updateEventSchema),
  updateEventController
);
router3.delete(
  "/:id",
  authenticate,
  authorize("organizer"),
  validate(eventIdParamSchema, "params"),
  deleteEventController
);
var event_route_default = router3;

// src/app.ts
var app = (0, import_express4.default)();
app.use(import_express4.default.json());
app.use("/api/v1/auth", auth_route_default);
app.use("/api/v1/events", event_route_default);
app.use("/api/v1/bookings", booking_route_default);
app.use(errorHandler);
var app_default = app;

// src/server.ts
app_default.listen(env.port, () => {
  console.log(`Server is running on port ${env.port}`);
});
//# sourceMappingURL=server.cjs.map