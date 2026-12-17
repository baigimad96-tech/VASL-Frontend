import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AUTH_SESSION_EXPIRED_EVENT,
  apiRequest,
  clearAuthSession,
  fetchJson,
  readAuthSession,
  writeAuthSession,
} from "../lib/api.js";
import {
  getCurrentBrowserPushToken,
  registerBrowserPush,
  removeBrowserPushToken,
  subscribeToForegroundMessages,
} from "../lib/firebase.js";

const AuthContext = createContext(null);
const PUSH_DISABLED_KEY = "vasl-push-disabled:";
const PUSH_ENABLED_KEY = "vasl-push-enabled:";

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ user: null, loading: true });
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationError, setNotificationError] = useState("");
  const [pushStatus, setPushStatus] = useState("idle");
  const [pushError, setPushError] = useState("");
  const [pushToast, setPushToast] = useState(null);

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
        if (error.status === 401 || !readAuthSession()?.access) {
          clearAuthSession();
          setAuth({ user: null, loading: false });
          return;
        }
        setAuth({ user: session.user || null, loading: false });
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => setAuth({ user: null, loading: false });
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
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

  const savePushToken = useCallback(async (token) => {
    await apiRequest("/notifications/device-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
  }, []);

  const enablePushNotifications = useCallback(async () => {
    if (!auth.user) return;
    setPushStatus("loading");
    setPushError("");
    try {
      const token = await registerBrowserPush();
      await savePushToken(token);
      window.localStorage.setItem(`${PUSH_ENABLED_KEY}${auth.user.id}`, "true");
      window.localStorage.removeItem(`${PUSH_DISABLED_KEY}${auth.user.id}`);
      setPushStatus("enabled");
      setPushError("");
    } catch (error) {
      setPushStatus("error");
      setPushError(error.message);
    }
  }, [auth.user, savePushToken]);

  const disablePushNotifications = useCallback(async () => {
    setPushError("");
    try {
      const token = await getCurrentBrowserPushToken();
      if (token) {
        await apiRequest("/notifications/device-token", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
      }
      await removeBrowserPushToken();
      if (auth.user) {
        window.localStorage.removeItem(`${PUSH_ENABLED_KEY}${auth.user.id}`);
        window.localStorage.setItem(`${PUSH_DISABLED_KEY}${auth.user.id}`, "true");
      }
      setPushStatus("disabled");
      setPushError("");
      return true;
    } catch (error) {
      setPushError(error.message);
      return false;
    }
  }, [auth.user]);

  const dismissPushToast = useCallback(() => setPushToast(null), []);

  const handlePushMessage = useCallback(
    (payload) => {
      const data = payload.data || {};
      const title = data.title || payload.notification?.title || "VASL";
      const body = data.body || payload.notification?.body || "There is an update to your enquiry.";
      const target = new URL(data.url || "/enquiries", window.location.origin);
      const url =
        target.origin === window.location.origin
          ? target.pathname + target.search + target.hash
          : "/enquiries";

      setPushToast({ title, body, url });
      refreshNotifications();

      if ("Notification" in window && Notification.permission === "granted") {
        try {
          const systemNotification = new Notification(title, {
            body,
            icon: "/assets/vasl-logo.png",
            data: { url },
          });
          systemNotification.onclick = () => {
            window.focus();
            window.location.assign(url);
          };
        } catch (error) {
          setPushError(error.message);
        }
      }
    },
    [refreshNotifications],
  );

  useEffect(() => {
    if (!auth.user) {
      setPushStatus("idle");
      setPushError("");
      return undefined;
    }
    const enabledKey = `${PUSH_ENABLED_KEY}${auth.user.id}`;
    const disabledKey = `${PUSH_DISABLED_KEY}${auth.user.id}`;
    if (window.localStorage.getItem(disabledKey) === "true") {
      setPushStatus("disabled");
      setPushError("");
      return undefined;
    }
    const alreadyEnabled = window.localStorage.getItem(enabledKey) === "true";
    if (alreadyEnabled) setPushStatus("enabled");
    if (!("Notification" in window) || Notification.permission !== "granted") {
      if (alreadyEnabled) {
        setPushError("Notifications are not currently allowed in this browser.");
      }
      return undefined;
    }

    let active = true;
    getCurrentBrowserPushToken()
      .then(async (token) => {
        if (!active) return;
        if (!token) {
          if (alreadyEnabled) {
            setPushError("This browser could not restore its notification registration.");
          }
          return;
        }
        await savePushToken(token);
        if (!active) return;
        window.localStorage.setItem(enabledKey, "true");
        window.localStorage.removeItem(disabledKey);
        setPushStatus("enabled");
        setPushError("");
      })
      .catch((error) => {
        if (active) {
          if (!alreadyEnabled) setPushStatus("error");
          setPushError(error.message);
        }
      });
    return () => {
      active = false;
    };
  }, [auth.user, savePushToken]);

  useEffect(() => {
    if (!auth.user) return undefined;
    let active = true;
    let unsubscribe;
    subscribeToForegroundMessages(handlePushMessage)
      .then((stopListening) => {
        if (active) unsubscribe = stopListening;
        else stopListening();
      })
      .catch((error) => {
        if (active) setPushError(error.message);
      });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [auth.user, handlePushMessage]);

  useEffect(() => {
    if (!pushToast) return undefined;
    const timer = window.setTimeout(() => setPushToast(null), 8000);
    return () => window.clearTimeout(timer);
  }, [pushToast]);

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
    clearAuthSession();
    setAuth({ user: null, loading: false });
    if (session?.refresh) {
      await fetchJson("/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: session.refresh }),
      });
    }
  }

  const value = useMemo(
    () => ({
      ...auth,
      unreadCount,
      notificationError,
      refreshNotifications,
      pushStatus,
      pushError,
      pushToast,
      enablePushNotifications,
      disablePushNotifications,
      dismissPushToast,
      signIn,
      signUp,
      signOut,
    }),
    [
      auth,
      unreadCount,
      notificationError,
      refreshNotifications,
      pushStatus,
      pushError,
      pushToast,
      enablePushNotifications,
      disablePushNotifications,
      dismissPushToast,
    ],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
