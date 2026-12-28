importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBg8tBQ3UCKDv1hPCzk-YeP8or-nv0kL04",
  authDomain: "hisabghor-app.firebaseapp.com",
  projectId: "hisabghor-app",
  storageBucket: "hisabghor-app.firebasestorage.app",
  messagingSenderId: "394656850411",
  appId: "1:394656850411:web:5360945cd8ee595203b9ae"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = (payload.notification && payload.notification.title) || (payload.data && payload.data.title) || 'হিসাবঘর';
  const body = (payload.notification && payload.notification.body) || (payload.data && payload.data.body) || 'নতুন হিসাব আপডেট হয়েছে।';
  self.registration.showNotification(title, {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 80, 200],
    tag: 'hisabghor-bg-push',
    renotify: true
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('/');
    })
  );
});
