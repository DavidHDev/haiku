import { act, renderHook } from '@testing-library/react';
import { usePagination } from '../../hooks/usePagination';

describe('usePagination', () => {
  it('should initialize with the first page by default', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5 }));

    expect(result.current.currentPage).toBe(1);
    expect(result.current.totalPages).toBe(5);
  });

  it('should initialize with the provided initial page', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5, initialPage: 3 }));

    expect(result.current.currentPage).toBe(3);
  });

  it('should clamp initial page when exceeding total pages', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5, initialPage: 10 }));

    expect(result.current.currentPage).toBe(5);
  });

  it('should clamp initial page when below 1', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5, initialPage: 0 }));

    expect(result.current.currentPage).toBe(1);
  });

  it('should go to the next page', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5, initialPage: 3 }));

    act(() => {
      result.current.nextPage();
    });

    expect(result.current.currentPage).toBe(4);
  });

  it('should not go past the last page', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5, initialPage: 5 }));

    act(() => {
      result.current.nextPage();
    });

    expect(result.current.currentPage).toBe(5);
  });

  it('should go to the previous page', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5, initialPage: 3 }));

    act(() => {
      result.current.previousPage();
    });

    expect(result.current.currentPage).toBe(2);
  });

  it('should not go before the first page', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5, initialPage: 1 }));

    act(() => {
      result.current.previousPage();
    });

    expect(result.current.currentPage).toBe(1);
  });

  it('should jump to a specific page', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5 }));

    act(() => {
      result.current.setPage(4);
    });

    expect(result.current.currentPage).toBe(4);
  });

  it('should clamp setPage when value exceeds total pages', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5 }));

    act(() => {
      result.current.setPage(10);
    });

    expect(result.current.currentPage).toBe(5);
  });

  it('should clamp setPage when value is below 1', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5 }));

    act(() => {
      result.current.setPage(0);
    });

    expect(result.current.currentPage).toBe(1);
  });

  it('should go to the first page', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5, initialPage: 3 }));

    act(() => {
      result.current.firstPage();
    });

    expect(result.current.currentPage).toBe(1);
  });

  it('should go to the last page', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5, initialPage: 1 }));

    act(() => {
      result.current.lastPage();
    });

    expect(result.current.currentPage).toBe(5);
  });

  it('should report hasNext correctly', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5, initialPage: 1 }));

    expect(result.current.hasNext).toBe(true);

    act(() => {
      result.current.setPage(5);
    });

    expect(result.current.hasNext).toBe(false);
  });

  it('should report hasPrevious correctly', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 5, initialPage: 5 }));

    expect(result.current.hasPrevious).toBe(true);

    act(() => {
      result.current.setPage(1);
    });

    expect(result.current.hasPrevious).toBe(false);
  });

  it('should handle single page', () => {
    const { result } = renderHook(() => usePagination({ totalPages: 1 }));

    expect(result.current.currentPage).toBe(1);
    expect(result.current.hasNext).toBe(false);
    expect(result.current.hasPrevious).toBe(false);

    act(() => {
      result.current.nextPage();
    });

    expect(result.current.currentPage).toBe(1);

    act(() => {
      result.current.previousPage();
    });

    expect(result.current.currentPage).toBe(1);
  });
});
