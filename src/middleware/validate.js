const { ZodError } = require('zod');

/**
 * Zod validation middleware factory.
 * Takes a Zod schema and validates req.body, req.params, and req.query against it.
 *
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against
 * @returns {Function} Express middleware
 */
const validate = (schema) => {
  return (req, _res, next) => {
    try {
      const parsed = schema.parse({
        body: req.body,
        params: req.params,
        query: req.query,
      });

      // Replace request properties with parsed (coerced/defaulted) values
      req.body = parsed.body ?? req.body;
      req.params = parsed.params ?? req.params;
      req.query = parsed.query ?? req.query;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        return next({
          statusCode: 400,
          message: 'Validation failed',
          errors: formattedErrors,
          isOperational: true,
        });
      }
      next(error);
    }
  };
};

module.exports = validate;
