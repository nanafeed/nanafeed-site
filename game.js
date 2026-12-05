/* nanafeed.io "Guess the ripeness". Five real banana photos a week (the same five for
   everyone, new set every Monday), tap how ripe you think each one is, then the real answer.
   Photos are nanafeed posts of the founder's and Kateryna's own accounts. The only thing kept on the device
   is this week's score (localStorage, per browser). The taste poll at the end sends one
   anonymous vote to our counter; results are shown only once the counter answers. */
(function () {
  var root = document.getElementById('nfgame');
  if (!root) return;

  var API = 'https://dmjjvialipouthauhtgd.supabase.co/rest/v1/';
  var HIT = 'https://dmjjvialipouthauhtgd.supabase.co/functions/v1/site-hit';
  var KEY = 'sb_publishable_k2-yC7vAlWVU0QhOGAwHtA_Ihncnbln';
  /* founder's account plus Kateryna's two accounts (sof_shyk, nanakate), with their consent */
  var OWNERS = '95e0cb8f-d4a7-4b3d-8e79-0bb0165b1616,70f44f11-438e-4e74-9e9b-3ea6171e7ad4,9f9d0962-c7b0-4a35-b950-f7496b235244';
  var ROUNDS = 5;
  var COLORS = ['#5BB04A', '#B5CC3A', '#F5C800', '#F0862C', '#8A4A1C'];
  var INK = ['#fff', '#0F1A4D', '#0F1A4D', '#fff', '#fff'];
  var ORIGINS = ['ec', 'co', 'cr', 'pa', 'ic', 'any'];

  var T = {
    en: {
      start: 'Play', sub: '5 bananas · 30 seconds', round: 'Banana', of: 'of', q: 'How ripe is it?',
      ripe: ['Green', 'Almost', 'Ripe', 'Very ripe', 'Overripe'],
      hit: 'Spot on!', near: 'Close', miss: 'Nope', real: 'Real ripeness',
      next: 'Next banana', finish: 'See my score',
      ranks: ['Have you ever seen a banana?', 'You buy by eye', 'You know the shelf', 'Banana sommelier'],
      score: 'points out of 10', again: 'Play again', share: 'Share my score', copied: 'Link copied',
      shareText: function (s, r) { return 'I scored ' + s + '/10 in Guess the ripeness: “' + r + '”. Can you beat me?'; }, cardScore: 'points out of 10', cardGame: 'Guess the ripeness', newIn: 'New bananas in', days: ['day', 'days'], today: 'New bananas on Monday',
      cta: 'Rate your own banana in the app', played: 'Your score this week',
      poll: 'Which banana tastes best to you?', thanks: 'Thanks! Your vote is counted.', votes: ['vote', 'votes'],
      orig: { ec: 'Ecuador', co: 'Colombia', cr: 'Costa Rica', pa: 'Panama', ic: 'Canary Islands', any: 'Any yellow one' },
      err: 'The bananas did not load. Try again in a minute.'
    },
    uk: {
      start: 'Грати', sub: '5 бананів · 30 секунд', round: 'Банан', of: 'з', q: 'Наскільки він стиглий?',
      ripe: ['Зелений', 'Майже', 'Стиглий', 'Дуже стиглий', 'Перестиглий'],
      hit: 'Влучно!', near: 'Майже', miss: 'Мимо', real: 'Насправді',
      next: 'Наступний банан', finish: 'Мій результат',
      ranks: ['Ти точно бачив банан?', 'Купуєш на око', 'Знаєш полицю', 'Банановий сомельє'],
      score: 'балів з 10', again: 'Зіграти ще', share: 'Поділитись результатом', copied: 'Посилання скопійовано',
      shareText: function (s, r) { return 'Я набрав ' + s + '/10 у грі «Вгадай стиглість»: «' + r + '». Спробуй обійти!'; }, cardScore: 'балів з 10', cardGame: 'Вгадай стиглість', newIn: 'Нові банани через', days: ['день', 'дні', 'днів'], today: 'Нові банани в понеділок',
      cta: 'Оціни свій банан у застосунку', played: 'Твій результат цього тижня',
      poll: 'А який банан тобі найсмачніший?', thanks: 'Дякую! Голос зараховано.', votes: ['голос', 'голоси', 'голосів'],
      orig: { ec: 'Еквадор', co: 'Колумбія', cr: 'Коста-Ріка', pa: 'Панама', ic: 'Канари', any: 'Будь-який жовтий' },
      err: 'Банани не завантажились. Спробуй за хвилину.'
    },
    de: {
      start: 'Spielen', sub: '5 Bananen · 30 Sekunden', round: 'Banane', of: 'von', q: 'Wie reif ist sie?',
      ripe: ['Grün', 'Fast', 'Reif', 'Sehr reif', 'Überreif'],
      hit: 'Volltreffer!', near: 'Knapp', miss: 'Daneben', real: 'Tatsächlich',
      next: 'Nächste Banane', finish: 'Mein Ergebnis',
      ranks: ['Schon mal eine Banane gesehen?', 'Du kaufst nach Augenmaß', 'Du kennst das Regal', 'Bananen-Sommelier'],
      score: 'Punkte von 10', again: 'Nochmal spielen', share: 'Ergebnis teilen', copied: 'Link kopiert',
      shareText: function (s, r) { return 'Ich habe ' + s + '/10 bei „Errate die Reife“ geschafft: „' + r + '“. Schaffst du mehr?'; }, cardScore: 'Punkte von 10', cardGame: 'Errate die Reife', newIn: 'Neue Bananen in', days: ['Tag', 'Tagen'], today: 'Neue Bananen am Montag',
      cta: 'Bewerte deine Banane in der App', played: 'Dein Ergebnis diese Woche',
      poll: 'Welche Banane schmeckt dir am besten?', thanks: 'Danke! Deine Stimme zählt.', votes: ['Stimme', 'Stimmen'],
      orig: { ec: 'Ecuador', co: 'Kolumbien', cr: 'Costa Rica', pa: 'Panama', ic: 'Kanaren', any: 'Hauptsache gelb' },
      err: 'Die Bananen haben nicht geladen. Versuch es in einer Minute.'
    },
    es: {
      start: 'Jugar', sub: '5 plátanos · 30 segundos', round: 'Plátano', of: 'de', q: '¿Cómo de maduro está?',
      ripe: ['Verde', 'Casi', 'Maduro', 'Muy maduro', 'Pasado'],
      hit: '¡Clavado!', near: 'Casi', miss: 'Fallo', real: 'En realidad',
      next: 'Siguiente plátano', finish: 'Ver mi nota',
      ranks: ['¿Has visto alguna vez un plátano?', 'Compras a ojo', 'Conoces el lineal', 'Sumiller de plátanos'],
      score: 'puntos de 10', again: 'Jugar otra vez', share: 'Compartir mi nota', copied: 'Enlace copiado',
      shareText: function (s, r) { return 'He sacado ' + s + '/10 en «Adivina la madurez»: «' + r + '». ¿Me superas?'; }, cardScore: 'puntos de 10', cardGame: 'Adivina la madurez', newIn: 'Plátanos nuevos en', days: ['día', 'días'], today: 'Plátanos nuevos el lunes',
      cta: 'Puntúa tu plátano en la app', played: 'Tu nota de esta semana',
      poll: '¿Qué plátano te sabe mejor?', thanks: '¡Gracias! Tu voto cuenta.', votes: ['voto', 'votos'],
      orig: { ec: 'Ecuador', co: 'Colombia', cr: 'Costa Rica', pa: 'Panamá', ic: 'Canarias', any: 'Cualquiera amarillo' },
      err: 'Los plátanos no se han cargado. Prueba en un minuto.'
    },
    pl: {
      start: 'Graj', sub: '5 bananów · 30 sekund', round: 'Banan', of: 'z', q: 'Jak bardzo jest dojrzały?',
      ripe: ['Zielony', 'Prawie', 'Dojrzały', 'Bardzo dojrzały', 'Przejrzały'],
      hit: 'Trafione!', near: 'Blisko', miss: 'Pudło', real: 'Naprawdę',
      next: 'Następny banan', finish: 'Mój wynik',
      ranks: ['Widziałeś kiedyś banana?', 'Kupujesz na oko', 'Znasz półkę', 'Bananowy sommelier'],
      score: 'punktów z 10', again: 'Zagraj jeszcze raz', share: 'Udostępnij wynik', copied: 'Link skopiowany',
      shareText: function (s, r) { return 'Mam ' + s + '/10 w grze „Zgadnij dojrzałość”: „' + r + '”. Pobijesz mnie?'; }, cardScore: 'punktów z 10', cardGame: 'Zgadnij dojrzałość', newIn: 'Nowe banany za', days: ['dzień', 'dni', 'dni'], today: 'Nowe banany w poniedziałek',
      cta: 'Oceń swojego banana w aplikacji', played: 'Twój wynik w tym tygodniu',
      poll: 'Który banan smakuje ci najbardziej?', thanks: 'Dzięki! Twój głos się liczy.', votes: ['głos', 'głosy', 'głosów'],
      orig: { ec: 'Ekwador', co: 'Kolumbia', cr: 'Kostaryka', pa: 'Panama', ic: 'Wyspy Kanaryjskie', any: 'Byle żółty' },
      err: 'Banany się nie załadowały. Spróbuj za minutę.'
    }
  };
  var CUK = { 'Ecuador': 'Еквадор', 'Colombia': 'Колумбія', 'Costa Rica': 'Коста-Ріка', 'Panama': 'Панама', 'Canary Islands': 'Канари', 'Guatemala': 'Гватемала', 'Peru': 'Перу', 'Spain': 'Іспанія', 'Dominican Republic': 'Домінікана', 'Honduras': 'Гондурас', 'Mexico': 'Мексика' };
  var CTR = {
    de: { 'Colombia': 'Kolumbien', 'Canary Islands': 'Kanaren', 'Peru': 'Peru', 'Spain': 'Spanien', 'Dominican Republic': 'Dominikanische Republik', 'Mexico': 'Mexiko' },
    es: { 'Panama': 'Panamá', 'Canary Islands': 'Canarias', 'Peru': 'Perú', 'Spain': 'España', 'Dominican Republic': 'República Dominicana', 'Mexico': 'México' },
    pl: { 'Ecuador': 'Ekwador', 'Colombia': 'Kolumbia', 'Costa Rica': 'Kostaryka', 'Canary Islands': 'Wyspy Kanaryjskie', 'Guatemala': 'Gwatemala', 'Spain': 'Hiszpania', 'Dominican Republic': 'Dominikana', 'Honduras': 'Honduras', 'Mexico': 'Meksyk' }
  };
  function country(c) { var L = lang(), m = L === 'uk' ? CUK : CTR[L]; return m && m[c] ? m[c] : c; }
  function lang() { return T[document.documentElement.lang] ? document.documentElement.lang : 'en'; }
  function t(k) { return T[lang()][k]; }
  function plural(n, f) {
    if (lang() !== 'uk' && lang() !== 'pl') return n + ' ' + (n === 1 ? f[0] : f[1]);
    var a = n % 10, b = n % 100;
    return n + ' ' + (a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ISO week: everyone gets the same five bananas from Monday to Sunday */
  function weekKey(d) {
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - day);
    var y = d.getUTCFullYear(), w = Math.ceil(((d - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
    return y * 100 + w;
  }
  function daysToMonday() { var d = new Date().getDay(); return d === 1 ? 7 : (8 - d) % 7 || 7; }
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  var WEEK = weekKey(new Date());
  var store = {
    get: function () { try { var v = JSON.parse(localStorage.getItem('nf_game') || 'null'); return v && v.week === WEEK ? v : null; } catch (e) { return null; } },
    set: function (v) { try { localStorage.setItem('nf_game', JSON.stringify(v)); } catch (e) {} }
  };
  function hit(event, extra) {
    try { var b = JSON.stringify(Object.assign({ event: event, page: location.pathname, device: '', visit: '' }, extra || {})); navigator.sendBeacon ? navigator.sendBeacon(HIT, b) : fetch(HIT, { method: 'POST', body: b, keepalive: true }); } catch (e) {}
  }

  var stage = root.querySelector('.g-stage');
  var set = [], i = 0, total = 0, picks = [], busy = false, voted = null;

  function load() {
    return fetch(API + 'posts?select=id,photo_url,ripeness,brand,origin_country&user_id=in.(' + OWNERS + ')' +
                 '&photo_url=not.is.null&ripeness=not.is.null&order=id', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (rows) {
        var r = rng(WEEK), pool = rows.slice();
        for (var k = pool.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)); var x = pool[k]; pool[k] = pool[j]; pool[j] = x; }
        /* most photos are "ripe" or "very ripe": take one of each ripeness first, so a week
           is never five of the same answer, then fill up and shuffle the order again */
        var seen = {}, pick = [], rest = [];
        pool.forEach(function (p) { if (!seen[p.ripeness]) { seen[p.ripeness] = 1; pick.push(p); } else rest.push(p); });
        set = pick.concat(rest).slice(0, ROUNDS);
        for (var m = set.length - 1; m > 0; m--) { var n = Math.floor(r() * (m + 1)); var y = set[m]; set[m] = set[n]; set[n] = y; }
        set.forEach(function (p) { var im = new Image(); im.src = p.photo_url; });
      });
  }

  /* ---------- screens ---------- */
  function intro() {
    var prev = store.get();
    stage.innerHTML =
      '<div class="g-intro">' +
        '<div class="g-fan">' + [0, 1, 2].map(function (k) { return '<span style="--k:' + k + '"><img alt="" src="' + esc(set[k] && set[k].photo_url) + '"></span>'; }).join('') + '</div>' +
        '<p class="g-sub">' + t('sub') + '</p>' +
        (prev ? '<p class="g-prev">' + t('played') + ': <b>' + prev.score + '/10</b></p>' : '') +
        '<button type="button" class="g-btn g-go">' + (prev ? t('again') : t('start')) + '</button>' +
      '</div>';
    stage.querySelector('.g-go').onclick = function () { i = 0; total = 0; picks = []; hit('game_start'); round(); };
  }

  function round() {
    var p = set[i];
    busy = false;
    stage.innerHTML =
      '<div class="g-top"><span class="g-count">' + t('round') + ' <b>' + (i + 1) + '</b> ' + t('of') + ' ' + ROUNDS + '</span>' +
        '<span class="g-pts"><b>' + total + '</b>/10</span></div>' +
      '<div class="g-bar"><i style="width:' + (i / ROUNDS * 100) + '%"></i></div>' +
      '<figure class="g-photo"><img alt="" src="' + esc(p.photo_url) + '"><figcaption class="g-tag">' + esc(p.brand || '') + '</figcaption><span class="g-pop" hidden></span></figure>' +
      '<p class="g-q">' + t('q') + '</p>' +
      '<div class="g-scale">' + t('ripe').map(function (name, k) {
        return '<button type="button" class="g-chip" data-v="' + (k + 1) + '" style="--c:' + COLORS[k] + ';--ink:' + INK[k] + ';--d:' + k * 40 + 'ms"><i></i><span>' + name + '</span></button>';
      }).join('') + '</div>' +
      '<div class="g-after"></div>';
    stage.querySelectorAll('.g-chip').forEach(function (b) { b.onclick = function () { answer(+b.getAttribute('data-v'), b); }; });
  }

  function answer(v, btn) {
    if (busy) return; busy = true;
    var p = set[i], real = p.ripeness, d = Math.abs(v - real), pts = d === 0 ? 2 : d === 1 ? 1 : 0;
    total += pts; picks.push(pts);
    stage.classList.add('g-done');
    stage.querySelectorAll('.g-chip').forEach(function (b) {
      var bv = +b.getAttribute('data-v');
      b.disabled = true;
      b.classList.toggle('is-real', bv === real);
      b.classList.toggle('is-pick', bv === v && bv !== real);
      b.classList.toggle('is-dim', bv !== real && bv !== v);
    });
    var pop = stage.querySelector('.g-pop');
    pop.textContent = pts ? '+' + pts : '0';
    pop.className = 'g-pop ' + (pts === 2 ? 'hit' : pts ? 'near' : 'miss');
    pop.hidden = false;
    var ph = stage.querySelector('.g-photo');
    ph.classList.add(pts === 2 ? 'shake-yes' : pts ? 'shake-mid' : 'shake-no');
    if (pts === 2) burst(ph);
    stage.querySelector('.g-pts b').textContent = total;
    stage.querySelector('.g-bar i').style.width = ((i + 1) / ROUNDS * 100) + '%';
    var last = i === ROUNDS - 1;
    stage.querySelector('.g-after').innerHTML =
      '<p class="g-verdict ' + (pts === 2 ? 'hit' : pts ? 'near' : 'miss') + '">' + (pts === 2 ? t('hit') : pts ? t('near') : t('miss')) +
        ' <span>' + t('real') + ': <b style="color:' + COLORS[real - 1] + '">' + t('ripe')[real - 1].toLowerCase() + '</b>' +
        (p.origin_country ? ' · ' + esc(country(p.origin_country)) : '') + '</span></p>' +
      '<button type="button" class="g-btn g-next">' + (last ? t('finish') : t('next')) + ' →</button>';
    stage.querySelector('.g-next').onclick = function () { stage.classList.remove('g-done'); i++; last ? end() : round(); };
  }

  function rank(s) { return s >= 9 ? 3 : s >= 6 ? 2 : s >= 3 ? 1 : 0; }

  function end() {
    store.set({ week: WEEK, score: total });
    hit('game_end');
    var dleft = daysToMonday();
    stage.innerHTML =
      '<div class="g-end">' +
        '<div class="g-dots">' + picks.map(function (p, k) { return '<span class="p' + p + '" style="--d:' + k * 90 + 'ms"></span>'; }).join('') + '</div>' +
        '<p class="g-big"><b class="g-num">0</b><span>' + t('score') + '</span></p>' +
        '<p class="g-rank">' + t('ranks')[rank(total)] + '</p>' +
        '<p class="g-week">' + (dleft >= 7 ? t('today') : t('newIn') + ' ' + plural(dleft, t('days'))) + '</p>' +
        '<div class="g-acts"><a class="g-btn" href="/get?utm_source=site&utm_medium=game&utm_campaign=guess_ripeness">' + t('cta') + '</a>' +
        '<button type="button" class="g-btn g-ghost g-re">' + t('again') + '</button></div>' +
        '<button type="button" class="g-share"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + t('share') + '</span></button>' +
        poll() +
      '</div>';
    countUp(stage.querySelector('.g-num'), total);
    stage.querySelector('.g-re').onclick = function () { i = 0; total = 0; picks = []; round(); };
    stage.querySelector('.g-share').onclick = function () { share(this); };
    wirePoll();
  }

  /* ---------- share the score: picture card + link (share sheet on phones, copy on desktop) ---------- */
  var SHARE_URL = 'https://nanafeed.io/?utm_source=share&utm_medium=game&utm_campaign=guess_ripeness#game';
  function card(score, rk) {
    return new Promise(function (ok) {
      var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
      var g = c.getContext('2d'), F = getComputedStyle(document.body).fontFamily;
      g.fillStyle = '#0B1220'; g.fillRect(0, 0, 1080, 1350);
      var grd = g.createRadialGradient(540, 420, 40, 540, 420, 700);
      grd.addColorStop(0, 'rgba(245,200,0,.20)'); grd.addColorStop(1, 'rgba(245,200,0,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 1080, 1350);
      g.textAlign = 'center';
      g.fillStyle = '#9AA3B6'; g.font = '500 44px ' + F; g.fillText(t('cardGame'), 540, 190);
      picks.forEach(function (p, k) { g.beginPath(); g.arc(540 + (k - 2) * 70, 270, 20, 0, 7); g.fillStyle = p === 2 ? '#5BB04A' : p ? '#F5C800' : '#FF5FA8'; g.fill(); });
      g.fillStyle = '#F5C800'; g.font = '300 400px ' + F; g.fillText(String(score), 540, 720);
      g.fillStyle = '#9AA3B6'; g.font = '500 44px ' + F; g.fillText(t('cardScore'), 540, 800);
      g.font = '600 64px ' + F; var w = g.measureText(rk).width + 70;
      g.fillStyle = 'rgba(245,200,0,.16)'; g.beginPath(); if (g.roundRect) g.roundRect(540 - w / 2, 870, w, 104, 26); else g.rect(540 - w / 2, 870, w, 104); g.fill();
      g.fillStyle = '#EEF0F5'; g.fillText(rk, 540, 944);
      g.fillStyle = '#EEF0F5'; g.font = '600 56px ' + F; g.fillText('nanafeed.io', 540, 1230);
      c.toBlob(function (b) { ok(b); }, 'image/png');
    });
  }
  function share(btn) {
    var rk = t('ranks')[rank(total)], text = t('shareText')(total, rk);
    hit('game_share');
    var copy = function () {
      var done = function () { btn.querySelector('span').textContent = t('copied'); setTimeout(function () { btn.querySelector('span').textContent = t('share'); }, 2200); };
      if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + SHARE_URL).then(done, done); else done();
    };
    if (!navigator.share) return copy();
    card(total, rk).then(function (blob) {
      var file = blob && typeof File === 'function' ? new File([blob], 'nanafeed-' + total + '-10.png', { type: 'image/png' }) : null;
      var data = { title: 'nanafeed', text: text, url: SHARE_URL };
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) data = { files: [file], text: text + ' ' + SHARE_URL };
      return navigator.share(data);
    }).catch(function () {});
  }

  /* ---------- taste poll ---------- */
  function poll() {
    return '<div class="g-poll"><p class="g-pq">' + t('poll') + '</p><div class="g-opts">' +
      ORIGINS.map(function (o) { return '<button type="button" class="g-opt" data-o="' + o + '"><span class="g-ol">' + t('orig')[o] + '</span><i></i><em></em></button>'; }).join('') +
      '</div><p class="g-pt" hidden></p></div>';
  }
  function wirePoll() {
    stage.querySelectorAll('.g-opt').forEach(function (b) {
      b.onclick = function () {
        if (voted) return;
        voted = b.getAttribute('data-o');
        stage.querySelectorAll('.g-opt').forEach(function (x) { x.disabled = true; x.classList.toggle('mine', x === b); });
        hit('poll_vote', { campaign: voted });
        var pt = stage.querySelector('.g-pt'); pt.textContent = t('thanks'); pt.hidden = false;
        fetch(API + 'rpc/site_poll_results', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
          .then(function (r) { if (!r.ok) throw 0; return r.json(); })
          .then(function (rows) {
            var c = {}, sum = 0;
            rows.forEach(function (r) { c[r.choice] = +r.n; sum += +r.n; });
            if (!sum) return;
            stage.querySelectorAll('.g-opt').forEach(function (x) {
              var n = c[x.getAttribute('data-o')] || 0;
              x.querySelector('i').style.width = Math.round(n / sum * 100) + '%';
              x.querySelector('em').textContent = Math.round(n / sum * 100) + '%';
            });
            stage.querySelector('.g-poll').classList.add('shown');
            pt.textContent = t('thanks') + ' ' + plural(sum, t('votes')) + '.';
          }).catch(function () {});
      };
    });
  }

  /* ---------- small effects ---------- */
  function countUp(el, to) {
    if (!el) return;
    var t0 = performance.now(), dur = 700;
    (function f(now) { var k = Math.min(1, (now - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function burst(box) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (var k = 0; k < 14; k++) {
      var s = document.createElement('span');
      s.className = 'g-spark';
      var a = Math.PI * 2 * k / 14, r = 90 + Math.random() * 70;
      s.style.setProperty('--x', Math.cos(a) * r + 'px');
      s.style.setProperty('--y', Math.sin(a) * r + 'px');
      s.style.background = COLORS[k % 5];
      box.appendChild(s);
      setTimeout(function (n) { n.remove(); }.bind(null, s), 900);
    }
  }

  function start() {
    stage.innerHTML = '<div class="g-load"><span></span><span></span><span></span></div>';
    load().then(intro).catch(function () { stage.innerHTML = '<p class="g-err">' + t('err') + '</p>'; });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: '400px 0px' });
    io.observe(root);
  } else start();

  /* language switch: redraw the current screen in the new language */
  new MutationObserver(function () { if (set.length && !stage.querySelector('.g-chip:disabled')) { if (stage.querySelector('.g-intro')) intro(); else if (stage.querySelector('.g-chip')) round(); } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
