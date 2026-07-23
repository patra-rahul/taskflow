import { Router } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { authenticate } from "../controllers/controller.auth.js";

const viewRouter = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

viewRouter.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "../../views/register.html"));
});

viewRouter.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "../../views/login.html"));
});

viewRouter.get("/create", authenticate, (req, res) => {
  res.sendFile(path.join(__dirname, "../../views/create.html"));
});

viewRouter.get("/dashboard", authenticate, (req, res) => {
  res.sendFile(path.join(__dirname, "../../views/dashboard.html"));
});

export default viewRouter;
