import { Router } from 'express';
import { AuthControllers } from './auth.controller';
import validateRequest from '../../middleware/validate.middleware';
import { AuthValidations } from './auth.validation';

const router = Router();

router.post(
    '/signup',
    validateRequest(AuthValidations.register),
    AuthControllers.register,
);

router.post(
    '/login',
    validateRequest(AuthValidations.login),
    AuthControllers.login,
);

export const AuthRouters: Router = router;
