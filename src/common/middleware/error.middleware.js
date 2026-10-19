import ApiError from "../utils/api-error.js";

/**
 * Global error-handling middleware.
 *
 * Recognizes operational ApiError instances and returns their status code and
 * message. Unknown errors are logged and reported as a generic 500 so internal
 * details (stack traces, database errors, secrets) are never leaked to clients.
 *
 * Must be registered last in src/app.js, after all routes.
 */
const errorHandler = (err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

export default errorHandler;
