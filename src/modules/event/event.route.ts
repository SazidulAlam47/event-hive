import { EventControllers } from './event.controller';
import { Router } from 'express';
import validateRequest from '../../middleware/validate.middleware';
import { EventValidations } from './event.validation';
import auth from '../../middleware/auth.middleware';

const router = Router();

router.get('/', EventControllers.getAllEvents);
router.get('/:id', EventControllers.getEventById);

router.post(
    '/',
    auth('organizer'),
    validateRequest(EventValidations.createEvent),
    EventControllers.createEvent,
);

router.patch(
    '/:id',
    auth('organizer'),
    validateRequest(EventValidations.updateEvent),
    EventControllers.updateEvent,
);

router.delete('/:id', auth('organizer'), EventControllers.deleteEvent);

export const EventRouters: Router = router;
