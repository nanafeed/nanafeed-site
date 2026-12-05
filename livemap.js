/* nanafeed.io live map. Read-only. Rated places come from one public summary call,
   stores straight from the public store list. Location is asked only when the visitor
   taps "Near me", is used in the browser to centre the map, and is never sent or stored. */
(function () {
  var root = document.getElementById('livemap');
  if (!root) return;

  var API = 'https://dmjjvialipouthauhtgd.supabase.co/rest/v1/';
  var KEY = 'sb_publishable_k2-yC7vAlWVU0QhOGAwHtA_Ihncnbln';
  var LEAFLET = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';
  var STORES_FROM_ZOOM = 12;
  var MAX_STORES = 400;
  var EUROPE = [[35.5, -9.8], [58, 36.5]];

  var T = {
    en: { near: 'Near me', loading: 'Loading stores…', denied: 'Location is off. Drag the map instead.',
          unrated: 'Nobody has rated this store yet. Be the first.', chain: 'across the chain',
          taste: 'Taste', ripe: 'Ripeness', place: 'Banana spot',
          cta: 'Rate your banana in the app', err: 'The map did not load. Try again in a minute.',
          ripeWord: ['', 'green', 'almost ripe', 'ripe', 'very ripe', 'overripe'] },
    uk: { near: 'Біля мене', loading: 'Завантажую магазини…', denied: 'Геолокацію вимкнено. Просто потягни мапу.',
          unrated: 'Цей магазин ще ніхто не оцінив. Будь першим.', chain: 'по мережі',
          taste: 'Смак', ripe: 'Стиглість', place: 'Бананова точка',
          cta: 'Оцінити свій банан у застосунку', err: 'Мапа не завантажилась. Спробуй за хвилину.',
          ripeWord: ['', 'зелений', 'майже стиглий', 'стиглий', 'дуже стиглий', 'перестиглий'] },
    de: { near: 'In meiner Nähe', loading: 'Geschäfte werden geladen…', denied: 'Standort ist aus. Zieh einfach die Karte.',
          unrated: 'Diesen Laden hat noch niemand bewertet. Sei der Erste.', chain: 'in der ganzen Kette',
          taste: 'Geschmack', ripe: 'Reife', place: 'Bananen-Ort',
          cta: 'Bewerte deine Banane in der App', err: 'Die Karte hat nicht geladen. Versuch es in einer Minute.',
          ripeWord: ['', 'grün', 'fast reif', 'reif', 'sehr reif', 'überreif'] },
    es: { near: 'Cerca de mí', loading: 'Cargando tiendas…', denied: 'La ubicación está desactivada. Arrastra el mapa.',
          unrated: 'Nadie ha puntuado esta tienda todavía. Sé el primero.', chain: 'en toda la cadena',
          taste: 'Sabor', ripe: 'Madurez', place: 'Punto platanero',
          cta: 'Puntúa tu plátano en la app', err: 'El mapa no se ha cargado. Prueba en un minuto.',
          ripeWord: ['', 'verde', 'casi maduro', 'maduro', 'muy maduro', 'pasado'] },
    pl: { near: 'W pobliżu', loading: 'Ładuję sklepy…', denied: 'Lokalizacja jest wyłączona. Przesuń mapę.',
          unrated: 'Nikt jeszcze nie ocenił tego sklepu. Bądź pierwszy.', chain: 'w całej sieci',
          taste: 'Smak', ripe: 'Dojrzałość', place: 'Bananowe miejsce',
          cta: 'Oceń swojego banana w aplikacji', err: 'Mapa się nie załadowała. Spróbuj za minutę.',
          ripeWord: ['', 'zielony', 'prawie dojrzały', 'dojrzały', 'bardzo dojrzały', 'przejrzały'] }
  };
  function lang() { return T[document.documentElement.lang] ? document.documentElement.lang : 'en'; }
  function t(k) { return T[lang()][k]; }
  function ratings(n) {
    var L = lang(), a = n % 10, b = n % 100, few = a >= 2 && a <= 4 && (b < 12 || b > 14);
    if (L === 'de') return n + (n === 1 ? ' Bewertung' : ' Bewertungen');
    if (L === 'es') return n + (n === 1 ? ' valoración' : ' valoraciones');
    if (L === 'pl') return n + (n === 1 ? ' ocena' : few ? ' oceny' : ' ocen');
    if (L !== 'uk') return n + (n === 1 ? ' rating' : ' ratings');
    return n + (a === 1 && b !== 11 ? ' оцінка' : (a >= 2 && a <= 4 && (b < 12 || b > 14) ? ' оцінки' : ' оцінок'));
  }
  /* same ripeness colours as the app: green, yellow, orange, brown */
  function ripeColor(r) { return r < 2.5 ? '#4CAF50' : r < 3.5 ? '#F5C800' : r < 4.5 ? '#F0792B' : '#8A4A1C'; }
  function ripeInk(r) { return r >= 2.5 && r < 3.5 ? '#0D1526' : '#FFFFFF'; }

  var elMap = root.querySelector('.lm-map');
  var elHint = root.querySelector('.lm-hint');
  var elCard = root.querySelector('.lm-card');
  var elNear = root.querySelector('.lm-near');
  var map, pills, stores, youDot, points = [], retailers = {}, chain = {}, seen = {}, reqNo = 0, picked = null, started = false;

  function get(path) {
    return fetch(API + path, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function hint(text) { elHint.textContent = text || ''; elHint.hidden = !text; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function loadLeaflet() {
    if (window.L) return Promise.resolve();
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = LEAFLET + 'leaflet.min.css';
    document.head.appendChild(css);
    return new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = LEAFLET + 'leaflet.min.js'; s.onload = ok; s.onerror = bad; document.head.appendChild(s);
    });
  }

  function card(title, sub, score, empty) {
    elCard.innerHTML = '<button type="button" class="lm-x" aria-label="×">×</button>' +
      '<h3>' + esc(title) + '</h3>' + (sub ? '<p class="lm-addr">' + esc(sub) + '</p>' : '') +
      (score ? '<p class="lm-score"><b style="color:' + ripeColor(score.ripeness) + '">' + Number(score.taste).toFixed(1) + '</b><span>' +
        t('taste') + ' · ' + T[lang()].ripeWord[Math.max(1, Math.min(5, Math.round(score.ripeness)))] + ' · ' + ratings(score.n) + (score.chain ? ' ' + t('chain') : '') + '</span></p>'
        : '<p class="lm-empty">' + esc(empty) + '</p>') +
      '<a class="lm-cta" href="/get?utm_source=site&utm_medium=livemap&utm_campaign=livemap">' + t('cta') + '</a>';
    elCard.hidden = false;
    elCard.querySelector('.lm-x').onclick = closeCard;
  }
  function closeCard() { elCard.hidden = true; picked = null; if (stores) stores.eachLayer(function (m) { m.setStyle(storeStyle(m.loc)); }); }

  /* Rated places: pills with the taste score, merged when they would overlap on screen. */
  var firstDraw = true;
  /* first time the map shows, the pills drop in one after another; later redraws are instant */
  function drawPills() {
    pills.clearLayers();
    var drop = firstDraw; firstDraw = false;
    var z = map.getZoom(), groups = [];
    points.forEach(function (p) {
      var px = map.project([p.lat, p.lng], z), g = null;
      for (var i = 0; i < groups.length; i++) { var q = groups[i]; if (Math.abs(q.x - px.x) < 58 && Math.abs(q.y - px.y) < 38) { g = q; break; } }
      if (!g) { g = { x: px.x, y: px.y, lat: 0, lng: 0, n: 0, taste: 0, ripeness: 0, items: [] }; groups.push(g); }
      g.lat += p.lat * p.n; g.lng += p.lng * p.n; g.taste += p.taste * p.n; g.ripeness += p.ripeness * p.n; g.n += p.n; g.items.push(p);
    });
    groups.forEach(function (g, gi) {
      var s = { taste: g.taste / g.n, ripeness: g.ripeness / g.n, n: g.n };
      var icon = L.divIcon({ className: 'lm-pill-wrap', iconSize: [48, 30], iconAnchor: [24, 15],
        html: '<span class="lm-pill' + (drop ? ' lm-drop' : '') + '" style="' + (drop ? 'animation-delay:' + (300 + gi * 90) + 'ms;' : '') + 'background:' + ripeColor(s.ripeness) + ';color:' + ripeInk(s.ripeness) + '">' + s.taste.toFixed(1) + (g.n > 1 ? '<i>×' + g.n + '</i>' : '') + '</span>' });
      L.marker([g.lat / g.n, g.lng / g.n], { icon: icon, keyboard: false, zIndexOffset: Math.round(s.taste * 10) })
        .on('click', function (e) {
          L.DomEvent.stopPropagation(e);
          var one = g.items.length === 1 ? g.items[0] : null;
          if (!one && map.getZoom() < 15) { map.flyTo([g.lat / g.n, g.lng / g.n], Math.min(map.getZoom() + 3, 15), { duration: .6 }); return; }
          var first = g.items[0];
          card(retailers[first.retailer_id] || t('place'), first.city || '', s);
        }).addTo(pills);
    });
  }

  function storeStyle(loc) {
    var on = picked === loc.id;
    return { radius: on ? 8 : 4.5, weight: on ? 3 : 1.5, color: on ? '#FFFFFF' : '#0D1526', fillColor: on ? '#F5C800' : '#C5CCDB', fillOpacity: 1 };
  }
  function drawStores(rows) {
    rows.forEach(function (loc) {
      if (seen[loc.id]) return; seen[loc.id] = 1;
      var m = L.circleMarker([loc.lat, loc.lng], storeStyle(loc)); m.loc = loc;
      m.on('click', function (e) {
        L.DomEvent.stopPropagation(e); picked = loc.id;
        stores.eachLayer(function (x) { x.setStyle(storeStyle(x.loc)); }); m.bringToFront();
        var c = chain[loc.retailer_id];
        card(retailers[loc.retailer_id] || '', [loc.address, loc.city].filter(Boolean).join(', '),
             c ? { taste: c.taste / c.n, ripeness: c.ripeness / c.n, n: c.n, chain: true } : null, t('unrated'));
      });
      m.addTo(stores);
    });
  }

  var timer;
  function refresh() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (map.getZoom() < STORES_FROM_ZOOM) { stores.clearLayers(); seen = {}; hint(''); return; }
      var b = map.getBounds(), my = ++reqNo;
      hint(t('loading'));
      get('retailer_locations?select=id,lat,lng,address,city,retailer_id' +
          '&lat=gte.' + b.getSouth().toFixed(5) + '&lat=lte.' + b.getNorth().toFixed(5) +
          '&lng=gte.' + b.getWest().toFixed(5) + '&lng=lte.' + b.getEast().toFixed(5) + '&limit=' + MAX_STORES)
        .then(function (rows) { if (my !== reqNo) return; if (Object.keys(seen).length > 3000) { stores.clearLayers(); seen = {}; } drawStores(rows); hint(''); })
        .catch(function () { if (my === reqNo) hint(t('err')); });
    }, 250);
  }

  function nearMe() {
    if (!navigator.geolocation) { hint(t('denied')); return; }
    elNear.disabled = true;
    navigator.geolocation.getCurrentPosition(function (p) {
      elNear.disabled = false;
      var at = [p.coords.latitude, p.coords.longitude];
      if (youDot) youDot.remove();
      youDot = L.circleMarker(at, { radius: 7, weight: 3, color: '#FFFFFF', fillColor: '#3B82F6', fillOpacity: 1, interactive: false }).addTo(map);
      map.flyTo(at, 15, { duration: .8 });
    }, function () { elNear.disabled = false; hint(t('denied')); setTimeout(function () { hint(''); }, 4000); }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 });
  }

  function start() {
    if (started) return; started = true;
    loadLeaflet().then(function () {
      map = L.map(elMap, { preferCanvas: true, zoomControl: false, scrollWheelZoom: false, minZoom: 3, maxZoom: 18, zoomSnap: .5 });
      map.fitBounds(EUROPE, { padding: [8, 8] });
      L.control.zoom({ position: 'bottomright' }).addTo(map);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a>' }).addTo(map);
      stores = L.layerGroup().addTo(map);
      pills = L.layerGroup().addTo(map);
      map.on('zoomend', drawPills);
      map.on('moveend', refresh);
      map.on('click', closeCard);
      elMap.addEventListener('click', function () { map.scrollWheelZoom.enable(); });
      elNear.onclick = nearMe;
      return Promise.all([
        get('retailers?select=id,name').then(function (rows) { rows.forEach(function (r) { retailers[r.id] = r.name; }); }),
        get('rpc/site_map_points').then(function (rows) {
          points = rows.map(function (r) { return { lat: +r.lat, lng: +r.lng, retailer_id: r.retailer_id, city: r.city, n: +r.n, taste: +r.taste, ripeness: +r.ripeness }; });
          points.forEach(function (p) { if (!p.retailer_id) return; var c = chain[p.retailer_id] || (chain[p.retailer_id] = { n: 0, taste: 0, ripeness: 0 }); c.n += p.n; c.taste += p.taste * p.n; c.ripeness += p.ripeness * p.n; });
        })
      ]);
    }).then(function () { drawPills(); refresh(); }).catch(function () { hint(t('err')); });
  }

  /* Leaflet and the first tiles load only when the section is about to scroll into view. */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: '600px 0px' });
    io.observe(root);
  } else start();

  new MutationObserver(function () { if (!elCard.hidden) closeCard(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
