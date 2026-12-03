const errorHandler = (error, _req, res, _next) => {
  console.error(error);

  // MongoDB duplicate-key error.
  // This commonly happens when an email already exists.
  if (error.code === 11000) {
    return res.status(409).json({
      message: "A record with this value already exists.",
    });
  }

  if (error.name === "ValidationError") {
    const errors = Object.fromEntries(
      Object.entries(error.errors ?? {}).map(([field, detail]) => [
        field,
        detail.message,
      ]),
    );

    return res.status(400).json({
      message: "Validation failed.",
      errors,
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      message: "Invalid resource identifier.",
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      message: "Request body is too large.",
    });
  }

  return res.status(error.statusCode || 500).json({
    message:
      error.statusCode && error.statusCode < 500
        ? error.message
        : "An unexpected server error occurred.",
  });
};


export default errorHandler;