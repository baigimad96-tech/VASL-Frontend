import { initializeApp } from "firebase/app";
import {
  deleteToken,
  getMessaging,
  getToken,
  isSupported,
  onMessage,
} from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyDxX1CF67nSwZgbPd39lt8XW7EmkhkzJkM",
  authDomain: "vasl-c86e5.firebaseapp.com",
  projectId: "vasl-c86e5",
  storageBucket: "vasl-c86e5.firebasestorage.app",
  messagingSenderId: "220951497515",
  appId: "1:220951497515:web:3fb33834fa4cd8ca7c536e",
  measurementId: "G-ZEQVNJH6N7",
};

const vapidKey =
  "BCyD5UnNrgTNQ1urKC29daWotabNYcVI3vgvQYW4yvtwg5OD5seR-kGcGfuYRVVJN0yXBgNVZZcOAJxuo-CAhn0";

let app;

function getFirebaseApp() {
  if (!app) app = initializeApp(firebaseConfig);
  return app;
}

function waitForServiceWorkerActivation(worker) {
  if (worker.state === "activated") return Promise.resolve();

  return new Promise((resolve, reject) => {
    let timeoutId;
    const finish = (error) => {
      window.clearTimeout(timeoutId);
      worker.removeEventListener("statechange", onStateChange);
      if (error) reject(error);
      else resolve();
    };
    const onStateChange = () => {
      if (worker.state === "activated") {
        finish();
      } else if (worker.state === "redundant") {
        finish(new Error("The notification service worker failed to activate. Refresh and try again."));
      }
    };

    timeoutId = window.setTimeout(
      () => finish(new Error("The notification service worker took too long to activate. Refresh and try again.")),
      10000,
    );
    worker.addEventListener("statechange", onStateChange);
    onStateChange();
  });
}

async function getMessagingIfSupported() {
  if (
    typeof window === "undefined" ||
    !("serviceWorker" in navigator) ||
    !(await isSupported())
  ) {
    return null;
  }
  return getMessaging(getFirebaseApp());
}

async function getServiceWorkerRegistration() {
  if (!window.isSecureContext) {
    throw new Error("Browser notifications require HTTPS or localhost.");
  }
  await navigator.serviceWorker.register(
    "/firebase-messaging-sw.js",
  );
  const activeRegistration = await navigator.serviceWorker.ready;
  const activeWorker = activeRegistration.active;
  if (!activeWorker) {
    throw new Error("The notification service worker is not active. Refresh and try again.");
  }
  await waitForServiceWorkerActivation(activeWorker);
  return activeRegistration;
}

export async function registerBrowserPush() {
  if (!("Notification" in window)) {
    throw new Error("This browser does not support notifications.");
  }
  if (Notification.permission === "denied") {
    throw new Error("Notifications are blocked in browser settings.");
  }

  const permission =
    Notification.permission === "granted"
      ? "granted"
      : await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Allow notifications in the browser to enable push alerts.");
  }

  const messaging = await getMessagingIfSupported();
  if (!messaging) {
    throw new Error("This browser does not support Firebase web push.");
  }
  const serviceWorkerRegistration = await getServiceWorkerRegistration();
  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration,
  });
  if (!token) throw new Error("Firebase did not return a browser registration token.");
  return token;
}

export async function getCurrentBrowserPushToken() {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    Notification.permission !== "granted"
  ) {
    return null;
  }
  const messaging = await getMessagingIfSupported();
  if (!messaging) return null;
  const serviceWorkerRegistration = await getServiceWorkerRegistration();
  return getToken(messaging, { vapidKey, serviceWorkerRegistration });
}

export async function removeBrowserPushToken() {
  const messaging = await getMessagingIfSupported();
  if (!messaging) return;
  await deleteToken(messaging);
}

export async function subscribeToForegroundMessages(callback) {
  const messaging = await getMessagingIfSupported();
  if (!messaging) return () => {};
  return onMessage(messaging, callback);
}
