export const successResponse = (res, data, message, status = 200) => {
  return res.status(status).json({
    data: data,
    meta: { message: message, success: true },
  });
};

export const errorResponse = (res, message, status = 500) => {
  return res.status(status).json({
    data: null,
    meta: { message: message, success: false },
  });
};
