import status from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { EventServices } from './event.service';

const createEvent = catchAsync(async (req, res) => {
    const result = await EventServices.createEvent(req.body, req.user);
    sendResponse(res, {
        statusCode: status.CREATED,
        message: 'Event created successfully',
        data: result,
    });
});

export const EventControllers = {
    createEvent,
};
