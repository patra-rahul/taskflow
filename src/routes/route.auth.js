import { Router } from 'express';
import * as authController from '../controllers/controller.auth.js'

const authRouter = Router();

/**
 * POST api/auth/register
 */
authRouter.post('/register', authController.register);

export default authRouter;