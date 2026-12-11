export const API_URL = import.meta.env.VITE_API_URL || "/api";
const AUTH_STORAGE_KEY = "vasl-auth";

export function readAuthSession() {
  const stored = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    clearAuthSession();
    return null;
  }
}

export function writeAuthSession(session) {
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearAuthSession() {
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}

async function readResponse(response) {
  if (response.status === 204 || response.status === 205) return null;
  const text = await response.text();
  const contentType = response.headers.get("content-type") || "";
  let data = null;
  if (text) {
    if (!contentType.includes("json")) {
      const error = new Error(
        "The API returned a web page instead of JSON. Check that Django is running and VITE_API_URL points to its /api endpoint.",
      );
      error.status = response.status;
      throw error;
    }
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      if (!(parseError instanceof SyntaxError)) throw parseError;
      const error = new Error("The API returned invalid JSON.");
      error.status = response.status;
      throw error;
    }
  }
  if (!response.ok) {
    const detail = data?.detail || Object.values(data || {}).flat().join(" ");
    const error = new Error(detail || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function fetchJson(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  return readResponse(response);
}

export async function apiRequest(path, options = {}) {
  const session = readAuthSession();
  const send = (accessToken) => {
    const requestHeaders = new Headers(options.headers || {});
    if (accessToken) requestHeaders.set("Authorization", `Bearer ${accessToken}`);
    return fetch(`${API_URL}${path}`, { ...options, headers: requestHeaders });
  };

  let response = await send(session?.access);
  if (
    response.status === 401 &&
    session?.refresh &&
    path !== "/auth/refresh" &&
    path !== "/auth/logout"
  ) {
    const refreshed = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: session.refresh }),
    });
    if (refreshed.ok) {
      const tokens = await refreshed.json();
      const updatedSession = {
        ...session,
        access: tokens.access,
        refresh: tokens.refresh || session.refresh,
      };
      writeAuthSession(updatedSession);
      response = await send(updatedSession.access);
    } else {
      clearAuthSession();
    }
  }
  return readResponse(response);
}

export function isSet(value) {
  return typeof value === "string" && Boolean(value.trim());
}
