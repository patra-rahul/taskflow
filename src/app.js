import express from "express";

import authRouter from "./routes/route.auth.js";
import todoRouter from "./routes/route.todo.js";
import viewRouter from "./routes/route.view.js";

import cookieParser from "cookie-parser";
import path from "path";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static("public"));

app.use("/api/auth", authRouter);
app.use("/api/todo", todoRouter);
app.use("/", viewRouter);

app.set("view engine", "ejs")

export default app;
