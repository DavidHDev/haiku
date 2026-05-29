import { useCallback, useMemo, useState } from 'react';

export interface UsePaginationOptions {
  totalPages: number;
  initialPage?: number;
}

export interface UsePaginationReturn {
  currentPage: number;
  totalPages: number;
  nextPage: () => void;
  previousPage: () => void;
  setPage: (page: number) => void;
  hasNext: boolean;
  hasPrevious: boolean;
  firstPage: () => void;
  lastPage: () => void;
}

export function usePagination({
  totalPages,
  initialPage = 1,
}: UsePaginationOptions): UsePaginationReturn {
  const [currentPage, setCurrentPage] = useState(() =>
    Math.max(1, Math.min(initialPage, totalPages)),
  );

  const clampedPage = Math.max(1, Math.min(currentPage, totalPages));

  const setPage = useCallback(
    (page: number) => {
      setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    },
    [totalPages],
  );

  const nextPage = useCallback(() => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  const previousPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const firstPage = useCallback(() => {
    setCurrentPage(1);
  }, []);

  const lastPage = useCallback(() => {
    setCurrentPage(totalPages);
  }, [totalPages]);

  const hasNext = useMemo(() => clampedPage < totalPages, [clampedPage, totalPages]);
  const hasPrevious = useMemo(() => clampedPage > 1, [clampedPage]);

  return {
    currentPage: clampedPage,
    totalPages,
    nextPage,
    previousPage,
    setPage,
    hasNext,
    hasPrevious,
    firstPage,
    lastPage,
  };
}
