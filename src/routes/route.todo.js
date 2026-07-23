import { Router } from "express";
const todoRouter = Router();
import * as todoController from "../controllers/controller.todo.js";
import * as authController from "../controllers/controller.auth.js";

/**
 * POST /api/todo/create
 */
todoRouter.post(
  "/create",
  authController.authenticate,
  todoController.createTodo
);


/**
 * GET /api/todo/dashboard
 */
todoRouter.get('/dashboard', authController.authenticate, todoController.dashboard)
export default todoRouter;
