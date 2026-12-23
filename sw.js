// 固豪助手 App：只存外殼（頁面和圖示），客戶資料一律不存在手機
const V = 'gh-app-2', SHELL = ['./', 'manifest.json', 'icon-192.png', 'icon-180.png'];
const API = 'https://script.google.com/macros/s/AKfycbwM0uge3Lla5j55zlI-HeeCGC7DKRu6CPO7jLcU7Maonno5lEahBE9ayooHBPnsH4v6hg/exec';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('gh-app-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const home = e.request.mode === 'navigate' && (u.pathname.endsWith('/') || u.pathname.endsWith('/index.html'));
  if (home) { // 有網路就用最新版，慢或斷線才用存著的外殼
    const net = fetch(new URL('index.html?u=' + Date.now(), self.registration.scope), { cache: 'no-store' }).then(async r => { if (!r.ok) return r; const b = await r.text(), mk = () => new Response(b, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }); caches.open(V).then(c => c.put('./', mk())); return mk(); });
    e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 5000))]).catch(() => caches.match('./').then(r => r || net)));
  } else if (/\.(png|json)$/.test(u.pathname)) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
const idb = () => new Promise((ok, no) => { const q = indexedDB.open('gh', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const sess = () => idb().then(d => new Promise(ok => { const q = d.transaction('kv').objectStore('kv').get('sess'); q.onsuccess = () => { d.close(); ok(q.result); }; q.onerror = () => { d.close(); ok(''); }; })).catch(() => '');
self.addEventListener('push', e => e.waitUntil((async () => {
  let n = null;
  try { const s = await sess(); if (s) { const r = await Promise.race([fetch(API, { method: 'POST', body: JSON.stringify({ action: 'notes', data: {}, sess: s }) }).then(x => x.json()), new Promise(ok => setTimeout(() => ok({}), 15000))]); n = (r.notes || []).filter(x => !x.rd); } } catch (x) {}
  const o = n && n[0], more = n && n.length > 1 ? `（還有 ${n.length - 1} 則未讀）` : '';
  await self.registration.showNotification('固豪助手', { body: o ? o.t + more : '有新的通知，點開查看', icon: 'icon-192.png', badge: 'badge.png', tag: o ? o.id : 'gh', data: o ? { p: o.p, a: o.a, id: o.id } : { p: 'notes', a: '' } });
  if (n && self.navigator.setAppBadge) self.navigator.setAppBadge(n.length).catch(() => {});
  (await self.clients.matchAll({ type: 'window' })).forEach(c => c.postMessage({ gh: 'notes' }));
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); const d = e.notification.data || {};
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const c = l.find(x => new URL(x.url).pathname.startsWith('/guhao-assistant/') && !/calc\.html/.test(x.url)); if (c) return c.focus().then(w => w.postMessage({ gh: 'open', ...d })); return self.clients.openWindow('./#n=' + encodeURIComponent(JSON.stringify(d))); })); });
