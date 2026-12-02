/**
 * Custom application error carrying HTTP status code and optional validation details.
 */
class AppError extends Error {
  /**
   * @param {string} message Human-readable error description
   * @param {number} [statusCode=500] HTTP status code
   * @param {Array<object>} [details] Optional validation/field error details
   */
  constructor(message, statusCode = 500, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
