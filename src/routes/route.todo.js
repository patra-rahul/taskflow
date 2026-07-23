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

/**
 * GET /api/todo/delete
 */
todoRouter.get('/delete/:id', authController.authenticate, todoController.deleteTodo);


/**
 * GET api/todo/edit/:id
 */
todoRouter.get('/edit/:id', authController.authenticate, todoController.editTodoShow);

/**
 * POST /api/todo/edit-todo/:id
 */
todoRouter.post('/edit-todo/:id', authController.authenticate, todoController.editTodo);


export default todoRouter;
