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

const getAllEvents = catchAsync(async (req, res) => {
    const result = await EventServices.getAllEvents(req.query);
    sendResponse(res, {
        statusCode: status.OK,
        message: 'Events retrieved successfully',
        data: result,
    });
});

const getEventById = catchAsync(async (req, res) => {
    const result = await EventServices.getEventById(req.params.id as string);
    sendResponse(res, {
        statusCode: status.OK,
        message: 'Event retrieved successfully',
        data: result,
    });
});

const updateEvent = catchAsync(async (req, res) => {
    const result = await EventServices.updateEvent(
        req.params.id as string,
        req.body,
        req.user,
    );
    sendResponse(res, {
        statusCode: status.OK,
        message: 'Event updated successfully',
        data: result,
    });
});

export const EventControllers = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
};
