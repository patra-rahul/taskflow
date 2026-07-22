import express from "express";
import authRouter from "./routes/route.auth.js";
import todoRouter from "./routes/route.todo.js";
import cookieParser from "cookie-parser";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api/auth', authRouter);
app.use('/api/todo', todoRouter);
export default app;
