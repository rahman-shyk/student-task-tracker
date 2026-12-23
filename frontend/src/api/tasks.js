// All data goes through the Express backend. The frontend never talks to the database.
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const BASE = `${API_URL}/api/items`;

async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Check your internet connection and try again.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.message || `Request failed with status ${res.status}`);
  return body;
}

export const getTasks = () => request(BASE);
export const getTask = (id) => request(`${BASE}/${id}`);
export const createTask = (task) => request(BASE, { method: 'POST', body: JSON.stringify(task) });
export const updateTask = (id, task) => request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(task) });
export const setTaskStatus = (id, status) =>
  request(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
export const deleteTask = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
