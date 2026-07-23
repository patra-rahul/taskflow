import prisma from "../../database/db.config.js";
import jwt from "jsonwebtoken";
import cookie from "cookie-parser";
import config from "../config/config.js";
import { refresh } from "./controller.auth.js";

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
  } catch (error){
    console.log("Couldn't access the Access Token", error.message)
  }
}
