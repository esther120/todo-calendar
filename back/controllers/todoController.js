import { prisma } from "../db.js";
import { getMonthFilter } from "../utils/date.js";

export const getTodos = async (req, res) => {
  const { date, month } = req.validated.query;

  const todos = await prisma.todos.findMany({
    where: { userId: req.user.id, date: date ? new Date(date) : month ? getMonthFilter(month) : undefined },
    orderBy: { date: "asc" },
  });

  return res.status(200).json({
    data: todos,
    meta: { message: "retrieve todos", success: true },
  });
};

export const createTodo = async (req, res) => {
  const { title, date, labelColor } = req.validated.body;

  const todo = await prisma.todos.create({
    data: { title: title, date: new Date(date), labelColor: labelColor, userId: req.user.id },
  });

  return res.status(201).json({
    data: todo,
    meta: { message: "todo created", success: true },
  });
};

export const updateTodo = async (req, res) => {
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
};

export const deleteTodo = async (req, res) => {
  const { id } = req.validated.params;

  const todo = await prisma.todos.delete({
    where: { id: id, userId: req.user.id },
  });

  return res.status(200).json({
    data: todo,
    meta: { message: "deleted todo", success: true },
  });
};

export const getTodoSummary = async (req, res) => {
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
};
