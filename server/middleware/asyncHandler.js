/**
 * Async handler wrapper to avoid try-catch in every controller
 * @param {Function} fn - Async controller function
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
