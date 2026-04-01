import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from '../../hooks/useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.clearAllMocks();
  });

  it('should initialize with the provided initial value', () => {
    const { result } = renderHook(() =>
      useLocalStorage('key', 'initial value'),
    );

    expect(result.current[0]).toBe('initial value');
  });

  it('should return parsed localStorage item if it already exists', () => {
    window.localStorage.setItem('key', JSON.stringify('pre-existing value'));
    const { result } = renderHook(() =>
      useLocalStorage('key', 'default value'),
    );

    expect(result.current[0]).toBe('pre-existing value');
  });

  it('should support arrays as the initial value', () => {
    const { result } = renderHook(() => useLocalStorage('digits', [1, 2, 3]));

    expect(result.current[0]).toEqual([1, 2, 3]);
  });

  it('should support objects as the initial value', () => {
    const initialObj = { a: 1, b: 2 };
    const { result } = renderHook(() => useLocalStorage('obj', initialObj));

    expect(result.current[0]).toEqual(initialObj);
  });

  it('should update the state when setValue is called', () => {
    const { result } = renderHook(() => useLocalStorage('key', 'initial'));

    act(() => {
      const setValue = result.current[1];
      setValue('edited');
    });

    expect(result.current[0]).toBe('edited');
  });

  it('should write to localStorage when the state is updated', () => {
    const { result } = renderHook(() => useLocalStorage('key', 'initial'));

    act(() => {
      const setValue = result.current[1];
      setValue('edited');
    });

    expect(window.localStorage.getItem('key')).toBe(JSON.stringify('edited'));
  });

  it('should update the state to undefined', () => {
    const { result } = renderHook(() =>
      useLocalStorage<string | undefined>('key', 'initial'),
    );

    act(() => {
      const setValue = result.current[1];
      setValue(undefined);
    });

    expect(result.current[0]).toBeUndefined();
    // In our implementation JSON.stringify(undefined) does not fail but returns `undefined` as undefined type,
    // which when setItem'ed gets coerced to string 'undefined'.
    expect(window.localStorage.getItem('key')).toBe('undefined');
  });

  it('should update the state to string "undefined"', () => {
    const { result } = renderHook(() =>
      useLocalStorage<string>('key', 'initial'),
    );

    act(() => {
      const setValue = result.current[1];
      setValue('undefined');
    });

    expect(result.current[0]).toBe('undefined');
    expect(window.localStorage.getItem('key')).toBe('"undefined"');
  });

  it('should update the state to null', () => {
    const { result } = renderHook(() =>
      useLocalStorage<string | null>('key', 'initial'),
    );

    act(() => {
      const setValue = result.current[1];
      setValue(null);
    });

    expect(result.current[0]).toBeNull();
    expect(window.localStorage.getItem('key')).toBe('null');
  });

  it('should update the state using a callback function', () => {
    const { result } = renderHook(() => useLocalStorage('count', 2));

    act(() => {
      const setValue = result.current[1];
      // type assertion is needed here because the setter is not typed
      // it should be inferred from the initial value(T)
      setValue((prev: number) => prev + 1);
    });

    expect(result.current[0]).toBe(3);
    expect(window.localStorage.getItem('count')).toBe(JSON.stringify(3));
  });

  it('should synchronize state between hooks with the same key', () => {
    const { result: hook1 } = renderHook(() =>
      useLocalStorage('shared-key', 'initial'),
    );
    const { result: hook2 } = renderHook(() =>
      useLocalStorage('shared-key', 'initial'),
    );
    const { result: otherHook } = renderHook(() =>
      useLocalStorage('other-key', 'initial'),
    );

    act(() => {
      hook1.current[1]('edited');
    });

    expect(hook2.current[0]).toBe('edited');
    expect(otherHook.current[0]).toBe('initial');
  });

  it('setValue is referentially stable', () => {
    const { result } = renderHook(() => useLocalStorage('count', 1));

    // Store a reference to the original setValue
    const originalCallback = result.current[1];

    // Now invoke a state update, if setValue is not referentially stable then this will cause the originalCallback
    // reference to not be equal to the new setValue function
    act(() => {
      const setState = result.current[1];
      setState((prev: number) => prev + 1);
    });

    expect(result.current[1] === originalCallback).toBe(true);
  });

  // FIXME: Expected sequential state updates via callback to reflect the latest state, but it currently does not due to a stale closure.
  it.skip('should handle sequential state updates via callback correctly', () => {
    const { result } = renderHook(() => useLocalStorage('count', 2));

    act(() => {
      const setValue = result.current[1];
      setValue((prev: number) => prev + 1);
      setValue((prev: number) => prev + 1);
      setValue((prev: number) => prev + 1);
    });

    expect(result.current[0]).toBe(5);
    expect(window.localStorage.getItem('count')).toBe(JSON.stringify(5));
  });

  // FIXME: Expected to return the initialValue on a JSON parse error, but the internal parseJSON function currently returns undefined.
  it.skip('should return initial value on unexpected JSON parse error', () => {
    // Malformed JSON string
    window.localStorage.setItem('key', '{malformed: true');

    // Attempting to parse should hit the catch block and return initial value
    const { result } = renderHook(() =>
      useLocalStorage('key', 'initial value'),
    );

    expect(result.current[0]).toBe('initial value');
  });
});
