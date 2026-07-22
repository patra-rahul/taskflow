import { Router } from 'express';
import * as authController from '../controllers/controller.auth.js'
import * as todoController from '../controllers/controller.todo.js'

const authRouter = Router();

/**
 * POST api/auth/register
 */
authRouter.post('/register', authController.register);

/**
 * POST api/auth/login
 */
authRouter.post('/login', authController.login);

/**
 * GET api/auth/refresh
 */
authRouter.get('/refresh', authController.refresh);


/**
 * GET api/auth/logout
 */
authRouter.get('/logout', authController.logout);

export default authRouter;