import { errorResponse } from "../utils/response.js";

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  console.error(err);

  if (err.code === "P2025") {
    return errorResponse(res, "couldn't find the data", 404);
  }

  if (err.code === "P2002") {
    return errorResponse(res, "the data already exists", 409);
  }

  if (err.type === "entity.parse.failed") {
    return errorResponse(res, "invalid JSON format", 400);
  }

  return errorResponse(res, "server error", 500);
};
