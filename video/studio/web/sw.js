// 릴스 상황판 서비스 워커. 앱 껍데기(HTML·CSS·JS·아이콘·글꼴)만 캐시한다.
// /studio-api/*(로그인·상황판 데이터)와 다른 출처(S3 서명 주소의 영상·기획서)는 손대지 않고 브라우저에 그대로 맡긴다.
// 껍데기는 늘 네트워크에서 먼저 받고(새로 배포한 화면이 바로 뜬다) 끊겼을 때만 캐시를 쓴다. 글꼴만 캐시를 먼저 쓴다(2MB, 이름이 바뀌지 않는다)
const CACHE = 'reels-shell-v1';
const SHELL = ['./', 'app.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'mue.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'fonts/PretendardVariable.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/studio-api/')) return;
  const keep = (r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; };
  const cached = () => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()));
  if (url.pathname.startsWith('/fonts/')) e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request).then(keep).catch(cached));
});
