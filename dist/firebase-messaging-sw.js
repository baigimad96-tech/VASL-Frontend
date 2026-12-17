importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDxX1CF67nSwZgbPd39lt8XW7EmkhkzJkM",
  authDomain: "vasl-c86e5.firebaseapp.com",
  projectId: "vasl-c86e5",
  storageBucket: "vasl-c86e5.firebasestorage.app",
  messagingSenderId: "220951497515",
  appId: "1:220951497515:web:3fb33834fa4cd8ca7c536e",
  measurementId: "G-ZEQVNJH6N7",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {};
  const url = new URL(data.url || "/enquiries", self.location.origin);

  return self.registration.showNotification(data.title || "VASL", {
    body: data.body || "There is an update to your enquiry.",
    icon: "/assets/vasl-logo.png",
    data: { url: url.pathname + url.search + url.hash },
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(
    event.notification.data?.url || "/enquiries",
    self.location.origin,
  );
  if (target.origin !== self.location.origin) return;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) {
          return client.focus().then(() => {
            if ("navigate" in client) return client.navigate(target.href);
            return undefined;
          });
        }
      }
      return self.clients.openWindow(target.href);
    }),
  );
});
