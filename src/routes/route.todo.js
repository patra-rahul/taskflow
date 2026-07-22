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
  todoController.createTodo,
  authController.refresh
);

export default todoRouter;
