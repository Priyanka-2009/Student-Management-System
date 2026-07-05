/**
 * Build a mongoose query filter from request query params
 */
exports.buildQuery = (query, allowedFields) => {
  const filter = {};
  allowedFields.forEach((field) => {
    if (query[field] !== undefined) filter[field] = query[field];
  });
  return filter;
};

/**
 * Pagination helper
 */
exports.paginate = (page = 1, limit = 10) => ({
  skip: (Number(page) - 1) * Number(limit),
  limit: Number(limit),
});
