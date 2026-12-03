/**
 * Wraps an async Express route/controller handler and forwards rejections to next().
 * @param {Function} fn Async Express handler
 * @returns {Function} Wrapped Express middleware
 */
function catchAsync(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = catchAsync;
