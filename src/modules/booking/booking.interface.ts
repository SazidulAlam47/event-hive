import type z from 'zod';
import type { BookingValidations } from './booking.validation';
import type { BookingStatus } from './booking.constant';

export type TCreateBookingPayload = z.infer<
    typeof BookingValidations.createBooking
>;

export type TBookingStatus = (typeof BookingStatus)[number];

export type TBooking = {
    id: number;
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    total_price: string;
    status: TBookingStatus;
    created_at: Date;
    updated_at: Date;
};
