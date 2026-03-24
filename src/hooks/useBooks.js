// hooks/useBooks.js
import { useEffect, useCallback, useRef } from 'react';
import { useBooksStore } from '../store';
import { Books } from '../lib/api';

export function useBooks() {
  const {
    books, total, page, hasMore, loading, filters,
    setBooks, appendBooks, setTotal, setPage,
    setHasMore, setLoading, setFilter, resetFilters, updateBook,
  } = useBooksStore();

  const abortRef = useRef(null);

  const fetchBooks = useCallback(async (reset = false) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    try {
      const currentPage = reset ? 1 : page;
      const data = await Books.getAll({
        ...filters,
        page: currentPage,
      });

      if (reset || currentPage === 1) {
        setBooks(data.books);
      } else {
        appendBooks(data.books);
      }
      setTotal(data.total || data.books.length);
      setHasMore(data.hasMore);
      if (reset) setPage(1);
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Failed to fetch books:', err);
      }
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  // Refetch when filters change
  useEffect(() => {
    fetchBooks(true);
  }, [filters.subject, filters.class, filters.search, filters.sort]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      setPage(page + 1);
      fetchBooks(false);
    }
  }, [loading, hasMore, page]);

  const applyFilter = useCallback((key, value) => {
    setFilter(key, value);
  }, []);

  return {
    books, total, loading, hasMore,
    filters, loadMore, applyFilter, resetFilters,
    updateBook, refetch: () => fetchBooks(true),
  };
}
