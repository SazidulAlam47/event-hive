import status from 'http-status';
import { pool } from '../../config/db';
import ApiError from '../../errors/ApiError';
import type { TDecodedUser } from '../auth/auth.interface';
import type { TBooking, TCreateBookingPayload } from './booking.interface';
import type { TEvent } from '../event/event.interface';

const createBooking = async (
    payload: TCreateBookingPayload,
    decodedUser: TDecodedUser,
) => {
    const eventQuery = await pool.query(
        `
            SELECT * FROM events
            WHERE id = $1
        `,
        [payload.event_id],
    );

    if (!eventQuery.rowCount) {
        throw new ApiError(status.NOT_FOUND, 'Event not found');
    }

    const event: TEvent = eventQuery.rows[0];

    if (event.organizer_id === decodedUser.id) {
        throw new ApiError(
            status.FORBIDDEN,
            'Organizers cannot book tickets for their own events',
        );
    }

    if (event.date < new Date()) {
        throw new ApiError(
            status.BAD_REQUEST,
            'Cannot book tickets for past events',
        );
    }

    if (payload.tickets_booked > event.available_seats) {
        throw new ApiError(
            status.BAD_REQUEST,
            'Not enough tickets available for booking',
        );
    }

    const total_price = Number(event.price) * payload.tickets_booked;

    const bookingStatus = 'confirmed';

    const available_seats = event.available_seats - payload.tickets_booked;

    const bookingQuery = await pool.query(
        `
            INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `,
        [
            payload.event_id,
            decodedUser.id,
            payload.tickets_booked,
            total_price,
            bookingStatus,
        ],
    );
    await pool.query(
        `
            UPDATE events
            SET
                available_seats = COALESCE($1, available_seats),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        `,
        [available_seats, payload.event_id],
    );

    return bookingQuery.rows[0];
};

const getUserBookings = async (decodedUser: TDecodedUser) => {
    /*

    Sample Response:
      [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
     */

    const bookingsQuery = await pool.query(
        `
            SELECT id, event_id, tickets_booked, total_price, status, created_at FROM bookings
            WHERE attendee_id = $1
        `,
        [decodedUser.id],
    );

    const bookings: TBooking[] = bookingsQuery.rows;

    const bookingsWithEventDetails = await Promise.all(
        bookings.map(async (booking) => {
            const eventQuery = await pool.query(
                `
                    SELECT id, title, date, location FROM events
                    WHERE id = $1
                `,
                [booking.event_id],
            );
            return {
                ...booking,
                event: eventQuery.rows[0],
                event_id: undefined,
            };
        }),
    );

    return bookingsWithEventDetails;
};

const cancelBooking = async (
    bookingIdStr: string,
    decodedUser: TDecodedUser,
) => {
    const bookingIdNum = Number(bookingIdStr);
    if (!Number.isInteger(bookingIdNum) || bookingIdNum <= 0) {
        throw new ApiError(status.BAD_REQUEST, 'Invalid booking ID');
    }

    const bookingQuery = await pool.query(
        `
            SELECT * FROM bookings
            WHERE id = $1
        `,
        [bookingIdNum],
    );

    if (!bookingQuery.rowCount) {
        throw new ApiError(status.NOT_FOUND, 'Booking not found');
    }

    const booking: TBooking = bookingQuery.rows[0];

    if (booking.attendee_id !== decodedUser.id) {
        throw new ApiError(
            status.FORBIDDEN,
            'You are not authorized to cancel this booking',
        );
    }

    if (booking.status === 'cancelled') {
        throw new ApiError(status.CONFLICT, 'Booking is already cancelled');
    }

    const eventQuery = await pool.query(
        `
            SELECT * FROM events
            WHERE id = $1
        `,
        [booking.event_id],
    );

    if (!eventQuery.rowCount) {
        throw new ApiError(status.NOT_FOUND, 'Event not found');
    }

    const event: TEvent = eventQuery.rows[0];

    if (event.date < new Date()) {
        throw new ApiError(
            status.BAD_REQUEST,
            'A booking cannot be cancelled after the event has started',
        );
    }

    const updatedAvailableSeats =
        event.available_seats + booking.tickets_booked;
    const newBookingStatus = 'cancelled';

    const updatedBookingQuery = await pool.query(
        `
            UPDATE bookings
            SET 
                status = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `,
        [newBookingStatus, booking.id],
    );

    await pool.query(
        `
            UPDATE events
            SET 
                available_seats = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        `,
        [updatedAvailableSeats, booking.event_id],
    );

    return updatedBookingQuery.rows[0];
};

export const BookingServices = {
    createBooking,
    getUserBookings,
    cancelBooking,
};
