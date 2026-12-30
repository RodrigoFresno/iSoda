/* iSoda - service worker do GitHub Pages.
   Cache novo a cada versao; .mp3 NUNCA passa pelo SW (bypass total,
   inclusive range requests do audio nativo do iPhone). */
var CACHE = "isoda-v1-20261230";
var PRECACHE = [
  "./",
  "index.html",
  "icon180-v1.png",
  "icon167-v1.png",
  "icon152-v1.png",
  "icon120-v1.png",
  "icon512-v1.png",
  "icone-isoda-hd-1024.png",
  "assets/Halo.webp",
  "assets/Halo_Off.webp",
  "assets/black_bg.webp",
  "assets/bubbles_001.webp",
  "assets/bubbles_003.webp",
  "assets/bubbles_005.webp",
  "assets/bubbles_007.webp",
  "assets/bubbles_009.webp",
  "assets/bubbles_011.webp",
  "assets/bubbles_013.webp",
  "assets/bubbles_015.webp",
  "assets/bubbles_017.webp",
  "assets/bubbles_019.webp",
  "assets/bubbles_021.webp",
  "assets/bubbles_023.webp",
  "assets/bubbles_025.webp",
  "assets/bubbles_027.webp",
  "assets/bubbles_029.webp",
  "assets/bubbles_031.webp",
  "assets/bubbles_033.webp",
  "assets/bubbles_035.webp",
  "assets/bubbles_037.webp",
  "assets/bubbles_039.webp",
  "assets/bubbles_tile.webp",
  "assets/cola.webp",
  "assets/cola_blur.webp",
  "assets/energy.webp",
  "assets/energy_blur.webp",
  "assets/foam_001.webp",
  "assets/foam_003.webp",
  "assets/foam_005.webp",
  "assets/foam_007.webp",
  "assets/foam_009.webp",
  "assets/foam_011.webp",
  "assets/foam_013.webp",
  "assets/foam_015.webp",
  "assets/foam_017.webp",
  "assets/foam_019.webp",
  "assets/foam_021.webp",
  "assets/foam_023.webp",
  "assets/foam_025.webp",
  "assets/foam_027.webp",
  "assets/foam_029.webp",
  "assets/foam_031.webp",
  "assets/foam_033.webp",
  "assets/foam_035.webp",
  "assets/foam_037.webp",
  "assets/foam_039.webp",
  "assets/foam_041.webp",
  "assets/foam_043.webp",
  "assets/foam_045.webp",
  "assets/foam_047.webp",
  "assets/foam_049.webp",
  "assets/foam_051.webp",
  "assets/foam_053.webp",
  "assets/foam_055.webp",
  "assets/foam_057.webp",
  "assets/foam_059.webp",
  "assets/foam_061.webp",
  "assets/foam_063.webp",
  "assets/foam_065.webp",
  "assets/foam_067.webp",
  "assets/foam_069.webp",
  "assets/foam_070.webp",
  "assets/foam_071.webp",
  "assets/foam_072.webp",
  "assets/foam_073.webp",
  "assets/foam_074.webp",
  "assets/foam_075.webp",
  "assets/foam_076.webp",
  "assets/foam_077.webp",
  "assets/foam_078.webp",
  "assets/foam_079.webp",
  "assets/foam_080.webp",
  "assets/foam_081.webp",
  "assets/foam_082.webp",
  "assets/foam_083.webp",
  "assets/foam_084.webp",
  "assets/foam_085.webp",
  "assets/foam_086.webp",
  "assets/foam_087.webp",
  "assets/foam_088.webp",
  "assets/foam_089.webp",
  "assets/foam_090.webp",
  "assets/iSodaMenu.webp",
  "assets/iSodaVending.webp",
  "assets/iSodaWelcome.webp",
  "assets/lime.webp",
  "assets/lime_blur.webp",
  "assets/metal.webp",
  "assets/mouthWash.webp",
  "assets/mouthWash_blur.webp",
  "assets/okActive.webp",
  "assets/okinActive.webp",
  "assets/panicdark.webp",
  "assets/panicscreen.webp",
  "assets/select.webp",
  "assets/slider.webp",
  "assets/water2.webp",
  "assets/water2_blur.webp"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* bypass de audio: nao intercepta .mp3 nem range */
  if (url.pathname.toLowerCase().endsWith(".mp3")) return;
  if (req.headers.has("range")) return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put("index.html", copy); });
        return r;
      }).catch(function () { return caches.match("index.html"); })
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (r) {
        if (r && r.ok) {
          var copy = r.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return r;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
