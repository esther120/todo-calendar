import joi from "joi";

export const signupSchema = joi
  .object({
    email: joi.string().trim().email().max(100).required(),
    password: joi.string().min(8).max(72, "utf8").required(),
    nickname: joi.string().trim().min(1).max(30).required(),
  })
  .required();

export const loginSchema = joi
  .object({
    email: joi.string().trim().email().max(100).required(),
    password: joi.string().min(8).max(72, "utf8").required(),
  })
  .required();
