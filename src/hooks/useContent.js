import { useCallback, useEffect, useState } from 'react';
import { loadAllContent } from '../services/dataService';

const empty = {
  digest: { generated_at: null, highlights: [], categories: { ai: [], dev: [] } },
  podcasts: { generated_at: null, items: [] },
  life: { generated_at: null, items: [] },
  metadata: { generated_at: null, last_successful_update: null, last_attempted_update: null, feed_stats: {}, failed_feed_urls: [], status: 'loading' },
  status: { usedFallback: true, details: {} },
};

export function useContent() {
  const [data, setData] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const next = await loadAllContent();
      setData(next);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load content');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { ...data, loading, error, refresh };
}
