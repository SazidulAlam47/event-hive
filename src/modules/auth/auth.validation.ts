import z from 'zod';
import { UserRoles } from './auth.constant';

const register = z.object({
    name: z.string().min(1),
    email: z.email(),
    password: z.string().min(6),
    role: z.enum(UserRoles).default('attendee'),
});

const login = z.object({
    email: z.email(),
    password: z.string().min(1),
});

export const AuthValidations = {
    register,
    login,
};
