import { prisma } from "../db.js";

export const isLogin = async (req, res, next) => {
  const { token } = req.cookies;

  if (!token || typeof token !== "string") {
    return res.status(401).json({
      data: null,
      meta: { message: "login required", success: false },
    });
  }

  const user = await prisma.users.findUnique({
    where: { token: token },
    select: { id: true, email: true, nickname: true, expiresAt: true },
  });

  if (!user || !user.expiresAt || user.expiresAt <= new Date()) {
    return res.status(401).json({
      data: null,
      meta: { message: "invalid or expired token", success: false },
    });
  }

  req.user = user;
  next();
};
