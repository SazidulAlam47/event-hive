import z from 'zod';

const createBooking = z.object({
    event_id: z.number().int().positive(),
    tickets_booked: z.number().int().positive(),
});

export const BookingValidations = {
    createBooking,
};
