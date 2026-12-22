export const validate = (schema, target = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[target]);

    if (error) {
      return res.status(400).json({
        data: null,
        meta: {
          message: error.message,
          success: false,
        },
      });
    }
    req.validated = req.validated ?? {};
    req.validated[target] = value;

    next();
  };
};
