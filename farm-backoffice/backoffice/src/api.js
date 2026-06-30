const BASE = "/api";

function getToken() {
  return localStorage.getItem("freeland_token");
}

export function setToken(token) {
  localStorage.setItem("freeland_token", token);
}

export function clearToken() {
  localStorage.removeItem("freeland_token");
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (res.status === 401) {
    clearToken();
    window.location.hash = "#/login";
    throw new Error("Session expirée");
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Erreur serveur");
  }

  return res.json();
}

// Auth
export const loginApi = (email, password) => {
  const form = new URLSearchParams({ username: email, password });
  return fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  }).then(async res => {
    if (!res.ok) throw new Error("Identifiants incorrects");
    return res.json();
  });
};

export const getMeApi = () => apiFetch("/auth/me");

// Dashboard
export const getDashboard = () => apiFetch("/dashboard/overview");

// Orders
export const getOrders = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiFetch(`/orders${qs ? "?" + qs : ""}`);
};
export const getOrder = (id) => apiFetch(`/orders/${id}`);
export const updateOrderStatus = (id, status) => apiFetch(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
export const deliverOrder = (id) => apiFetch(`/orders/${id}/deliver`, { method: "POST" });

// Product
export const getProduct = () => apiFetch("/product");
export const updateProduct = (data) => apiFetch("/product", { method: "PUT", body: JSON.stringify(data) });

// Settings
export const getSettings = () => apiFetch("/settings");
export const getSlickPayHealth = () => apiFetch("/settings/slickpay/health");
