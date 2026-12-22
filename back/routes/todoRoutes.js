import express from "express";
import { isLogin } from "../middlewares/isLogin.js";
import { validate } from "../middlewares/validate.js";
import { createTodoSchema, getTodoSchema, summaryTodoSchema, todoIdSchema, updateTodoSchema } from "../schemas/todoSchema.js";
import { getTodos, createTodo, updateTodo, deleteTodo, getTodoSummary } from "../controllers/todoController.js";

const todoRoutes = express.Router();

todoRoutes.use(isLogin);

todoRoutes.get("/", validate(getTodoSchema, "query"), getTodos);

todoRoutes.post("/", validate(createTodoSchema), createTodo);

todoRoutes.patch("/:id", validate(todoIdSchema, "params"), validate(updateTodoSchema), updateTodo);

todoRoutes.delete("/:id", validate(todoIdSchema, "params"), deleteTodo);

todoRoutes.get("/summary", validate(summaryTodoSchema, "query"), getTodoSummary);

export default todoRoutes;
