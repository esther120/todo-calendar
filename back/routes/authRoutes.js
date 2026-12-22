import express from "express";
import { validate } from "../middlewares/validate.js";
import { loginSchema, signupSchema } from "../schemas/userSchema.js";
import { getMe, login, logout, signup } from "../controllers/authController.js";
import { isLogin } from "../middlewares/isLogin.js";

const authRoutes = express.Router();

authRoutes.post("/signup", validate(signupSchema), signup);

authRoutes.post("/login", validate(loginSchema), login);

authRoutes.post("/logout", isLogin, logout);

authRoutes.get("/me", isLogin, getMe);

export default authRoutes;
