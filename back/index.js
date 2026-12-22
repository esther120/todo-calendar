import express from "express";
import { prisma } from "./db.js";
import { validate } from "./middlewares/validate.js";
import { createTodoSchema, getTodoSchema, summaryTodoSchema, todoIdSchema, updateTodoSchema } from "./schemas/todoSchema.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { getMonthFilter } from "./utils/date.js";
import { loginSchema, signupSchema } from "./schemas/userSchema.js";
import cookieParser from "cookie-parser";
import { randomBytes } from "node:crypto";
import { isLogin } from "./middlewares/isLogin.js";
import bcrypt from "bcrypt";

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

app.get("/todos", isLogin, validate(getTodoSchema, "query"), async (req, res) => {
  const { date, month } = req.validated.query;

  const todos = await prisma.todos.findMany({
    where: { userId: req.user.id, date: date ? new Date(date) : month ? getMonthFilter(month) : undefined },
    orderBy: { date: "asc" },
  });

  return res.status(200).json({
    data: todos,
    meta: { message: "retrieve todos", success: true },
  });
});

app.post("/todos", isLogin, validate(createTodoSchema), async (req, res) => {
  const { title, date, labelColor } = req.validated.body;

  const todo = await prisma.todos.create({
    data: { title: title, date: new Date(date), labelColor: labelColor, userId: req.user.id },
  });

  return res.status(201).json({
    data: todo,
    meta: { message: "todo created", success: true },
  });
});

app.patch("/todos/:id", isLogin, validate(todoIdSchema, "params"), validate(updateTodoSchema), async (req, res) => {
  const { id } = req.validated.params;
  const { title, date, labelColor, done } = req.validated.body;

  const todo = await prisma.todos.update({
    where: { id: id, userId: req.user.id },
    data: { title: title, date: date ? new Date(date) : undefined, labelColor: labelColor, done: done },
  });

  return res.status(200).json({
    data: todo,
    meta: { message: "updated todo", success: true },
  });
});

app.delete("/todos/:id", isLogin, validate(todoIdSchema, "params"), async (req, res) => {
  const { id } = req.validated.params;

  const todo = await prisma.todos.delete({
    where: { id: id, userId: req.user.id },
  });

  return res.status(200).json({
    data: todo,
    meta: { message: "deleted todo", success: true },
  });
});

app.get("/todos/summary", isLogin, validate(summaryTodoSchema, "query"), async (req, res) => {
  const { month } = req.validated.query;

  const summary = await prisma.todos.groupBy({
    by: ["date", "done"],
    where: { userId: req.user.id, date: getMonthFilter(month) },
    _count: { _all: true },
    orderBy: { date: "asc" },
  });

  const result = summary.reduce((acc, cur) => {
    const date = cur.date.toISOString().slice(0, 10);

    if (!acc[date]) {
      acc[date] = { date: date, total: 0, done: 0 };
    }

    acc[date].total += cur._count._all;

    if (cur.done) {
      acc[date].done += cur._count._all;
    }

    return acc;
  }, {});

  return res.status(200).json({
    data: Object.values(result),
    meta: { message: "retrieve todo summary", success: true },
  });
});

app.use(errorHandler);

app.listen(4000, () => {
  console.log("todo on");
});
