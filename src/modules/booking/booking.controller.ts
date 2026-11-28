import status from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { BookingServices } from './booking.service';

const createBooking = catchAsync(async (req, res) => {
    const result = await BookingServices.createBooking(req.body, req.user);
    sendResponse(res, {
        statusCode: status.CREATED,
        message: 'Tickets booked successfully',
        data: result,
    });
});

export const BookingControllers = {
    createBooking,
};
