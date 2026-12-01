# Event Hive Backend

Event Hive is a backend server for managing events and ticket bookings, built with Express 5, TypeScript, and PostgreSQL (`pg`). Organizers can create, update, and delete events, while attendees (and organizers) can browse events, book tickets, and cancel bookings.

- **Live Deployment:** [event-hive-sazidul.vercel.app](https://event-hive-sazidul.vercel.app/)
- **Interview Video:** [https://youtu.be/qIo_oSit61U](https://youtu.be/qIo_oSit61U)

---

## Tech Stack

- **Runtime & Framework:** Node.js, Express 5, TypeScript
- **Database:** PostgreSQL (`pg` connection pool, raw parameterized SQL)
- **Validation:** Zod v4
- **Auth:** JSON Web Tokens (`jsonwebtoken`)

---

## Getting Started

### 1. Clone and install dependencies

```bash
git clone https://github.com/SazidulAlam47/event-hive.git
cd event-hive
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/event_hive
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

- **Local PostgreSQL:** Use `sslmode=disable` (or omit `sslmode`), e.g. `postgresql://user:password@localhost:5432/event_hive?sslmode=disable`.
- **Cloud / Deployment (Neon, Supabase, Render, etc.):** Use `?sslmode=verify-full` so `pg` v8+ verifies the SSL certificate without throwing a deprecation warning.

### 3. Run the server

```bash
# Development (with hot reload via tsx)
npm run dev

# Build and run production bundle
npm run build
npm start
```

On startup, `initDb()` automatically creates the `users`, `events`, and `bookings` tables if they don't already exist.

---

## Scripts

| Script           | Description                               |
| :--------------- | :---------------------------------------- |
| `npm run dev`    | Start development server with `tsx watch` |
| `npm run build`  | Bundle TypeScript to `dist/` with `tsup`  |
| `npm start`      | Run the compiled `dist/server.js`         |
| `npm run format` | Format `src/` with Prettier               |

---

## Project Structure

```text
src/
├── app.ts                  # Express app, JSON parser, routes, error & 404 handlers
├── server.ts               # Server entry point and DB initialization
├── config/
│   ├── db.ts               # pg Pool setup and table schemas
│   └── env.ts              # Environment variable loader
├── errors/
│   └── AppError.ts         # Custom HTTP error class
├── middleware/
│   ├── auth.middleware.ts  # JWT verification & role-based access control
│   ├── error.middleware.ts # Centralized Zod, AppError, and 500 handler
│   ├── not-found.middleware.ts
│   └── validate.middleware.ts
├── modules/
│   ├── auth/               # Signup & login
│   ├── event/              # Event CRUD & search
│   └── booking/            # Ticket booking, listing, and cancellation
├── routes/
│   └── index.ts            # Mounts /auth, /events, /bookings under /api/v1
└── utils/                  # Async wrapper, response helper, token & password helpers
```

---

## API Endpoints

Base URL: `/api/v1`

Protected routes accept the JWT in the `Authorization` header as either `Bearer <token>` or `<token>`.

### Quick Overview

| Method   | Endpoint               | Access                | Description                                           |
| :------- | :--------------------- | :-------------------- | :---------------------------------------------------- |
| `POST`   | `/auth/signup`         | Public                | Register a new user (`role` defaults to `attendee`)   |
| `POST`   | `/auth/login`          | Public                | Log in and get a JWT + user profile                   |
| `POST`   | `/events`              | Organizer             | Create a new event                                    |
| `GET`    | `/events`              | Public                | List all events (supports `?search=`)                 |
| `GET`    | `/events/:id`          | Public                | Get event details with organizer info                 |
| `PATCH`  | `/events/:id`          | Organizer (owner)     | Update an event and recalculate available seats       |
| `DELETE` | `/events/:id`          | Organizer (owner)     | Delete an event (blocked if confirmed bookings exist) |
| `POST`   | `/bookings`            | Authenticated         | Book tickets for an upcoming event                    |
| `GET`    | `/bookings`            | Authenticated         | List the current user's bookings (newest first)       |
| `PATCH`  | `/bookings/:id/cancel` | Authenticated (owner) | Cancel a booking and restore seats                    |

---

### Auth

#### `POST /api/v1/auth/signup`

Public. `role` is optional (`attendee` or `organizer`, defaults to `attendee`).

Request body:

```json
{
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "password": "securePassword123",
    "role": "organizer"
}
```

Response (`201 Created`):

```json
{
    "success": true,
    "message": "User registered successfully",
    "data": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com",
        "role": "organizer",
        "created_at": "2026-11-15T09:00:00.000Z",
        "updated_at": "2026-11-15T09:00:00.000Z"
    }
}
```

#### `POST /api/v1/auth/login`

Public. Returns `401` if either the email or password is invalid.

Request body:

```json
{
    "email": "sarah@eventhive.com",
    "password": "securePassword123"
}
```

Response (`200 OK`):

```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "user": {
            "id": 1,
            "name": "Sarah Connor",
            "email": "sarah@eventhive.com",
            "role": "organizer"
        }
    }
}
```

---

### Events

#### `POST /api/v1/events`

Organizer only. `organizer_id` comes from the JWT, and `available_seats` starts equal to `total_seats`.

Request body:

```json
{
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500
}
```

Response (`201 Created`):

```json
{
    "success": true,
    "message": "Event created successfully",
    "data": {
        "id": 1,
        "title": "TypeScript Advanced Architecture",
        "description": "Deep dive into enterprise TS patterns and modular design.",
        "category": "tech",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 50,
        "available_seats": 50,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-11-15T10:30:00.000Z",
        "updated_at": "2026-11-15T10:30:00.000Z"
    }
}
```

#### `GET /api/v1/events`

Public. Returns events newest first. Pass `?search=<term>` for case-insensitive matching against `title` or `description`.

Response (`200 OK`):

```json
{
    "success": true,
    "message": "Events retrieved successfully",
    "data": [
        {
            "id": 1,
            "title": "TypeScript Advanced Architecture",
            "description": "Deep dive into enterprise TS patterns and modular design.",
            "category": "tech",
            "date": "2026-12-10T10:00:00.000Z",
            "location": "Dhaka Tech Hub",
            "total_seats": 50,
            "available_seats": 50,
            "price": "1500.00",
            "organizer_id": 1,
            "created_at": "2026-11-15T10:30:00.000Z",
            "updated_at": "2026-11-15T10:30:00.000Z"
        }
    ]
}
```

#### `GET /api/v1/events/:id`

Public. Returns `400` for an invalid ID and `404` if not found.

Response (`200 OK`):

```json
{
    "success": true,
    "message": "Event retrieved successfully",
    "data": {
        "id": 1,
        "title": "TypeScript Advanced Architecture",
        "description": "Deep dive into enterprise TS patterns and modular design.",
        "category": "tech",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 50,
        "available_seats": 50,
        "price": "1500.00",
        "organizer_id": 1,
        "organizer": {
            "id": 1,
            "name": "Sarah Connor",
            "email": "sarah@eventhive.com"
        },
        "created_at": "2026-11-15T10:30:00.000Z",
        "updated_at": "2026-11-15T10:30:00.000Z"
    }
}
```

#### `PATCH /api/v1/events/:id`

Organizer (event owner only). Accepts any subset of `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one field required). If `total_seats` is updated below the number of confirmed tickets sold, returns `400`.

Request body:

```json
{
    "title": "TypeScript Masterclass",
    "total_seats": 60
}
```

Response (`200 OK`):

```json
{
    "success": true,
    "message": "Event updated successfully",
    "data": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "description": "Deep dive into enterprise TS patterns and modular design.",
        "category": "tech",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 60,
        "available_seats": 60,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-11-15T10:30:00.000Z",
        "updated_at": "2026-11-15T11:00:00.000Z"
    }
}
```

#### `DELETE /api/v1/events/:id`

Organizer (event owner only). Returns `400` if the event still has `confirmed` bookings.

Response (`200 OK`):

```json
{
    "success": true,
    "message": "Event deleted successfully",
    "data": null
}
```

---

### Bookings

#### `POST /api/v1/bookings`

Authenticated users. Organizers cannot book their own events (`403`), and past or sold-out events are rejected (`400`).

Request body:

```json
{
    "event_id": 1,
    "tickets_booked": 2
}
```

Response (`201 Created`):

```json
{
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
        "id": 1,
        "event_id": 1,
        "attendee_id": 2,
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "confirmed",
        "created_at": "2026-11-15T11:15:00.000Z",
        "updated_at": "2026-11-15T11:15:00.000Z"
    }
}
```

#### `GET /api/v1/bookings`

Authenticated users. Returns only the caller's bookings, newest first.

Response (`200 OK`):

```json
{
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
        {
            "id": 1,
            "tickets_booked": 2,
            "total_price": "3000.00",
            "status": "confirmed",
            "created_at": "2026-11-15T11:15:00.000Z",
            "event": {
                "id": 1,
                "title": "TypeScript Masterclass",
                "date": "2026-12-10T10:00:00.000Z",
                "location": "Dhaka Tech Hub"
            }
        }
    ]
}
```

#### `PATCH /api/v1/bookings/:id/cancel`

Booking owner only. Marks the booking as `cancelled` and adds `tickets_booked` back to the event's `available_seats`. Returns `409` if already cancelled and `400` if the event date has already passed.

Response (`200 OK`):

```json
{
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
        "id": 1,
        "event_id": 1,
        "attendee_id": 2,
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "cancelled",
        "created_at": "2026-11-15T11:15:00.000Z",
        "updated_at": "2026-11-15T12:00:00.000Z"
    }
}
```

---

## Error Responses

All errors return `success: false` with a `message` (and an `errors` array for Zod validation failures):

```json
{
    "success": false,
    "message": "Validation Error",
    "errors": [
        {
            "field": "tickets_booked",
            "message": "Too small: expected number to be >0"
        }
    ]
}
```
