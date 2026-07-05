import { useState } from 'react';

/**
 * Pagination hook
 */
const usePagination = (initialPage = 1, initialLimit = 10) => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const goToPage = (p) => setPage(p);
  const nextPage = () => setPage((prev) => prev + 1);
  const prevPage = () => setPage((prev) => Math.max(prev - 1, 1));
  const reset = () => setPage(1);

  return { page, limit, setLimit, goToPage, nextPage, prevPage, reset };
};

export default usePagination;
