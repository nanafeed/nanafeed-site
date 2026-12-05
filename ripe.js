/* nanafeed.io ripeness meter: the visitor picks or shoots a banana photo, it is shrunk in the
   browser (max 1024 px, JPEG) and sent once to our site-ripeness function, which asks the same
   AI the app uses. Nothing is stored except the time and the result, for the daily budget. */
(function () {
  var root = document.getElementById('ripe-box');
  if (!root) return;
  var FN = 'https://dmjjvialipouthauhtgd.supabase.co/functions/v1/site-ripeness';
  var HIT = 'https://dmjjvialipouthauhtgd.supabase.co/functions/v1/site-hit';
  var COLORS = ['#5BB04A', '#B5CC3A', '#F5C800', '#F0862C', '#8A4A1C'];
  var T = {
    en: {
      pick: 'Check my banana', again: 'Check another one', busy: 'Looking at the peel…',
      names: ['Green', 'Almost ripe', 'Ripe', 'Very ripe', 'Overripe'],
      tips: ['Give it 4–5 days on the counter.', 'Two or three more days.', 'Tomorrow or the day after. Perfect for the week.', 'Eat it today. Peak sweetness.', 'Time for banana bread.'],
      no: 'That doesn’t look like a banana to us. Try a photo where the banana fills the frame.',
      full: 'The meter is resting, too many bananas today. Try again later, or check it in the app.',
      err: 'Something went wrong. Try another photo.',
      cta: 'Rate it in the app', note: 'Your photo is only used for this check and is not saved.'
    },
    uk: {
      pick: 'Перевірити мій банан', again: 'Перевірити ще один', busy: 'Роздивляюсь шкірку…',
      names: ['Зелений', 'Майже стиглий', 'Стиглий', 'Дуже стиглий', 'Перестиглий'],
      tips: ['Дай йому 4–5 днів полежати.', 'Ще два-три дні.', 'Завтра-післязавтра. Ідеально на тиждень.', 'Їж сьогодні. Пік солодкості.', 'Час для бананового хліба.'],
      no: 'Схоже, це не банан. Спробуй фото, де банан займає весь кадр.',
      full: 'Стигломір відпочиває: сьогодні забагато бананів. Спробуй пізніше або перевір у застосунку.',
      err: 'Щось пішло не так. Спробуй інше фото.',
      cta: 'Оцінити у застосунку', note: 'Фото потрібне тільки для цієї перевірки і не зберігається.'
    },
    de: {
      pick: 'Meine Banane prüfen', again: 'Noch eine prüfen', busy: 'Ich schaue mir die Schale an…',
      names: ['Grün', 'Fast reif', 'Reif', 'Sehr reif', 'Überreif'],
      tips: ['Gib ihr 4–5 Tage auf der Arbeitsplatte.', 'Noch zwei, drei Tage.', 'Morgen oder übermorgen. Perfekt für die Woche.', 'Heute essen. Am süßesten.', 'Zeit für Bananenbrot.'],
      no: 'Das sieht für uns nicht nach einer Banane aus. Versuch ein Foto, auf dem die Banane das Bild füllt.',
      full: 'Der Reifemesser macht Pause, heute waren es zu viele Bananen. Versuch es später oder prüf sie in der App.',
      err: 'Etwas ist schiefgelaufen. Versuch ein anderes Foto.',
      cta: 'In der App bewerten', note: 'Dein Foto wird nur für diese Prüfung genutzt und nicht gespeichert.'
    },
    es: {
      pick: 'Comprobar mi plátano', again: 'Comprobar otro', busy: 'Mirando la piel…',
      names: ['Verde', 'Casi maduro', 'Maduro', 'Muy maduro', 'Pasado'],
      tips: ['Déjalo 4–5 días en la encimera.', 'Dos o tres días más.', 'Mañana o pasado. Perfecto para la semana.', 'Cómelo hoy. En su punto más dulce.', 'Hora de hacer bizcocho de plátano.'],
      no: 'Eso no nos parece un plátano. Prueba con una foto donde el plátano llene el encuadre.',
      full: 'El medidor está descansando: hoy ha habido demasiados plátanos. Prueba más tarde o compruébalo en la app.',
      err: 'Algo ha fallado. Prueba con otra foto.',
      cta: 'Puntúalo en la app', note: 'Tu foto solo se usa para esta comprobación y no se guarda.'
    },
    pl: {
      pick: 'Sprawdź mojego banana', again: 'Sprawdź kolejnego', busy: 'Oglądam skórkę…',
      names: ['Zielony', 'Prawie dojrzały', 'Dojrzały', 'Bardzo dojrzały', 'Przejrzały'],
      tips: ['Daj mu 4–5 dni poleżeć.', 'Jeszcze dwa, trzy dni.', 'Jutro albo pojutrze. Idealny na cały tydzień.', 'Zjedz dziś. Najsłodszy moment.', 'Czas na chlebek bananowy.'],
      no: 'To nie wygląda nam na banana. Spróbuj zdjęcia, na którym banan wypełnia kadr.',
      full: 'Miernik odpoczywa, dziś było za dużo bananów. Spróbuj później albo sprawdź w aplikacji.',
      err: 'Coś poszło nie tak. Spróbuj innego zdjęcia.',
      cta: 'Oceń w aplikacji', note: 'Twoje zdjęcie służy tylko do tego sprawdzenia i nie jest zapisywane.'
    }
  };
  function t(k) { return (T[document.documentElement.lang] || T.en)[k]; }

  var input = root.querySelector('input[type=file]');
  var out = root.querySelector('.r-out');
  var btn = root.querySelector('.r-pick');
  function label() { btn.querySelector('span').textContent = out.innerHTML ? t('again') : t('pick'); root.querySelector('.r-note').textContent = t('note'); }
  label();
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function shrink(file) {
    return new Promise(function (ok, bad) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        ok({ b64: c.toDataURL('image/jpeg', .82).split(',')[1], preview: c.toDataURL('image/jpeg', .7) });
      };
      im.onerror = bad; im.src = url;
    });
  }

  function show(preview, html, cls) {
    out.className = 'r-out ' + (cls || '');
    out.innerHTML = '<figure class="r-ph"><img alt="" src="' + preview + '"><span class="r-scan"></span></figure><div class="r-res">' + html + '</div>';
    label();
  }

  input.onchange = function () {
    var f = input.files && input.files[0]; input.value = '';
    if (!f) return;
    shrink(f).then(function (img) {
      show(img.preview, '<p class="r-busy">' + t('busy') + '</p>', 'busy');
      try { navigator.sendBeacon(HIT, JSON.stringify({ event: 'ripe_check', page: location.pathname })); } catch (e) {}
      return fetch(FN, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image: img.b64 }) })
        .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
        .then(function (x) {
          if (x.s === 429) return show(img.preview, '<p class="r-msg">' + t('full') + '</p>');
          if (x.s !== 200) return show(img.preview, '<p class="r-msg">' + t('err') + '</p>');
          if (!x.j.isBanana || !x.j.ripeness) return show(img.preview, '<p class="r-msg">' + t('no') + '</p>');
          var r = x.j.ripeness;
          show(img.preview,
            '<div class="r-meter">' + COLORS.map(function (c, k) { return '<i style="--c:' + c + '"' + (k + 1 === r ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
            '<p class="r-name" style="color:' + COLORS[r - 1] + '">' + t('names')[r - 1] + '</p>' +
            '<p class="r-tip">' + t('tips')[r - 1] + '</p>' +
            '<a class="g-btn r-cta" href="/get?utm_source=site&utm_medium=ripeness&utm_campaign=site">' + t('cta') + '</a>', 'done');
        });
    }).catch(function () { out.className = 'r-out'; out.innerHTML = '<p class="r-msg">' + t('err') + '</p>'; label(); });
  };
})();
