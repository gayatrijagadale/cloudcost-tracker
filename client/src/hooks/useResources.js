import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/resources';

export default function useResources() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ grandTotal: 0, byService: [] });
  const [filters, setFilters] = useState({ q: '', service: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const [list, sum] = await Promise.all([api.getResources(params), api.getSummary()]);
      setItems(list);
      setSummary(sum);
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  return { items, summary, filters, setFilters, loading, error, reload: load };
}
