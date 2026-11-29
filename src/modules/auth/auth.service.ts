import status from 'http-status';
import { pool } from '../../config/db';
import AppError from '../../errors/AppError';
import type {
    TJwtCustomPayload,
    TLoginPayload,
    TRegisterPayload,
    TUser,
} from './auth.interface';
import { comparePassword, hashPassword } from '../../utils/bcrypt';
import { createToken } from '../../utils/token';
import type { Secret } from 'jsonwebtoken';
import type ms from 'ms';
import env from '../../config/env';

const register = async (payload: TRegisterPayload) => {
    const userQuery = await pool.query(
        `
            SELECT * FROM users
            WHERE email = $1
        `,
        [payload.email],
    );

    if (userQuery.rowCount) {
        throw new AppError(status.CONFLICT, 'This Email is Already registered');
    }

    const hashedPassword = await hashPassword(payload.password);

    const newUserQuery = await pool.query(
        `
            INSERT INTO users (name, email, password, role) 
            VALUES ($1, $2, $3, $4) 
            RETURNING *
        `,
        [payload.name, payload.email, hashedPassword, payload.role],
    );

    if (!newUserQuery.rowCount) {
        throw new AppError(
            status.INTERNAL_SERVER_ERROR,
            'Failed to register user',
        );
    }

    const newUser = newUserQuery.rows[0];

    delete newUser.password; // Remove password from the response

    return newUser;
};

const login = async (payload: TLoginPayload) => {
    const userQuery = await pool.query(
        `
            SELECT * FROM users
            WHERE email = $1
        `,
        [payload.email],
    );

    if (!userQuery.rowCount) {
        throw new AppError(status.UNAUTHORIZED, 'Invalid email or password');
    }

    const user: TUser = userQuery.rows[0];

    const isCorrectPassword = await comparePassword(
        payload.password,
        user.password,
    );

    if (!isCorrectPassword) {
        throw new AppError(status.UNAUTHORIZED, 'Invalid email or password');
    }

    const jwtPayload: TJwtCustomPayload = {
        id: user.id,
        role: user.role,
    };

    const token = createToken(
        jwtPayload,
        env.jwt.secret as Secret,
        env.jwt.expiresIn as ms.StringValue,
    );

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};

export const AuthServices = {
    register,
    login,
};
