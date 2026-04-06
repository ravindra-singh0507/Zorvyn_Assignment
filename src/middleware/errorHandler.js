const ApiResponse = require('../utils/apiResponse');

/**
 * Global error handler middleware.
 * Catches all errors thrown in the request pipeline and returns a consistent response.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || null;

  // Prisma known errors
  if (err.code === 'P2002') {
    statusCode = 409;
    const field = err.meta?.target?.join(', ') || 'field';
    message = `Duplicate value for ${field}. This value already exists.`;
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found.';
  }

  // JWT errors (fallback if not caught in auth middleware)
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token has expired.';
  }

  // Log server errors in development
  if (statusCode === 500 && process.env.NODE_ENV === 'development') {
    console.error('─── SERVER ERROR ───');
    console.error(err);
    console.error('────────────────────');
  }

  // Don't leak internal error details in production
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal Server Error';
    errors = null;
  }

  return ApiResponse.error(res, { statusCode, message, errors });
};

module.exports = errorHandler;
