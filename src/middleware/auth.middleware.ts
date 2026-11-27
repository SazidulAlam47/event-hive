import type { NextFunction, Request, Response } from 'express';
import status from 'http-status';
import catchAsync from '../utils/catchAsync';
import ApiError from '../errors/ApiError';
import { verifyToken } from '../utils/token';
import env from '../config/env';
import { pool } from '../config/db';
import type { TUserRole } from '../modules/auth/auth.interface';

const auth = (...requiredRoles: TUserRole[]) => {
    return catchAsync(
        async (req: Request, res: Response, next: NextFunction) => {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                throw new ApiError(
                    status.UNAUTHORIZED,
                    'You are not authorized',
                );
            }

            const token = authHeader.startsWith('Bearer ')
                ? authHeader.split(' ')[1]
                : authHeader;

            if (!token) {
                throw new ApiError(
                    status.UNAUTHORIZED,
                    'You are not authorized',
                );
            }

            const decoded = verifyToken(token, env.jwt.secret as string);

            const { id, role } = decoded;
            const user = await pool.query(
                `
                    SELECT * FROM users
                    WHERE id = $1
                `,
                [id],
            );

            if (!user.rowCount) {
                throw new ApiError(
                    status.UNAUTHORIZED,
                    'You are not authorized',
                );
            }

            if (requiredRoles.length && !requiredRoles.includes(role)) {
                throw new ApiError(status.FORBIDDEN, 'Forbidden access');
            }

            req.user = decoded;
            next();
        },
    );
};

export default auth;
