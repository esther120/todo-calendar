import { prisma } from "../db.js";
import { errorResponse } from "../utils/response.js";

export const isLogin = async (req, res, next) => {
  const { token } = req.cookies;

  if (!token || typeof token !== "string") {
    return errorResponse(res, "login required", 401);
  }

  const user = await prisma.users.findUnique({
    where: { token: token },
    select: { id: true, email: true, nickname: true, expiresAt: true },
  });

  if (!user || !user.expiresAt || user.expiresAt <= new Date()) {
    return errorResponse(res, "invalid or expired token", 401);
  }

  req.user = user;
  next();
};
