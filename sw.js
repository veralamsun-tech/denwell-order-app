/* 典華叫貨 App — service worker
   1. 讓手機可以「安裝成 App」
   2. 收到推播時：跳通知 + 更新圖示上的待審核數字（推播在 Firebase 設定好後才會啟用） */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () { /* 不快取：永遠拿最新的系統畫面 */ });

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) {}
  var p = d.data || d; // FCM 會把自訂欄位放在 data 裡
  var n = parseInt(p.badge, 10) || 0;
  var jobs = [];
  if (self.navigator && self.navigator.setAppBadge) jobs.push(n > 0 ? self.navigator.setAppBadge(n) : self.navigator.clearAppBadge());
  jobs.push(self.registration.showNotification(p.title || '叫貨', {
    body: p.body || (n > 0 ? '有 ' + n + ' 張訂單待審核' : ''),
    icon: 'icon-192.png',
    tag: 'dh-review',   // 同一類通知只留最新一則，不會一直疊
    renotify: true
  }));
  e.waitUntil(Promise.all(jobs));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if ('focus' in list[i]) return list[i].focus();
    return self.clients.openWindow('./');
  }));
});
