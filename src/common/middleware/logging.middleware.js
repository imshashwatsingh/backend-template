/**
 * Logging Middleware
 * Logs incoming requests and outgoing responses for debugging and monitoring.
 */
const loggingMiddleware = (req, res, next) => {
  // Browsers request /favicon.ico automatically; skip it to avoid log noise.
  if (req.originalUrl === "/favicon.ico") {
    return next();
  }

  const start = Date.now();

  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);

  res.on("finish", () => {
    const duration = Date.now() - start;

    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`
    );
  });

  next();
};

export default loggingMiddleware;
