/* KAIZEN Firebase Cloud Messaging service worker */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

const KAIZEN_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDuvUPwSu7IMXRhZttplpyMowzYAIKhggA',
  authDomain: 'kaizen-bbe17.firebaseapp.com',
  projectId: 'kaizen-bbe17',
  storageBucket: 'kaizen-bbe17.firebasestorage.app',
  messagingSenderId: '133825031319',
  appId: '1:133825031319:web:f6070c47402e701bc3cdd2'
};

if (!firebase.apps.length) firebase.initializeApp(KAIZEN_FIREBASE_CONFIG);
const messaging = firebase.messaging();

// The Edge Function sends data-only FCM messages. This handler displays them
// while the customer page is in the background or closed.
messaging.onBackgroundMessage((payload) => {
  const data = payload && payload.data ? payload.data : {};
  const title = data.title || 'KAIZEN Update';
  const options = {
    body: data.body || 'You have a new update.',
    tag: data.orderId ? `kaizen-${data.orderId}` : 'kaizen-update',
    renotify: true,
    data: { url: data.url || '/' }
  };
  if (data.image) {
    options.image = data.image;
    options.icon = data.image;
  }
  return self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) {
        if ('navigate' in client) await client.navigate(targetUrl);
        return client.focus();
      }
    }
    if (clients.openWindow) return clients.openWindow(targetUrl);
    return null;
  })());
});
