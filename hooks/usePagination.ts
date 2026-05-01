import { useState, useCallback } from 'react';

interface UsePaginationOptions<T> {
  fetchFunction: (limit: number, offset: number) => Promise<T[]>;
  pageSize?: number;
}

interface UsePaginationReturn<T> {
  data: T[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
}

export function usePagination<T>({
  fetchFunction,
  pageSize = 20,
}: UsePaginationOptions<T>): UsePaginationReturn<T> {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setOffset(0);
    setHasMore(true);

    try {
      const results = await fetchFunction(pageSize, 0);
      setData(results);
      setOffset(results.length);
      setHasMore(results.length === pageSize);
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, [fetchFunction, pageSize]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    try {
      const results = await fetchFunction(pageSize, offset);
      setData((prev) => [...prev, ...results]);
      setOffset((prev) => prev + results.length);
      setHasMore(results.length === pageSize);
    } catch (err: any) {
      setError(err.message || 'Failed to load more');
    } finally {
      setIsLoadingMore(false);
    }
  }, [fetchFunction, pageSize, offset, isLoadingMore, hasMore]);

  return { data, isLoading, isLoadingMore, hasMore, error, loadMore, refresh };
}
