const API = {
  base: '/api',
  token: localStorage.getItem('socialsphere_token') || '',
  user: JSON.parse(localStorage.getItem('socialsphere_user') || 'null'),
  setSession(data) {
    if (data?.token) {
      this.token = data.token;
      localStorage.setItem('socialsphere_token', data.token);
    }
    if (data?.user) {
      this.user = data.user;
      localStorage.setItem('socialsphere_user', JSON.stringify(data.user));
    }
  },
  clearSession() {
    this.token = '';
    this.user = null;
    localStorage.removeItem('socialsphere_token');
    localStorage.removeItem('socialsphere_user');
  },
  async request(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (!(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
    if (this.token) headers.Authorization = `Bearer ${this.token}`;
    const res = await fetch(`${this.base}${path}`, {
      credentials: 'include',
      ...options,
      headers,
      body: options.body && !(options.body instanceof FormData) ? JSON.stringify(options.body) : options.body
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  }
};
const qs = (key) => new URLSearchParams(location.search).get(key);
const timeAgo = (date) => new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(Math.round((new Date(date) - Date.now()) / 3600000), 'hour');
const toast = (message) => {
  let holder = document.querySelector('.toast');
  if (!holder) {
    holder = document.createElement('div');
    holder.className = 'toast';
    document.body.appendChild(holder);
  }
  const item = document.createElement('div');
  item.textContent = message;
  holder.appendChild(item);
  setTimeout(() => item.remove(), 3200);
};
