import express from "express";
import cookieParser from "cookie-parser";
import { validate } from "./middlewares/validate.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { isLogin } from "./middlewares/isLogin.js";
import { loginSchema, signupSchema } from "./schemas/userSchema.js";
import { getMe, login, logout, signup } from "./controllers/authController.js";
import todoRoutes from "./routes/todoRoutes.js";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("server on");
});

app.post("/signup", validate(signupSchema), signup);
app.post("/login", validate(loginSchema), login);
app.post("/logout", isLogin, logout);
app.get("/me", isLogin, getMe);

app.use("/todos", todoRoutes);
app.use(errorHandler);

app.listen(4000, () => {
  console.log("todo on");
});
