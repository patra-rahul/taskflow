import prisma from "../../database/db.config.js";
import jwt from "jsonwebtoken";
import cookie from "cookie-parser";
import config from "../config/config.js";
import { refresh } from "./controller.auth.js";
import ejs from "ejs";

export async function createTodo(req, res) {
  const { title, description, status } = req.body;
  const userId = req.user.id;

  if (!title || !description) {
    return res.status(400).json({
      message: "Title and Description both are required",
    });
  }

  const todoItemExists = await prisma.todo.findFirst({
    where: {
      userId,
      AND: [{ title }, { description }],
    },
  });

  if (todoItemExists) {
    return res.status(400).json({
      message: "Todo item already exists",
    });
  }

  const todoItem = await prisma.todo.create({
    data: {
      userId,
      title,
      description,
      status: status || "TODO",
    },
  });

  // return res.status(200).json({
  //   message: "Todo item created successfully",
  //   item: todoItem,
  // });

  res.redirect("/dashboard");
}

export async function dashboard(req, res) {
  try {
    const userAccessToken = req.cookies.accessToken;
    const decodeUserAccessToken = jwt.verify(
      userAccessToken,
      config.JWT_SECRET,
    );

    const userId = decodeUserAccessToken.id;
    let queryObject = {};
    if (userId) {
      queryObject.userId = Number(userId);
    }
    const allTodoItems = await prisma.todo.findMany({
      where: queryObject,
    });

    if (!allTodoItems) {
      return res.status(404);
    }
    return res.status(200).json(allTodoItems);
  } catch (error) {
    console.log("Couldn't access the Access Token", error.message);
  }
}

export async function deleteTodo(req, res) {
  const todoId = req.params.id;

  const deleteTodo = await prisma.todo.delete({
    where: {
      id: Number(todoId),
    },
  });

  if (!deleteTodo) {
    return res.status(400).json({
      msg: "Failed to delete todo item",
    });
  }

  res.redirect("/dashboard");
}

export async function editTodoShow(req, res) {
  const id = Number(req.params.id);
  const todoItem = await prisma.todo.findFirst({
    where: {
      id: id,
    },
  });

  if (!todoItem) {
    return res.status(400).json({
      msg: "Todo item not found",
    });
  }

  const todoItemObject = {
    id: todoItem.id,
    title: todoItem.title,
    description: todoItem.description,
    status: todoItem.status,
  };

  res.render("edit", { todo: todoItemObject });
}

export async function editTodo(req, res) {
  const { title, description, status } = req.body;
  const todoId = Number(req.params.id);

  if (!title || !description) {
    return res.status(400).json({
      message: "Title and Description both are required",
    });
  }

  const todoItemExists = await prisma.todo.findFirst({
    where: {
      id: todoId,
    },
  });

  const editTodo = await prisma.todo.update({
    where: {
      id: todoId,
    },
    data: {
      title,
      description,
      status: status || "TODO",
      updated_at: new Date().toISOString(),
    },
  });
  res.redirect("/dashboard");
}
