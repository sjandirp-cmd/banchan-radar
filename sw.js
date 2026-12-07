/*
 * 반찬레이더 앱(PWA) 서비스 워커
 * - 화면 파일은 항상 인터넷에서 새로 받음 → 고치면 앱도 바로 최신
 * - 인터넷이 끊기면 마지막으로 연 첫 화면 또는 안내 문구
 * - 데이터(Supabase)는 건드리지 않음
 */
const CACHE = "banchan-shell-v1"

self.addEventListener("install", () => self.skipWaiting())
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()))

self.addEventListener("fetch", (e) => {
  const req = e.request
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return
  if (req.mode !== "navigate") return
  e.respondWith(
    fetch(req, { cache: "no-store" })
      .then((res) => {
        const copy = res.clone()
        caches.open(CACHE).then((c) => c.put("shell", copy))
        return res
      })
      .catch(() =>
        caches.match("shell").then(
          (m) =>
            m ||
            new Response("<meta charset=utf-8><p style='font-family:sans-serif;padding:24px'>인터넷 연결을 확인해 주세요. 연결되면 반찬레이더가 다시 열려요.</p>", {
              headers: { "Content-Type": "text/html; charset=utf-8" },
            }),
        ),
      ),
  )
})
