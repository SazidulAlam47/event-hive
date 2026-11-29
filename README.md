# Event Hive Backend

Event Hive is a backend server for managing events and ticket bookings, built with Express 5, TypeScript, and PostgreSQL (`pg`). Organizers can create, update, and delete events, while attendees (and organizers) can browse events, book tickets, and cancel bookings.

- **Live Deployment:** 
- **Interview Video:** 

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

| Script | Description |
| :--- | :--- |
| `npm run dev` | Start development server with `tsx watch` |
| `npm run build` | Bundle TypeScript to `dist/` with `tsup` |
| `npm start` | Run the compiled `dist/server.js` |
| `npm run format` | Format `src/` with Prettier |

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
│   └── ApiError.ts         # Custom HTTP error class
├── middleware/
│   ├── auth.middleware.ts  # JWT verification & role-based access control
│   ├── error.middleware.ts # Centralized Zod, ApiError, and 500 handler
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

### Auth

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/signup` | Public | Register a new user (`role` defaults to `attendee`) |
| `POST` | `/auth/login` | Public | Log in and receive a JWT + user profile |

### Events

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/events` | Public | List all events, newest first. Supports `?search=` on title/description |
| `GET` | `/events/:id` | Public | Get a single event with `organizer` details (`id`, `name`, `email`) |
| `POST` | `/events` | Organizer | Create a new event (`available_seats` starts equal to `total_seats`) |
| `PATCH` | `/events/:id` | Organizer (owner) | Update event fields; recalculates `available_seats` if `total_seats` changes |
| `DELETE` | `/events/:id` | Organizer (owner) | Delete an event (blocked if it has `confirmed` bookings) |

### Bookings

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/bookings` | Authenticated | Book tickets for an upcoming event (organizers cannot book their own events) |
| `GET` | `/bookings` | Authenticated | Get the logged-in user's bookings, newest first |
| `PATCH` | `/bookings/:id/cancel` | Authenticated (owner) | Cancel a confirmed booking and restore seats to the event |

---

## Response Format

All responses follow a consistent JSON structure:

**Success:**
```json
{
    "success": true,
    "message": "Operation description",
    "data": {}
}
```

**Error:**
```json
{
    "success": false,
    "message": "Validation Error",
    "errors": [
        { "field": "tickets_booked", "message": "Too small: expected number to be >0" }
    ]
}
```
