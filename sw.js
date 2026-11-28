// 오프라인용: 앱 파일을 아이패드에 저장해두고, 인터넷이 없어도 저장본으로 열어줌.
// 앱을 고친 뒤 다시 올릴 때는 아래 버전 숫자를 올려주세요 (예: v2 → v3).
const CACHE = 'catalog-v1';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // 저장본을 먼저 보여주고, 인터넷이 되면 뒤에서 새 버전으로 갱신
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const key = req.mode === 'navigate' ? './index.html' : req;
      const cached = await cache.match(key);
      const fresh = fetch(req).then(res => {
        if (res.ok) cache.put(key, res.clone());
        return res;
      }).catch(() => null);
      return cached || (await fresh) || new Response('오프라인', {status: 503});
    })
  );
});
