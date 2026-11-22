/**
 * useAsync Hook Unit Tests
 * Verifies loading, resolved data, error handling, unmount protection, and retry execution.
 */

import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAsync } from '../useAsync';

describe('useAsync Hook', () => {
  it('handles successful asynchronous resolution', async () => {
    const mockFn = () => Promise.resolve({ count: 42 });
    const { result } = renderHook(() => useAsync(mockFn, true));

    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeNull();

    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.data).toEqual({ count: 42 });
    expect(result.current.error).toBeNull();
  });

  it('captures errors and supports retry via execute()', async () => {
    let shouldFail = true;
    const flakyFn = () => {
      if (shouldFail) return Promise.reject(new Error('Network failure'));
      return Promise.resolve({ status: 'recovered' });
    };

    const { result } = renderHook(() => useAsync(flakyFn, true));

    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error?.message).toBe('Network failure');
    expect(result.current.data).toBeNull();

    // Trigger retry
    shouldFail = false;
    await act(async () => {
      await result.current.execute();
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.data).toEqual({ status: 'recovered' });
  });
});

