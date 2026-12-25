// オフライン対応。まず保存済みを返し、裏で新しい版を取りに行く。
const CACHE = 'eiken1-v15';
const FILES = ['./', 'index.html', 'data.js', 'examples.js', 'phrasal.js', 'freq.js', 'pos.js', 'blank.js', 'passages.js', 'quiz.js', 'writing.js', 'sync.js', 'dict.txt', 'ipa.txt', 'haikei.js', 'theme.js', 'manifest.json', 'icon.svg', 'icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('eiken1-') && k !== CACHE)   /* 保存場所はほかのアプリと共通なので、自分の古い版だけ消す */
    .map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  // 自分のファイルだけ保存する。例文サービスなど外への通信には手を出さない。
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
