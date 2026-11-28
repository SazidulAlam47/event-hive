import { Router } from 'express';
import validateRequest from '../../middleware/validate.middleware';
import auth from '../../middleware/auth.middleware';
import { BookingValidations } from './booking.validation';
import { BookingControllers } from './booking.controller';

const router = Router();

router.get('/', auth(), BookingControllers.getUserBookings);

router.post(
    '/',
    auth('organizer', 'attendee'),
    validateRequest(BookingValidations.createBooking),
    BookingControllers.createBooking,
);

router.patch('/:id/cancel', auth(), BookingControllers.cancelBooking);

export const BookingRouters: Router = router;
