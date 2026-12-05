/* nanafeed.io effects. Transform and opacity only; everything stops under reduced motion.
   1. live ratings: real ratings from the map pop up over the hero phone like notifications
   2. a banana rides the scroll bar and ripens from green to brown on the way down
   3. torn app stickers slap onto section headings as they come into view
   4. the hero phone tilts with the finger (touch) and a glare sweeps across its glass
   5. section headings rise word by word
   6. a shine runs over the store buttons every few seconds */
(function () {
  var html = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var API = 'https://dmjjvialipouthauhtgd.supabase.co/rest/v1/';
  var KEY = 'sb_publishable_k2-yC7vAlWVU0QhOGAwHtA_Ihncnbln';
  function lang() { return RIPE[html.lang] ? html.lang : 'en'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(p) { return fetch(API + p, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  var RIPE = { en: ['', 'green', 'almost ripe', 'ripe', 'very ripe', 'overripe'], uk: ['', 'зелений', 'майже стиглий', 'стиглий', 'дуже стиглий', 'перестиглий'],
    de: ['', 'grün', 'fast reif', 'reif', 'sehr reif', 'überreif'], es: ['', 'verde', 'casi maduro', 'maduro', 'muy maduro', 'pasado'],
    pl: ['', 'zielony', 'prawie dojrzały', 'dojrzały', 'bardzo dojrzały', 'przejrzały'] };
  function ripeColor(r) { return r < 2.5 ? '#4CAF50' : r < 3.5 ? '#F5C800' : r < 4.5 ? '#F0792B' : '#8A4A1C'; }
  function ripeInk(r) { return r >= 2.5 && r < 3.5 ? '#0D1526' : '#FFFFFF'; }

  /* ---------- 1. live ratings over the hero phone ---------- */
  var phone = document.querySelector('.hero .phone');
  if (phone) {
    var lane = document.createElement('div');
    lane.className = 'fx-toasts';
    lane.setAttribute('aria-hidden', 'true');
    phone.appendChild(lane);
    Promise.all([get('retailers?select=id,name'), get('rpc/site_map_points')]).then(function (res) {
      var names = {}; res[0].forEach(function (r) { names[r.id] = r.name; });
      var pts = res[1].filter(function (p) { return names[p.retailer_id]; });
      if (!pts.length) return;
      for (var k = pts.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)); var x = pts[k]; pts[k] = pts[j]; pts[j] = x; }
      var n = 0;
      function show() {
        if (document.hidden) return setTimeout(show, 1500);
        var p = pts[n++ % pts.length], r = +p.ripeness, s = +p.taste;
        var t = document.createElement('div');
        t.className = 'fx-toast';
        t.innerHTML = '<b style="background:' + ripeColor(r) + ';color:' + ripeInk(r) + '">' + s.toFixed(1) + '</b>' +
          '<span><strong>' + esc(names[p.retailer_id]) + '</strong><em>' + esc(p.city || '') + (p.city ? ' · ' : '') + RIPE[lang()][Math.max(1, Math.min(5, Math.round(r)))] + '</em></span>';
        lane.appendChild(t);
        while (lane.children.length > 2) lane.removeChild(lane.firstChild);
        setTimeout(function () { t.classList.add('out'); }, 3600);
        setTimeout(show, 2600);
      }
      setTimeout(show, 1200);
    }).catch(function () {});
  }

  /* ---------- 2. a ripening banana on the scroll bar ---------- */
  var rider = document.createElement('div');
  rider.className = 'fx-rider';
  rider.setAttribute('aria-hidden', 'true');
  rider.innerHTML = '<svg viewBox="0 0 64 40" width="48" height="30"><path class="fx-peel" d="M3 8C9 32 46 38 61 12c2-4-2-6-4-3C45 19 21 18 9 4 7 1 2 3 3 8z"/><path d="M12 13c10 10 28 13 42 5" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2.4" stroke-linecap="round"/><path d="M58 11l4-5" stroke="#4A3218" stroke-width="3.2" stroke-linecap="round"/><path d="M3.5 8.5l-1.5-1" stroke="#4A3218" stroke-width="2.6" stroke-linecap="round"/><path class="fx-spots" d="M20 22h.1M31 26h.1M42 25h.1M26 18h.1M37 21h.1" stroke="#4A3218" stroke-width="3" stroke-linecap="round"/></svg>';
  document.body.appendChild(rider);
  var peel = rider.querySelector('.fx-peel'), spots = rider.querySelector('.fx-spots');
  var STOPS = [[0, [123, 164, 40]], [.45, [242, 194, 0]], [.75, [240, 134, 44]], [1, [139, 90, 43]]];
  function mix(k) {
    for (var s = 1; s < STOPS.length; s++) if (k <= STOPS[s][0]) {
      var a = STOPS[s - 1], b = STOPS[s], f = (k - a[0]) / (b[0] - a[0]);
      return 'rgb(' + a[1].map(function (v, i) { return Math.round(v + (b[1][i] - v) * f); }).join(',') + ')';
    }
    return 'rgb(139,90,43)';
  }
  var lastK = -1, queued = false;
  function onScroll() {
    if (queued) return; queued = true;
    requestAnimationFrame(function () {
      queued = false;
      var se = document.scrollingElement || html, max = se.scrollHeight - innerHeight;
      var k = max > 0 ? Math.min(1, Math.max(0, se.scrollTop / max)) : 0;
      if (Math.abs(k - lastK) < .001) return;
      lastK = k;
      rider.style.transform = 'translateX(' + (k * (innerWidth - 54)).toFixed(1) + 'px) rotate(' + (Math.sin(k * 40) * 8).toFixed(1) + 'deg)';
      peel.style.fill = mix(k);
      spots.style.opacity = k > .6 ? Math.min(1, (k - .6) * 3) : 0;
      rider.classList.toggle('on', k > .01);
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- 3. stickers slap onto headings ---------- */
  var STICK = { map: { en: 'LIVE', uk: 'НАЖИВО', de: 'LIVE', es: 'EN VIVO', pl: 'NA ŻYWO' }, game: { en: 'NEW', uk: 'НОВЕ', de: 'NEU', es: 'NUEVO', pl: 'NOWOŚĆ' },
    ripe: { en: 'AI', uk: 'ШІ', de: 'KI', es: 'IA', pl: 'AI' }, get: { en: 'FREE', uk: 'БЕЗКОШТОВНО', de: 'GRATIS', es: 'GRATIS', pl: 'ZA DARMO' } };
  /* ---------- 5. headings rise word by word ---------- */
  function split(h) {
    var text = h.textContent; h.textContent = '';
    text.split(/(\s+)/).forEach(function (part, i) {
      if (!part) return;
      if (!part.trim()) { h.appendChild(document.createTextNode(part)); return; }
      var m = document.createElement('span'); m.className = 'fw';
      var s = document.createElement('span'); s.textContent = part; s.style.transitionDelay = (i * 30) + 'ms';
      m.appendChild(s); h.appendChild(m);
    });
  }
  function dress() {
    document.querySelectorAll('section h2').forEach(function (h) {
      if (h.closest('.story')) return;
      if (!h.querySelector('.fw')) split(h);
      var sec = h.closest('section'), st = sec && STICK[sec.id];
      if (st) {
        var b = h.querySelector('.fx-stick');
        if (!b) { b = document.createElement('span'); b.className = 'badge fx-stick'; b.setAttribute('aria-hidden', 'true'); h.appendChild(document.createTextNode(' ')); h.appendChild(b); }
        b.textContent = st[lang()];
      }
    });
  }
  dress();
  new MutationObserver(function () { setTimeout(dress, 0); }).observe(html, { attributes: true, attributeFilter: ['lang'] });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('fx-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('section h2').forEach(function (h) { if (!h.closest('.story')) io.observe(h); });

  /* ---------- 4. phone tilts with the finger, glare sweeps the glass ---------- */
  if (phone) {
    var glare = document.createElement('i'); glare.className = 'fx-glare'; phone.appendChild(glare);
    if (!matchMedia('(hover: hover)').matches) {
      phone.addEventListener('touchmove', function (e) {
        var t = e.touches[0], r = phone.getBoundingClientRect();
        phone.style.setProperty('--ry', (((t.clientX - r.left) / r.width - .5) * 16).toFixed(1) + 'deg');
        phone.style.setProperty('--rx', ((.5 - (t.clientY - r.top) / r.height) * 16).toFixed(1) + 'deg');
      }, { passive: true });
      phone.addEventListener('touchend', function () { phone.style.setProperty('--ry', '0deg'); phone.style.setProperty('--rx', '0deg'); });
      /* no hover on phones: a slow sway on scroll so the frame never sits dead still */
      addEventListener('scroll', function () {
        var r = phone.getBoundingClientRect(), k = (r.top + r.height / 2) / innerHeight - .5;
        phone.style.setProperty('--ry', (k * -10).toFixed(1) + 'deg');
      }, { passive: true });
    }
  }

  /* ---------- 6. shine over the store buttons ---------- */
  document.querySelectorAll('.appstore,.googleplay').forEach(function (a, i) {
    a.classList.add('fx-shine'); a.style.setProperty('--sd', (i % 2) * .35 + 's');
  });
})();
