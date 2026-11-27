import z from 'zod';
import type { EventValidations } from './event.validation';

export type TCreateEventPayload = z.infer<typeof EventValidations.createEvent>;

export type TUpdateEventPayload = Partial<TCreateEventPayload>;
