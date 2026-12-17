export const API_URL = import.meta.env.VITE_API_URL || "/api";
const AUTH_STORAGE_KEY = "vasl-auth";
export const AUTH_SESSION_EXPIRED_EVENT = "vasl:session-expired";
let refreshRequest;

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

function expireAuthSession() {
  clearAuthSession();
  window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT));
}

async function refreshAuthSession(session) {
  const latestSession = readAuthSession();
  if (latestSession?.refresh && latestSession.refresh !== session.refresh) {
    return latestSession;
  }
  if (refreshRequest) return refreshRequest;

  refreshRequest = (async () => {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: session.refresh }),
    });
    const currentSession = readAuthSession();
    if (!response.ok) {
      if (currentSession?.refresh && currentSession.refresh !== session.refresh) {
        return currentSession;
      }
      expireAuthSession();
      return null;
    }

    const tokens = await response.json();
    if (currentSession?.refresh && currentSession.refresh !== session.refresh) {
      return currentSession;
    }
    const updatedSession = {
      ...(currentSession || session),
      access: tokens.access,
      refresh: tokens.refresh || session.refresh,
    };
    writeAuthSession(updatedSession);
    return updatedSession;
  })().finally(() => {
    refreshRequest = undefined;
  });

  return refreshRequest;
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
    path !== "/auth/refresh" &&
    path !== "/auth/logout"
  ) {
    if (session?.refresh) {
      const updatedSession = await refreshAuthSession(session);
      if (updatedSession?.access) {
        response = await send(updatedSession.access);
        if (response.status === 401) expireAuthSession();
      }
    } else if (session?.access) {
      expireAuthSession();
    }
  }
  return readResponse(response);
}

export function isSet(value) {
  return typeof value === "string" && Boolean(value.trim());
}
