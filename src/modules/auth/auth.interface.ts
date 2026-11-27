import type { JwtPayload } from 'jsonwebtoken';
import type { UserRoles } from './auth.constant';
import type { AuthValidations } from './auth.validation';
import type z from 'zod';

export type TUserRole = (typeof UserRoles)[number];

export type TJwtCustomPayload = {
    id: string;
    role: TUserRole;
};

export type TDecodedUser = TJwtCustomPayload & JwtPayload;

export type TUser = z.infer<typeof AuthValidations.register>;

export type TLoginPayload = z.infer<typeof AuthValidations.login>;
