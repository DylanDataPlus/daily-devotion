self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then(clients => {
    const client = clients.find(c => c.url.startsWith(self.registration.scope));
    return client ? client.focus() : self.clients.openWindow('/#recordatorios');
  }));
});
