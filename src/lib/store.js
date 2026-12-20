import { useCallback, useState } from 'react';
import { api } from './api';

const PRODUCTS_CACHE = 'jj_admin_raw_products';

function cachedProducts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PRODUCTS_CACHE) || '[]');
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch (e) {
    return null;
  }
}

export function forgetCachedProducts() {
  localStorage.removeItem('jj_cached_products');
  localStorage.removeItem(PRODUCTS_CACHE);
}

// One remote list: data is null until first loaded, error holds the last failure.
function useResource(path, pick, { initial = () => null, onData } = {}) {
  const [data, setData] = useState(initial);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { response, result } = await api(path);
      if (!response.ok) throw new Error(result.message || `HTTP ${response.status}`);
      const next = pick(result);
      setData(next);
      setError('');
      onData?.(next);
      return next;
    } catch (err) {
      console.error(`Error loading ${path}:`, err);
      setError(err.message);
      return null;
    }
    // path, pick and onData never change between renders
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { data, list: data || [], error, load };
}

export function useStoreData() {
  const orders = useResource('/order', (r) => (Array.isArray(r) ? r : r.data || []));
  const products = useResource('/products', (r) => r.data || [], {
    initial: cachedProducts,
    onData: (list) => {
      try {
        localStorage.setItem(PRODUCTS_CACHE, JSON.stringify(list));
      } catch (e) { /* storage full */ }
    },
  });
  const users = useResource('/user', (r) => r.users || []);
  const categories = useResource('/categories', (r) => r.data || []);
  const promotions = useResource('/promotion', (r) => r.promotions || []);

  const loadAll = useCallback(
    () => Promise.allSettled([orders.load(), products.load(), users.load(), categories.load()]),
    [orders.load, products.load, users.load, categories.load]
  );

  return { orders, products, users, categories, promotions, loadAll };
}
