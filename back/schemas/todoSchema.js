import joi from "joi";

const dateSchema = joi
  .string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .custom((value, helpers) => {
    const date = new Date(value);
    if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
      return helpers.message({ custom: "the date doesn't exist" });
    }
    return value;
  });

export const createTodoSchema = joi
  .object({
    title: joi.string().trim().min(1).max(100).required(),
    date: dateSchema.required(),
    labelColor: joi
      .string()
      .pattern(/^#[0-9a-fA-F]{6}$/)
      .optional(),
  })
  .required();

export const updateTodoSchema = joi
  .object({
    title: joi.string().trim().min(1).max(100).optional(),
    date: dateSchema.optional(),
    labelColor: joi
      .string()
      .pattern(/^#[0-9a-fA-F]{6}$/)
      .optional(),
    done: joi.boolean().strict().optional(),
  })
  .min(1)
  .required();

export const todoIdSchema = joi.object({
  id: joi.number().integer().positive().required(),
});

export const getTodoSchema = joi
  .object({
    date: dateSchema.optional(),
    month: joi
      .string()
      .pattern(/^\d{4}-(0[1-9]|1[0-2])$/)
      .optional(),
  })
  .oxor("date", "month");

export const summaryTodoSchema = joi.object({
  month: joi
    .string()
    .pattern(/^\d{4}-(0[1-9]|1[0-2])$/)
    .required(),
});
