function errorHandler(error, _req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let status = Number(error.status || error.statusCode) || 500;
  let message = status >= 500 ? "Internal server error." : error.message;
  let errors;

  if (error.code === 11000) {
    status = 409;
    const field = Object.keys(error.keyPattern || error.keyValue || {})[0];
    message = field === "email"
      ? "Email is already registered."
      : field
        ? `${field} already exists.`
        : "A record with that unique value already exists.";
  } else if (error.name === "ValidationError") {
    status = 400;
    message = "Validation failed.";
    errors = Object.values(error.errors || {}).map((validationError) => validationError.message);
  } else if (error.name === "CastError") {
    status = 400;
    message = `Invalid ${error.path || "field"} value.`;
  } else if (error.type === "entity.parse.failed") {
    status = 400;
    message = "Request body must contain valid JSON.";
  }

  if (status < 400 || status > 599) {
    status = 500;
    message = "Internal server error.";
  }

  return res.status(status).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
}

export default errorHandler;
