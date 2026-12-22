export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  console.error(err);

  if (err.code === "P2025") {
    return res.status(404).json({
      data: null,
      meta: {
        message: "couldn't find the data",
        success: false,
      },
    });
  }

  if (err.code === "P2002") {
    return res.status(409).json({
      data: null,
      meta: {
        message: "the data already exists",
        success: false,
      },
    });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      data: null,
      meta: {
        message: "invalid JSON format",
        success: false,
      },
    });
  }

  return res.status(500).json({
    data: null,
    meta: {
      message: "server error",
      success: false,
    },
  });
};
