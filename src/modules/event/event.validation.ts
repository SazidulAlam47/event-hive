import z from 'zod';

const createEvent = z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    category: z.string().min(1),
    date: z.iso.datetime(),
    location: z.string().min(1),
    total_seats: z.number().int().positive(),
    price: z.number().nonnegative(),
});

export const EventValidations = {
    createEvent,
};
