import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use((c) => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
api.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && !e.config.url.startsWith('/auth/')) { localStorage.clear(); location.href = '/login'; }
  e.message = e.response?.data?.error || e.message; return Promise.reject(e);
});
export default api;
