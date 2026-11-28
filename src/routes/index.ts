import { Router } from 'express';
import { AuthRouters } from '../modules/auth/auth.route';
import { EventRouters } from '../modules/event/event.route';
import { BookingRouters } from '../modules/booking/booking.route';

const router: Router = Router();

const moduleRoutes = [
    {
        path: '/auth',
        route: AuthRouters,
    },
    {
        path: '/events',
        route: EventRouters,
    },
    {
        path: '/bookings',
        route: BookingRouters,
    },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
