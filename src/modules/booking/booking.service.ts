import status from 'http-status';
import { pool } from '../../config/db';
import ApiError from '../../errors/ApiError';
import type { TDecodedUser } from '../auth/auth.interface';
import type { TCreateBookingPayload } from './booking.interface';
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
    const bookingsQuery = await pool.query(
        `
            SELECT * FROM bookings
            WHERE attendee_id = $1
        `,
        [decodedUser.id],
    );
    return bookingsQuery.rows;
};

export const BookingServices = {
    createBooking,
    getUserBookings,
};
