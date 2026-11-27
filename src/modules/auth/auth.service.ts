import status from 'http-status';
import { pool } from '../../config/db';
import ApiError from '../../errors/ApiError';
import type { TUser } from './auth.interface';
import { hashPassword } from '../../utils/bcrypt';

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

    const newUser = {
        name: payload.name,
        email: payload.email,
        password: hashedPassword,
        role: payload.role,
    };

    const result = await pool.query(
        `
            INSERT INTO users (name, email, password, role) 
            VALUES ($1, $2, $3, $4) 
            RETURNING *
        `,
        [newUser.name, newUser.email, newUser.password, newUser.role],
    );

    if (!result.rowCount) {
        throw new ApiError(
            status.INTERNAL_SERVER_ERROR,
            'Failed to register user',
        );
    }

    delete result.rows[0].password; // Remove password from the response

    return result.rows[0];
};

export const AuthServices = {
    register,
};
