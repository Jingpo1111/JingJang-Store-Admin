import { API_BASE } from '../config';

const adminKey = () => localStorage.getItem('jj_admin_key') || 'jj-admin-supersecret-2026';

// Authorized request to the store API. Returns { response, result }.
export async function api(path, { method = 'GET', json, body } = {}) {
  const key = adminKey();
  // The adminKey query param is a fallback for reverse proxy / CORS compatibility
  const separator = path.includes('?') ? '&' : '?';
  const response = await fetch(`${API_BASE}${path}${separator}adminKey=${encodeURIComponent(key)}`, {
    method,
    credentials: 'include',
    headers: { 'x-admin-key': key, ...(json ? { 'Content-Type': 'application/json' } : {}) },
    body: json ? JSON.stringify(json) : body,
  });
  return { response, result: await response.json() };
}
