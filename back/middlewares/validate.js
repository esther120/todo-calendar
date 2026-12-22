import { errorResponse } from "../utils/response.js";

export const validate = (schema, target = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[target]);

    if (error) {
      return errorResponse(res, error.message, 400);
    }
    req.validated = req.validated ?? {};
    req.validated[target] = value;

    next();
  };
};
