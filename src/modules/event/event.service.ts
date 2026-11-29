import status from 'http-status';
import { pool } from '../../config/db';
import ApiError from '../../errors/ApiError';
import type { TDecodedUser } from '../auth/auth.interface';
import type {
    TCreateEventPayload,
    TEvent,
    TUpdateEventPayload,
} from './event.interface';

const createEvent = async (
    payload: TCreateEventPayload,
    decodedUser: TDecodedUser,
) => {
    const newEventQuery = await pool.query(
        `
            INSERT INTO events (title, description, date, location, total_seats, available_seats, price, category, organizer_id) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
            RETURNING *
        `,
        [
            payload.title,
            payload.description,
            payload.date,
            payload.location,
            payload.total_seats,
            payload.total_seats,
            payload.price,
            payload.category,
            decodedUser.id,
        ],
    );

    if (!newEventQuery.rowCount) {
        throw new ApiError(
            status.INTERNAL_SERVER_ERROR,
            'Failed to create event',
        );
    }

    return newEventQuery.rows[0];
};

const getAllEvents = async ({ search }: { search?: string }) => {
    if (search) {
        const eventsQuery = await pool.query(
            `
            SELECT * FROM events
            WHERE title ILIKE $1 OR description ILIKE $1
            ORDER BY created_at DESC
        `,
            [`%${search}%`],
        );
        return eventsQuery.rows;
    }
    const eventsQuery = await pool.query(`
        SELECT * FROM events
        ORDER BY created_at DESC
    `);

    return eventsQuery.rows;
};

const getEventById = async (eventIdStr: string) => {
    const eventIdNum = Number(eventIdStr);
    if (!Number.isInteger(eventIdNum) || eventIdNum <= 0) {
        throw new ApiError(status.BAD_REQUEST, 'Invalid event ID');
    }

    const eventQuery = await pool.query(
        `
            SELECT * FROM events
            WHERE id = $1
        `,
        [eventIdNum],
    );

    if (!eventQuery.rowCount) {
        throw new ApiError(status.NOT_FOUND, 'Event not found');
    }

    const event: TEvent = eventQuery.rows[0];

    const userQuery = await pool.query(
        `
            SELECT id, email, name FROM users
            WHERE id = $1
        `,
        [event.organizer_id],
    );

    if (!userQuery.rowCount) {
        throw new ApiError(status.NOT_FOUND, 'Organizer not found');
    }

    const organizer = userQuery.rows[0];

    return { ...event, organizer };
};

const updateEvent = async (
    eventIdStr: string,
    payload: TUpdateEventPayload,
    decodedUser: TDecodedUser,
) => {
    const eventIdNum = Number(eventIdStr);
    if (!Number.isInteger(eventIdNum) || eventIdNum <= 0) {
        throw new ApiError(status.BAD_REQUEST, 'Invalid event ID');
    }

    const existingEventQuery = await pool.query(
        `
            SELECT * FROM events 
            WHERE id = $1
        `,
        [eventIdNum],
    );

    if (!existingEventQuery.rowCount) {
        throw new ApiError(status.NOT_FOUND, 'Event not found');
    }

    if (existingEventQuery.rows[0].organizer_id !== decodedUser.id) {
        throw new ApiError(status.FORBIDDEN, 'Forbidden access');
    }

    let available_seats: number | undefined;
    if (payload.total_seats) {
        const bookingQuery = await pool.query(
            `
                SELECT SUM(tickets_booked) as total_booked
                FROM bookings
                WHERE event_id = $1 AND status = 'confirmed'
            `,
            [eventIdNum],
        );
        available_seats =
            payload.total_seats - (bookingQuery.rows[0].total_booked || 0);

        if (available_seats < 0) {
            throw new ApiError(
                status.BAD_REQUEST,
                'Total seats cannot be less than the number of already booked tickets',
            );
        }
    }

    const updateQuery = await pool.query(
        `
            UPDATE events
            SET 
                title = COALESCE($1, title), 
                description = COALESCE($2, description), 
                category = COALESCE($3, category), 
                date = COALESCE($4, date), 
                location = COALESCE($5, location), 
                total_seats = COALESCE($6, total_seats),
                available_seats = COALESCE($7, available_seats),
                price = COALESCE($8, price),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $9
            RETURNING *
        `,
        [
            payload.title,
            payload.description,
            payload.category,
            payload.date,
            payload.location,
            payload.total_seats,
            available_seats,
            payload.price,
            eventIdNum,
        ],
    );

    if (!updateQuery.rowCount) {
        throw new ApiError(status.NOT_FOUND, 'Event not found');
    }

    return updateQuery.rows[0];
};

const deleteEvent = async (eventIdStr: string, decodedUser: TDecodedUser) => {
    const eventIdNum = Number(eventIdStr);
    if (!Number.isInteger(eventIdNum) || eventIdNum <= 0) {
        throw new ApiError(status.BAD_REQUEST, 'Invalid event ID');
    }

    const existingEventQuery = await pool.query(
        `
            SELECT * FROM events 
            WHERE id = $1
        `,
        [eventIdNum],
    );

    if (!existingEventQuery.rowCount) {
        throw new ApiError(status.NOT_FOUND, 'Event not found');
    }

    if (existingEventQuery.rows[0].organizer_id !== decodedUser.id) {
        throw new ApiError(status.FORBIDDEN, 'Forbidden access');
    }

    const bookingQuery = await pool.query(
        `
            SELECT * FROM bookings
            WHERE event_id = $1 AND status = 'confirmed'
        `,
        [eventIdNum],
    );

    if (bookingQuery.rowCount) {
        throw new ApiError(
            status.BAD_REQUEST,
            'Cannot delete event with existing bookings',
        );
    }

    const deleteQuery = await pool.query(
        `
            DELETE FROM events
            WHERE id = $1
        `,
        [eventIdNum],
    );

    if (!deleteQuery.rowCount) {
        throw new ApiError(status.NOT_FOUND, 'Event not found');
    }

    return null;
};

export const EventServices = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent,
};
