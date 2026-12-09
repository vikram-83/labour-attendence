/* api.js: fetch wrapper (adds JWT), session helpers and small UI utilities shared by every page */
const API_BASE = window.API_BASE || 'http://localhost:5000/api';
const TOKEN_KEY = 'asn_token';
const USER_KEY = 'asn_user';

const Auth = {
  get token() { return localStorage.getItem(TOKEN_KEY); },
  get user() { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } },
  save(token, user) { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(user)); },
  clear() { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); },
  isLoggedIn() { return !!localStorage.getItem(TOKEN_KEY); },
};

async function request(path, { method = 'GET', body, formData } = {}) {
  const headers = {};
  if (Auth.token) headers.Authorization = `Bearer ${Auth.token}`;
  const opts = { method, headers };
  if (formData) opts.body = formData; // browser sets multipart boundary
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, opts);
  } catch {
    throw new Error('Cannot reach the server. Is backend-node running on port 5000?');
  }
  let json = {};
  try { json = await res.json(); } catch { /* non-JSON response */ }

  if (res.status === 401 && Auth.token) { // expired / invalid token
    Auth.clear();
    window.location.href = pagePath('login.html');
    throw new Error('Session expired. Please log in again.');
  }
  if (!res.ok || json.success === false) throw new Error(json.message || `Request failed (${res.status})`);
  return json.data;
}

const api = {
  register: (b) => request('/auth/register', { method: 'POST', body: b }),
  login: (b) => request('/auth/login', { method: 'POST', body: b }),
  me: () => request('/auth/me'),
  generateFromText: (fd) => request('/study/generate', { method: 'POST', formData: fd }),
  generateFromPdf: (fd) => request('/study/generate', { method: 'POST', formData: fd }),
  getSession: (id) => request(`/study/${id}`),
  deleteSession: (id) => request(`/study/${id}`, { method: 'DELETE' }),
  submitQuiz: (b) => request('/quiz/submit', { method: 'POST', body: b }),
  getHistory: () => request('/history'),
  getProfile: () => request('/user/profile'),
  updateProfile: (b) => request('/user/profile', { method: 'PUT', body: b }),
  changePassword: (b) => request('/user/password', { method: 'PUT', body: b }),
  deleteAccount: () => request('/user/account', { method: 'DELETE' }),
};

/* ---------- helpers ---------- */
function pagePath(file) { return window.location.pathname.includes('/pages/') ? file : `pages/${file}`; }

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmtDate(d) { return new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); }
function qs(name) { return new URLSearchParams(window.location.search).get(name); }
function scoreClass(p) { return p >= 70 ? '' : p >= 40 ? 'mid' : 'low'; }

function toast(message, type = 'info') {
  let root = document.getElementById('toast-root');
  if (!root) { root = document.createElement('div'); root.id = 'toast-root'; document.body.appendChild(root); }
  const t = document.createElement('div');
  t.className = `toast ${type === 'error' ? 'error' : ''}`;
  t.textContent = message;
  root.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

function showLoading(title, subtitle = '') {
  hideLoading();
  const o = document.createElement('div');
  o.className = 'loading-overlay'; o.id = 'loading-overlay';
  o.innerHTML = `<div><div class="spinner"></div><h2>${esc(title)}</h2><p>${esc(subtitle)}</p></div>`;
  document.body.appendChild(o);
}
function hideLoading() { const o = document.getElementById('loading-overlay'); if (o) o.remove(); }

function requireAuth() {
  if (!Auth.isLoggedIn()) { window.location.href = pagePath('login.html'); return false; }
  return true;
}
function redirectIfLoggedIn() { if (Auth.isLoggedIn()) window.location.href = pagePath('dashboard.html'); }

function logout() { Auth.clear(); window.location.href = pagePath('login.html'); }

function renderNav(active) {
  const host = document.getElementById('nav');
  if (!host) return;
  const links = [['dashboard.html', 'Dashboard'], ['upload.html', 'New notes'], ['history.html', 'History'], ['profile.html', 'Profile']];
  host.innerHTML = `<header class="nav"><div class="container nav-inner">
    <a class="brand" href="${pagePath('dashboard.html')}"><span class="brand-dot"></span>Study Notes</a>
    <nav class="nav-links" aria-label="Main">
      ${links.map(([f, l]) => `<a href="${pagePath(f)}" class="${f === active ? 'active' : ''}">${l}</a>`).join('')}
      <button id="logout-btn" type="button">Log out</button>
    </nav></div></header>`;
  document.getElementById('logout-btn').addEventListener('click', logout);
}

function download(filename, content, mime = 'text/markdown') {
  const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}
