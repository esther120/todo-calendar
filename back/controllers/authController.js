import { prisma } from "../db.js";
import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import { errorResponse, successResponse } from "../utils/response.js";

export const signup = async (req, res) => {
  const { email, password, nickname } = req.validated.body;

  const existingUser = await prisma.users.findUnique({ where: { email: email } });
  if (existingUser) {
    return errorResponse(res, "the email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await prisma.users.create({
    data: { email: email, password: hashedPassword, nickname: nickname },
    select: { id: true, email: true, nickname: true },
  });

  return successResponse(res, user, "signup success", 201);
};

export const login = async (req, res) => {
  const { email, password } = req.validated.body;

  const user = await prisma.users.findUnique({ where: { email: email } });
  if (!user) {
    return errorResponse(res, "invalid email or password", 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return errorResponse(res, "invalid email or password", 401);
  }

  const token = randomBytes(32).toString("hex");
  const maxAge = 1000 * 60 * 60 * 24;
  const expiresAt = new Date(Date.now() + maxAge);

  await prisma.users.update({
    where: { id: user.id },
    data: { token, expiresAt },
  });

  res.cookie("token", token, { httpOnly: true, secure: false, sameSite: "lax", maxAge: maxAge });

  return successResponse(res, { id: user.id, email: user.email, nickname: user.nickname }, "login success");
};

export const logout = async (req, res) => {
  await prisma.users.update({
    where: { id: req.user.id, token: req.cookies.token },
    data: { token: null, expiresAt: null },
  });

  res.clearCookie("token");

  return successResponse(res, null, "logout success");
};

export const getMe = (req, res) => {
  const { id, email, nickname } = req.user;

  return successResponse(res, { id: id, email: email, nickname: nickname }, "retrieve login user");
};
