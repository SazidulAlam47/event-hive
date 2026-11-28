import type { JwtPayload } from 'jsonwebtoken';
import type { UserRoles } from './auth.constant';
import type { AuthValidations } from './auth.validation';
import type z from 'zod';

export type TUserRole = (typeof UserRoles)[number];

export type TJwtCustomPayload = {
    id: number;
    role: TUserRole;
};

export type TDecodedUser = TJwtCustomPayload & JwtPayload;

export type TRegisterPayload = z.infer<typeof AuthValidations.register>;

export type TLoginPayload = z.infer<typeof AuthValidations.login>;

export type TUser = {
    id: number;
    name: string;
    email: string;
    password: string;
    role: TUserRole;
    created_at: Date;
    updated_at: Date;
};
