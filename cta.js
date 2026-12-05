/* nanafeed.io install buttons.
   - On an iPhone only the App Store button shows, on Android only Google Play (desktop keeps both and the QR).
   - On phones a slim install bar slides up from the bottom once the first screen is scrolled
     away, and hides again while the closing download section is on screen.
   The bar links to /get, which picks the right store and is counted like every other install tap. */
(function () {
  var html = document.documentElement, ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  if (ios) html.classList.add('os-ios');
  if (android) html.classList.add('os-android');
  if (!ios && !android) return;

  var T = {
    en: { name: 'nanafeed', sub: 'Free · 30 seconds', btn: 'Get the app' },
    uk: { name: 'nanafeed', sub: 'Безкоштовно · 30 секунд', btn: 'Завантажити' },
    de: { name: 'nanafeed', sub: 'Kostenlos · 30 Sekunden', btn: 'Laden' },
    es: { name: 'nanafeed', sub: 'Gratis · 30 segundos', btn: 'Descargar' },
    pl: { name: 'nanafeed', sub: 'Za darmo · 30 sekund', btn: 'Pobierz' }
  };
  function lang() { return T[html.lang] ? html.lang : 'en'; }

  var bar = document.createElement('a');
  bar.className = 'ib';
  bar.href = '/get?utm_source=site&utm_medium=sticky_bar&utm_campaign=site';
  bar.setAttribute('aria-label', 'Download nanafeed');
  function paint() {
    var t = T[lang()];
    bar.innerHTML = '<i class="ib-ic"><img src="img/logo-n.png" alt="" width="26" height="22"></i>' +
      '<span class="ib-tx"><b>' + t.name + '</b><em>' + t.sub + '</em></span><span class="ib-go">' + t.btn + '</span>';
  }
  paint();
  document.body.appendChild(bar);
  new MutationObserver(paint).observe(html, { attributes: true, attributeFilter: ['lang'] });

  var hero = document.querySelector('.hero'), end = document.getElementById('get');
  var pastHero = false, atEnd = false;
  function sync() { bar.classList.toggle('on', pastHero && !atEnd); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { pastHero = !es[0].isIntersecting; sync(); }).observe(hero.querySelector('.cta') || hero);
    if (end) new IntersectionObserver(function (es) { atEnd = es[0].isIntersecting; sync(); }, { threshold: .25 }).observe(end);
  }
})();
