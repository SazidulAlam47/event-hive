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

const getUserBookings = catchAsync(async (req, res) => {
    const result = await BookingServices.getUserBookings(req.user);
    sendResponse(res, {
        statusCode: status.OK,
        message: 'Bookings retrieved successfully',
        data: result,
    });
});

const cancelBooking = catchAsync(async (req, res) => {
    const result = await BookingServices.cancelBooking(
        req.params.id as string,
        req.user,
    );
    sendResponse(res, {
        statusCode: status.OK,
        message: 'Booking cancelled successfully',
        data: result,
    });
});

export const BookingControllers = {
    createBooking,
    getUserBookings,
    cancelBooking,
};
