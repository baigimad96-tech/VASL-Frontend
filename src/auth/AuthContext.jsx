import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  apiRequest,
  clearAuthSession,
  fetchJson,
  readAuthSession,
  writeAuthSession,
} from "../lib/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ user: null, loading: true });
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationError, setNotificationError] = useState("");

  useEffect(() => {
    let active = true;
    const session = readAuthSession();
    if (!session?.access) {
      setAuth({ user: null, loading: false });
      return () => {
        active = false;
      };
    }

    apiRequest("/auth/me")
      .then((user) => {
        if (active) setAuth({ user, loading: false });
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) clearAuthSession();
        setAuth({ user: null, loading: false });
      });

    return () => {
      active = false;
    };
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!auth.user) {
      setUnreadCount(0);
      setNotificationError("");
      return;
    }
    try {
      const result = await apiRequest("/enquiries/unread-count");
      setUnreadCount(result.count);
      setNotificationError("");
    } catch (error) {
      setNotificationError(error.message);
    }
  }, [auth.user]);

  useEffect(() => {
    if (!auth.user) {
      setUnreadCount(0);
      setNotificationError("");
      return undefined;
    }
    refreshNotifications();
    const timer = window.setInterval(refreshNotifications, 15000);
    return () => window.clearInterval(timer);
  }, [auth.user, refreshNotifications]);

  async function startSession(path, credentials) {
    const session = await fetchJson(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    writeAuthSession(session);
    setAuth({ user: session.user, loading: false });
    return session.user;
  }

  async function signIn(credentials) {
    return startSession("/auth/login", credentials);
  }

  async function signUp(credentials) {
    return startSession("/auth/signup", credentials);
  }

  async function signOut() {
    const session = readAuthSession();
    try {
      if (session?.refresh) {
        await fetchJson("/auth/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh: session.refresh }),
        });
      }
    } finally {
      clearAuthSession();
      setAuth({ user: null, loading: false });
    }
  }

  const value = useMemo(
    () => ({
      ...auth,
      unreadCount,
      notificationError,
      refreshNotifications,
      signIn,
      signUp,
      signOut,
    }),
    [auth, unreadCount, notificationError, refreshNotifications],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
