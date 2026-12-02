const AppError = require('../utils/AppError');

/**
 * Returns an Express middleware that validates req.body against a Zod schema.
 * Eliminates repeated validationResult/flash boilerplate across legacy routes.
 * @param {import('zod').ZodSchema} schema
 */
function validateBody(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message
      }));
      return next(new AppError(details[0]?.message || 'Dados inválidos.', 400, details));
    }

    req.body = parsed.data;
    return next();
  };
}

module.exports = { validateBody };
