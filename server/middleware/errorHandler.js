export const errorHandler = (error, req, res, next) => {
  console.error(error);
  const status = error.statusCode || (error.name === "ValidationError" ? 400 : 500);
  res.status(status).json({ message: status === 500 ? "Internal server error" : error.message });
};
