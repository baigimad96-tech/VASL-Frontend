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
import {
  getCurrentBrowserPushToken,
  registerBrowserPush,
  removeBrowserPushToken,
  subscribeToForegroundMessages,
} from "../lib/firebase.js";

const AuthContext = createContext(null);
const PUSH_DISABLED_KEY = "vasl-push-disabled:";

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

  const savePushToken = useCallback(async (token) => {
    await apiRequest("/notifications/device-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    setPushStatus("enabled");
    setPushError("");
  }, []);

  const enablePushNotifications = useCallback(async () => {
    if (!auth.user) return;
    setPushStatus("loading");
    setPushError("");
    try {
      const token = await registerBrowserPush();
      await savePushToken(token);
      window.localStorage.removeItem(`${PUSH_DISABLED_KEY}${auth.user.id}`);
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
    if (!auth.user || !("Notification" in window) || Notification.permission !== "granted") {
      return undefined;
    }
    if (window.localStorage.getItem(`${PUSH_DISABLED_KEY}${auth.user.id}`) === "true") {
      setPushStatus("disabled");
      return undefined;
    }
    let active = true;
    getCurrentBrowserPushToken()
      .then((token) => (token && active ? savePushToken(token) : undefined))
      .catch((error) => {
        if (active) {
          setPushStatus("error");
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
    let pushCleanupError;
    const pushRemoved = await disablePushNotifications();
    if (!pushRemoved) {
      pushCleanupError = new Error("The browser push registration could not be removed.");
    }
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
    if (pushCleanupError) {
      console.error("Could not unregister this browser's push token.", pushCleanupError);
      throw new Error("Signed out, but this browser's push token could not be removed.");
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
