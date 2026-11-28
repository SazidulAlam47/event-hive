import z from 'zod';
import type { EventValidations } from './event.validation';

export type TCreateEventPayload = z.infer<typeof EventValidations.createEvent>;

export type TUpdateEventPayload = Partial<TCreateEventPayload>;

export type TEvent = {
    id: number;
    title: string;
    description: string;
    category: string;
    date: Date;
    location: string;
    total_seats: number;
    available_seats: number;
    price: string;
    organizer_id: number;
    created_at: Date;
    updated_at: Date;
};
