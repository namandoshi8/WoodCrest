// Auth now uses the MongoDB API (JWT). Legacy Supabase version:
// src/services/supabase-legacy/apiAuth.js
import { apiFetch, clearToken, getToken, setToken, toFormData } from "./apiClient";

export async function signup({ fullName, email, password }) {
  // Creates a new employee account; the current user stays logged in
  return apiFetch("/auth/signup", {
    method: "POST",
    body: { fullName, email, password },
  });
}

export async function login({ email, password }) {
  const data = await apiFetch("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  setToken(data.session.access_token);
  return data; // { user, session }
}

export async function getCurrentUser() {
  if (!getToken()) return null;

  try {
    const { user } = await apiFetch("/auth/me");
    return user;
  } catch (err) {
    // Expired / invalid token -> treat as logged out
    if (err.status === 401) return null;
    throw err;
  }
}

export async function logout() {
  clearToken();
}

export async function updateCurrentUser({ password, fullName, avatar }) {
  const { user } = await apiFetch("/auth/me", {
    method: "PATCH",
    body: toFormData({
      password: password || undefined,
      fullName: fullName || undefined,
      avatar: avatar || undefined,
    }),
  });
  return { user };
}
