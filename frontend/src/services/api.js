const API_BASE = import.meta.env.VITE_API_URL || "/api/v1";

// ─── Token storage ──────────────────────────────────────────────────────────
export const storage = {
  getAccess: () => localStorage.getItem("access_token"),
  getRefresh: () => localStorage.getItem("refresh_token"),
  setTokens: (access, refresh) => {
    localStorage.setItem("access_token", access);
    if (refresh) localStorage.setItem("refresh_token", refresh);
  },
  clear: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
  },
  getUser: () => {
    try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
  },
  setUser: (u) => localStorage.setItem("user", JSON.stringify(u))
};

// ─── HTTP client with auto-refresh ──────────────────────────────────────────
let _refreshing = null;

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = storage.getAccess();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // Auto-refresh on 401
  if (res.status === 401 && storage.getRefresh()) {
    if (!_refreshing) {
      _refreshing = fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: storage.getRefresh() })
      }).then(async (r) => {
        if (r.ok) {
          const data = await r.json();
          storage.setTokens(data.accessToken, data.refreshToken);
          return data.accessToken;
        }
        storage.clear();
        return null;
      }).finally(() => { _refreshing = null; });
    }

    const newToken = await _refreshing;
    if (newToken) {
      headers["Authorization"] = `Bearer ${newToken}`;
      res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    }
  }

  if (!res.ok) {
    let message = "Request failed";
    try { const b = await res.json(); message = b.message || message; } catch {}
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

// ─── Auth ────────────────────────────────────────────────────────────────────
export async function apiRegister(email, password, name) {
  const data = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, name })
  });
  storage.setTokens(data.accessToken, data.refreshToken);
  storage.setUser(data.user);
  return data;
}

export async function apiLogin(email, password) {
  const data = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
  storage.setTokens(data.accessToken, data.refreshToken);
  storage.setUser(data.user);
  return data;
}

export async function apiLogout() {
  await request("/auth/logout", { method: "POST" }).catch(() => {});
  storage.clear();
}

export async function apiMe() {
  return request("/auth/me");
}

export async function apiUpdateProfile(updates) {
  const data = await request("/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(updates)
  });
  storage.setUser(data.user);
  return data;
}

// ─── Recommendations ─────────────────────────────────────────────────────────
export async function fetchRecommendations(payload) {
  const data = await request("/recommendations", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return data.results?.results || [];
}

// ─── Places ──────────────────────────────────────────────────────────────────
export async function fetchPlaceDetails(placeId) {
  const data = await request(`/places/${encodeURIComponent(placeId)}`);
  return data.place || null;
}

// ─── Favorites ───────────────────────────────────────────────────────────────
export async function apiFavoritesList() {
  const data = await request("/favorites");
  return data.favorites || [];
}

export async function apiFavoriteAdd(placeId, placeSnapshot) {
  return request("/favorites", {
    method: "POST",
    body: JSON.stringify({ placeId, placeSnapshot })
  });
}

export async function apiFavoriteRemove(placeId) {
  return request(`/favorites/${encodeURIComponent(placeId)}`, { method: "DELETE" });
}

// ─── History ─────────────────────────────────────────────────────────────────
export async function apiHistoryList(page = 1, limit = 20) {
  const data = await request(`/history?page=${page}&limit=${limit}`);
  return data;
}

export async function apiHistoryClear() {
  return request("/history/clear", { method: "DELETE" });
}

export async function apiHistoryRemove(id) {
  return request(`/history/${id}`, { method: "DELETE" });
}

// ─── Analytics ───────────────────────────────────────────────────────────────
export async function apiAnalyticsOverview() {
  const data = await request("/analytics/overview");
  return data.overview;
}

export async function apiAnalyticsMoods() {
  const data = await request("/analytics/moods");
  return data.moodData || [];
}
