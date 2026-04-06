const AppError = require('../utils/AppError');

/**
 * Role-Based Access Control middleware factory.
 * Returns middleware that checks if the authenticated user has one of the allowed roles.
 *
 * @param {...string} allowedRoles - Roles permitted to access the route
 * @returns {Function} Express middleware
 */
const authorize = (...allowedRoles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Required role(s): ${allowedRoles.join(', ')}. Your role: ${req.user.role}.`,
          403,
        ),
      );
    }

    next();
  };
};

module.exports = authorize;
