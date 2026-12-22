import express from "express";
import { prisma } from "./db.js";
import { validate } from "./middlewares/validate.js";
import { createTodoSchema, getTodoSchema, summaryTodoSchema, todoIdSchema, updateTodoSchema } from "./schemas/todoSchema.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { loginSchema, signupSchema } from "./schemas/userSchema.js";
import cookieParser from "cookie-parser";
import { randomBytes } from "node:crypto";
import { isLogin } from "./middlewares/isLogin.js";
import bcrypt from "bcrypt";
import { createTodo, deleteTodo, getTodos, getTodoSummary, updateTodo } from "./controllers/todoController.js";

const app = express();
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("server on");
});

app.post("/signup", validate(signupSchema), async (req, res) => {
  const { email, password, nickname } = req.validated.body;

  const existingUser = await prisma.users.findUnique({ where: { email: email } });
  if (existingUser) {
    return res.status(409).json({
      data: null,
      meta: { message: "the email already exists", success: false },
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await prisma.users.create({
    data: { email: email, password: hashedPassword, nickname: nickname },
    select: { id: true, email: true, nickname: true },
  });

  return res.status(201).json({
    data: user,
    meta: { message: "signup success", success: true },
  });
});

app.post("/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.validated.body;

  const user = await prisma.users.findUnique({ where: { email: email } });
  if (!user) {
    return res.status(401).json({
      data: null,
      meta: { message: "invalid email or password", success: false },
    });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({
      data: null,
      meta: { message: "invalid email or password", success: false },
    });
  }

  const token = randomBytes(32).toString("hex");
  const maxAge = 1000 * 60 * 60 * 24;
  const expiresAt = new Date(Date.now() + maxAge);

  await prisma.users.update({
    where: { id: user.id },
    data: { token, expiresAt },
  });

  res.cookie("token", token, { httpOnly: true, secure: false, sameSite: "lax", maxAge: maxAge });

  return res.status(200).json({
    data: { id: user.id, email: user.email, nickname: user.nickname },
    meta: { message: "login success", success: true },
  });
});

app.post("/logout", isLogin, async (req, res) => {
  await prisma.users.update({
    where: { id: req.user.id, token: req.cookies.token },
    data: { token: null, expiresAt: null },
  });

  res.clearCookie("token");

  return res.status(200).json({
    data: null,
    meta: { message: "logout success", success: true },
  });
});

app.get("/me", isLogin, (req, res) => {
  const { id, email, nickname } = req.user;

  return res.status(200).json({
    data: { id: id, email: email, nickname: nickname },
    meta: { message: "retrieve login user", success: true },
  });
});

app.get("/todos", isLogin, validate(getTodoSchema, "query"), getTodos);

app.post("/todos", isLogin, validate(createTodoSchema), createTodo);

app.patch("/todos/:id", isLogin, validate(todoIdSchema, "params"), validate(updateTodoSchema), updateTodo);

app.delete("/todos/:id", isLogin, validate(todoIdSchema, "params"), deleteTodo);

app.get("/todos/summary", isLogin, validate(summaryTodoSchema, "query"), getTodoSummary);

app.use(errorHandler);

app.listen(4000, () => {
  console.log("todo on");
});
