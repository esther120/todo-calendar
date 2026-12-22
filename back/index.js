import express from "express";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/errorHandler.js";
import todoRoutes from "./routes/todoRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { errorResponse } from "./utils/response.js";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("server on");
});

app.use("/", authRoutes);
app.use("/todos", todoRoutes);

app.use((req, res) => {
  return errorResponse(res, "API not found", 404);
});

app.use(errorHandler);

app.listen(4000, () => {
  console.log("todo on");
});
