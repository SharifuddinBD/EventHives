# EventHive API

Event and ticket booking backend. Organizers create events, attendees browse and book tickets, and seat counts update automatically. Built with Node.js, TypeScript, Express 5 and PostgreSQL (`pg`, raw SQL).

- **Live URL:** <https://event-hive-phi-beryl.vercel.app/>
- **Interview video:** <https://drive.google.com/drive/folders/1gUrO-i1gnXrcethy-zOHAomzrtU4wRGc?usp=drive_link>

## Setup

```bash
npm install
cp .env.example .env      # then fill in the values
psql "$DATABASE_URL" -f schema.sql
npm run dev
```
 
## Environment Variables (`.env.example`)

```env
PORT=3000
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
```

## API Endpoints

Base path: `/api/v1`. Protected endpoints need `Authorization: Bearer <token>` (or `Authorization: <token>`).

Success format: `{ "success": true, "message": "...", "data": ... }`
Error format: `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }`

### Auth

**1. `POST /auth/signup`** (public)
Body: `{ "name", "email", "password", "role" }` (`role` optional: `attendee` or `organizer`, default `attendee`)
Response `201`: `data` = `{ id, name, email, role, created_at, updated_at }`
Errors: `400`, `409` email already registered

**2. `POST /auth/login`** (public)
Body: `{ "email", "password" }`
Response `200`: `data` = `{ token, user: { id, name, email, role } }`
Errors: `400`, `401` invalid email or password

### Events

**3. `POST /events`** (organizer only)
Body: `{ "title", "description", "category", "date", "location", "total_seats", "price" }`
Response `201`: `data` = event `{ id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at }`
Errors: `400`, `401`, `403`

**4. `GET /events`** or **`GET /events?search=text`** (public)
`search` matches `title` or `description`, case-insensitive. Newest first.
Response `200`: `data` = array of events (empty array if none)

**5. `GET /events/:id`** (public)
Response `200`: `data` = event plus `organizer: { id, name, email }`
Errors: `400` invalid id, `404`

**6. `PATCH /events/:id`** (organizer who owns the event)
Body: any of `title, description, category, date, location, total_seats, price` (at least one)
When `total_seats` changes: `available_seats = new_total_seats - confirmed tickets sold`.
Response `200`: `data` = updated event
Errors: `400` (validation, empty body, or `total_seats` below tickets sold), `401`, `403`, `404`

**7. `DELETE /events/:id`** (organizer who owns the event)
Response `200`: `data` = `null`
Errors: `400` event has confirmed bookings, `401`, `403`, `404`

### Bookings

**8. `POST /bookings`** (any authenticated user)
Body: `{ "event_id", "tickets_booked" }`
`total_price = price * tickets_booked`
Response `201`: `data` = `{ id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at }`
Errors: `400` (validation, event already passed, or insufficient seats), `401`, `403` organizer booking own event, `404`

**9. `GET /bookings`** (any authenticated user)
Returns only the caller's bookings, newest first.
Response `200`: `data` = array of `{ id, event: { id, title, date, location }, tickets_booked, total_price, status, created_at }`
Errors: `401`

**10. `PATCH /bookings/:id/cancel`** (owner of the booking)
Response `200`: `data` = booking with `status: "cancelled"`; seats are returned to the event
Errors: `400` (invalid id or event already passed), `401`, `403`, `404`, `409` already cancelled