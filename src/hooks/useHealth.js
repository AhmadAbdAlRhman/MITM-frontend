import { useState, useEffect, useCallback } from 'react';
import { fetchHealth } from '../api/health';

export function useHealth(intervalMs = 30000) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastChecked, setLastChecked] = useState(null);

  const check = useCallback(async () => {
    try {
      setError(null);
      const result = await fetchHealth();
      setStatus(result.data);
      setLastChecked(new Date());
    } catch (err) {
      setError(err.message || 'Connection failed');
      // The backend answers 500 with a health body when only the database is down.
      const body = err.response?.data;
      setStatus(typeof body?.database === 'string' ? body : null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    check();
    const id = setInterval(check, intervalMs);
    return () => clearInterval(id);
  }, [check, intervalMs]);

  return { status, loading, error, lastChecked, refresh: check };
}
