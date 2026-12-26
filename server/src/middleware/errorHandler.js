export const notFound = (req, res) => {
  res.status(404).json({ error: "Route not found" });
};

const describeError = (error) => {
  if (error.name === "CastError") {
    return [400, "Invalid identifier."];
  }
  if (error.name === "ValidationError") {
    return [400, "Validation failed."];
  }
  if (error.code === 11000) {
    return [409, "That record already exists."];
  }
  if (error.type === "entity.parse.failed") {
    return [400, "Invalid JSON body."];
  }
  if (error.type === "entity.too.large") {
    return [413, "Request body is too large."];
  }

  const status = Number(error.status || error.statusCode) || 500;
  // Internal error text can reveal schema and infrastructure details, so never return it.
  return [status, status >= 500 ? "Something went wrong. Please try again." : error.message];
};

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const [status, message] = describeError(error);
  if (status >= 500) {
    console.error(error);
  }

  return res.status(status).json({ error: message });
};
