import z from 'zod';

const createEvent = z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    category: z.string().min(1),
    date: z.iso.datetime({ offset: true }),
    location: z.string().min(1),
    total_seats: z.number().int().positive(),
    price: z.number().nonnegative(),
});

const updateEvent = createEvent
    .partial()
    .refine(
        (data) => Object.values(data).some((value) => value !== undefined),
        {
            message: 'At least one field must be provided for update',
        },
    );

export const EventValidations = {
    createEvent,
    updateEvent,
};
