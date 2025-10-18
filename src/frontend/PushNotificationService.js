// Push Notification Service Worker
// File: public/sw.js (or src/serviceWorker.js depending on your setup)

const CACHE_NAME = 'qwendelivery-push-cache-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version if available, otherwise fetch from network
        if (response) {
          return response;
        }
        return fetch(event.request);
      }
    )
  );
});

// Handle push events
self.addEventListener('push', event => {
  console.log('Push received:', event);

  let notificationData = {};
  if (event.data) {
    notificationData = event.data.json();
  } else {
    notificationData = {
      title: 'Qwendelivery Update',
      body: 'You have a new update from Qwendelivery',
      icon: '/qwendelivery-icon.png',
      badge: '/qwendelivery-badge.png',
      data: {
        url: '/'
      }
    };
  }

  // Show notification
  event.waitUntil(
    self.registration.showNotification(notificationData.title, {
      body: notificationData.body,
      icon: notificationData.icon || '/qwendelivery-icon.png',
      badge: notificationData.badge || '/qwendelivery-badge.png',
      data: notificationData.data || { url: '/' },
      tag: notificationData.tag || 'default',
      requireInteraction: notificationData.requireInteraction || false,
      actions: notificationData.actions || []
    })
  );
});

// Handle notification click
self.addEventListener('notificationclick', event => {
  console.log('Notification click received:', event);

  const notification = event.notification;
  const action = event.action;

  if (action === 'close') {
    notification.close();
  } else {
    // Close the notification
    notification.close();

    // Open the app or a specific page
    event.waitUntil(
      clients.openWindow(notification.data.url || '/')
    );
  }
});

// Handle push subscription expiration
self.addEventListener('pushsubscriptionchange', event => {
  console.log('Push subscription expired');

  event.waitUntil(
    // In a real app, you would renew the subscription here
    // This is where you would call your backend to update the subscription
    fetch('/api/push-notifications/subscription/refresh', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        oldSubscription: event.oldSubscription,
        newSubscription: event.newSubscription
      })
    })
  );
});