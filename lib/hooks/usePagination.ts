import { useEffect, useState } from 'react';

/**
 * A function that fetches paginated data.
 *
 * @template T - The type of each item in the returned data array.
 * @param {number} page - The page number to fetch.
 * @returns {Promise<{ data: T[]; totalPages: number }>} - A promise that resolves with the data and total pages.
 */
export type Fetcher<T> = (
  page: number
) => Promise<{ data: T[]; totalPages: number }>;

/**
 * Custom React hook for handling client-side pagination with async data fetching.
 *
 * @template T - The type of each item in the paginated data.
 *
 * @param {Object} params - Hook parameters.
 * @param {Fetcher<T>} params.fetcher - A function that retrieves data for a given page.
 * @param {number} [params.initialPage=1] - The initial page to start from.
 *
 * @returns {{
 *   data: T[];
 *   currentPage: number;
 *   totalPages: number;
 *   loading: boolean;
 *   error: unknown;
 *   nextPage: () => void;
 *   prevPage: () => void;
 * }} - An object containing pagination state and helper functions.
 *
 * @example
 * const { data, currentPage, totalPages, nextPage, prevPage } = usePagination({
 *   fetcher: async (page) => {
 *     const res = await fetch(`/api/users?page=${page}`);
 *     const json = await res.json();
 *     return { data: json.users, totalPages: json.totalPages };
 *   },
 *   initialPage: 1,
 * });
 */
export function usePagination<T>({
  fetcher,
  initialPage = 1,
}: {
  fetcher: Fetcher<T>;
  initialPage?: number;
}) {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetcher(currentPage)
      .then((result) => {
        if (!cancelled) {
          setData(result.data);
          setTotalPages(result.totalPages);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, fetcher]);

  const nextPage = () => {
    if (currentPage < totalPages) setCurrentPage((p) => p + 1);
  };

  const prevPage = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  return {
    data,
    currentPage,
    totalPages,
    loading,
    error,
    nextPage,
    prevPage,
  };
}
