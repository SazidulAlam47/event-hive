import status from 'http-status';
import { pool } from '../../config/db';
import ApiError from '../../errors/ApiError';
import type { TJwtCustomPayload, TLoginPayload, TUser } from './auth.interface';
import { comparePassword, hashPassword } from '../../utils/bcrypt';
import { createToken } from '../../utils/token';
import type { Secret } from 'jsonwebtoken';
import type ms from 'ms';
import env from '../../config/env';

const register = async (payload: TUser) => {
    const user = await pool.query(
        `
            SELECT * FROM users
            WHERE email = $1
        `,
        [payload.email],
    );

    if (user.rowCount) {
        throw new ApiError(status.CONFLICT, 'This Email is Already registered');
    }

    const hashedPassword = await hashPassword(payload.password);

    const newUserData = {
        name: payload.name,
        email: payload.email,
        password: hashedPassword,
        role: payload.role,
    };

    const newUserQuery = await pool.query(
        `
            INSERT INTO users (name, email, password, role) 
            VALUES ($1, $2, $3, $4) 
            RETURNING *
        `,
        [
            newUserData.name,
            newUserData.email,
            newUserData.password,
            newUserData.role,
        ],
    );

    if (!newUserQuery.rowCount) {
        throw new ApiError(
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
        throw new ApiError(status.NOT_FOUND, 'This email is not registered');
    }

    const user = userQuery.rows[0];

    const isCorrectPassword = await comparePassword(
        payload.password,
        user.password,
    );

    if (!isCorrectPassword) {
        throw new ApiError(status.UNAUTHORIZED, 'Wrong password');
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

    delete user.password;
    delete user.created_at;
    delete user.updated_at;

    return { token, user };
};

export const AuthServices = {
    register,
    login,
};
