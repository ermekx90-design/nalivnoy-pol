/* Наливной пол — работа без интернета.
   Страница: сначала сеть (чтобы обновления приходили сразу), без сети — из кэша.
   Иконки и манифест: из кэша. Шрифты Google: из кэша, обновляются в фоне. */
var VERSION = 'np-202612021746';
var CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(CORE); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== VERSION; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  if (req.mode === 'navigate'){
    e.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(VERSION).then(function(c){ c.put('./index.html', copy); });
        return res;
      }).catch(function(){
        return caches.match('./index.html').then(function(r){ return r || caches.match('./'); });
      })
    );
    return;
  }

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com'){
    e.respondWith(
      caches.open(VERSION).then(function(c){
        return c.match(req).then(function(hit){
          var net = fetch(req).then(function(res){ c.put(req, res.clone()); return res; }).catch(function(){ return hit; });
          return hit || net;
        });
      })
    );
    return;
  }

  if (url.origin === self.location.origin){
    e.respondWith(caches.match(req).then(function(hit){ return hit || fetch(req); }));
  }
});
