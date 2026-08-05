(function () {
  // const API_BASE = 'http://localhost:3100/api/app';
  const API_BASE = 'https://undevelopmentally-photoelastic-vincenza.ngrok-free.dev';
  const TOKEN_KEY = 'importa_token';
  const USER_KEY = 'importa_user';
  const CACHE_KEY = 'importa_bootstrap';

  function normalizeIdentity(entity) {
    const id = entity && (entity.idMitra || entity.email);
    return id ? String(id).trim().toLowerCase() : '';
  }

  async function request(path, options = {}) {
    const token = localStorage.getItem(TOKEN_KEY);
    const response = await fetch(API_BASE + path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...(options.headers || {})
      }
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.message || 'Request gateway gagal');
    return payload;
  }

  function saveSession(payload) {
    // Drop any bootstrap cached under the previous session first - otherwise a page that reads
    // the cache before the fresh bootstrap() call below resolves would flash the old account's data.
    localStorage.removeItem(CACHE_KEY);
    localStorage.setItem(TOKEN_KEY, payload.token);
    localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
    localStorage.setItem('importa_logged_in', 'true');
    localStorage.setItem('importa_user_email', payload.user.email || '');
    localStorage.setItem('importa_user_name', payload.user.name || payload.user.namaMitra || '');
  }

  function cacheBootstrap(payload) {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ...payload, cachedAt: new Date().toISOString() }));
  }

  async function bootstrap() {
    const payload = await request('/mitra/bootstrap');
    cacheBootstrap(payload);
    return payload;
  }

  async function registerMitra(payload) {
    return request('/mitra/register', { method: 'POST', body: JSON.stringify(payload) });
  }

  async function lookupMitra(idMitra) {
    return request('/mitra/lookup?idMitra=' + encodeURIComponent(idMitra));
  }

  async function areas() {
    return request('/areas');
  }

  async function login(email, password) {
    const payload = await request('/mitra/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    saveSession(payload);
    // Don't swallow this - a login without fresh bootstrap data would leave the app "logged in"
    // but stuck rendering nothing (or, before the fix above, the previous account's stale cache).
    await bootstrap();
    return payload;
  }

  async function createOrder(payload) {
    return request('/mitra/orders', { method: 'POST', body: JSON.stringify(payload) });
  }

  async function markNotificationRead(id) {
    return request('/mitra/notifications/' + encodeURIComponent(id) + '/read', { method: 'PUT' });
  }

  async function rateOrder(id, rating) {
    return request('/mitra/orders/' + encodeURIComponent(id) + '/rating', { method: 'PUT', body: JSON.stringify({ rating }) });
  }

  window.importaApi = {
    request,
    registerMitra,
    lookupMitra,
    areas,
    login,
    bootstrap,
    createOrder,
    markNotificationRead,
    rateOrder,
    getCachedBootstrap() {
      try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        if (!cached) return null;
        // Safety net: if the cached bootstrap somehow belongs to a different account than the one
        // currently logged in (stale data left over from before a fix, a race, etc.), discard it
        // instead of ever rendering the wrong user's data.
        const currentUser = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
        const cachedIdentity = normalizeIdentity(cached.user || cached.partner);
        const currentIdentity = normalizeIdentity(currentUser);
        if (currentIdentity && cachedIdentity && cachedIdentity !== currentIdentity) {
          localStorage.removeItem(CACHE_KEY);
          return null;
        }
        return cached;
      } catch { return null; }
    },
    async logout() {
      try { await request('/mitra/logout', { method: 'POST' }); } catch {}
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem('importa_logged_in');
    }
  };

  if (localStorage.getItem(TOKEN_KEY)) bootstrap().catch(() => {});
})();
