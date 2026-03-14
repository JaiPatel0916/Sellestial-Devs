export const notFound = (req, res) => {
  res.status(404).json({ error: "Route not found" });
};

export const errorHandler = (error, req, res, next) => {
  const status = error.status || 500;
  const payload = {
    error: error.message || "Server error",
  };

  if (error.details) {
    payload.details = error.details;
  }

  console.error(error);
  res.status(status).json(payload);
};

