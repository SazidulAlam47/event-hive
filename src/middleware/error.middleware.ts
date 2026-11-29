/* eslint-disable no-console */
/* eslint-disable no-unused-vars */
/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ErrorRequestHandler } from 'express';
import status from 'http-status';
import { ZodError } from 'zod';
import AppError from '../errors/AppError';
import formatZodErrorMessage, {
    type TErrorDetail,
} from '../utils/formatZodErrorMessage';

const globalErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
    let statusCode: number = status.INTERNAL_SERVER_ERROR;
    let message = 'Something went wrong';
    let errors: TErrorDetail[] | undefined;

    if (err instanceof ZodError) {
        statusCode = status.BAD_REQUEST;
        message = 'Validation Error';
        errors = formatZodErrorMessage(err);
    } else if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
    } else {
        console.error(err);
    }

    res.status(statusCode).json({
        success: false,
        message,
        errors,
    });
};

export default globalErrorHandler;
