import { useState, useEffect, useCallback } from 'react';

/**
 * Calls `fetcher` now and then every `intervalMs` after the previous call
 * settles, so slow requests never overlap. `fetcher` must be stable
 * (useCallback or module level); a new one discards the old data.
 */
export function usePolling(fetcher, intervalMs) {
  const [state, setState] = useState({ fetcher, data: null, error: null, updatedAt: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer;

    async function poll() {
      try {
        const data = await fetcher();
        if (cancelled) return;
        setState({ fetcher, data, error: null, updatedAt: new Date() });
      } catch (err) {
        if (cancelled) return;
        const error = err.response?.data?.message || err.message || 'Request failed';
        // Keep the last real data for this fetcher; the error marks it stale.
        setState((prev) =>
          prev.fetcher === fetcher
            ? { ...prev, error }
            : { fetcher, data: null, error, updatedAt: null }
        );
      }
      timer = setTimeout(poll, intervalMs);
    }

    poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [fetcher, intervalMs, tick]);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  const current = state.fetcher === fetcher;
  return {
    data: current ? state.data : null,
    error: current ? state.error : null,
    updatedAt: current ? state.updatedAt : null,
    loading: !current || (state.data === null && state.error === null),
    refresh,
  };
}
