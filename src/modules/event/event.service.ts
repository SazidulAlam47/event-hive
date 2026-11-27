import status from 'http-status';
import { pool } from '../../config/db';
import ApiError from '../../errors/ApiError';
import type { TDecodedUser } from '../auth/auth.interface';
import type { TCreateEventPayload } from './event.interface';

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

const getEventById = async (eventIdString: string) => {
    const eventIdNum = parseInt(eventIdString);

    if (isNaN(eventIdNum)) {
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

    const event = eventQuery.rows[0];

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

export const EventServices = {
    createEvent,
    getAllEvents,
    getEventById,
};
