/* nanafeed.io visit counter. No cookies, no storage, no IP: one beacon per page view
   and per store-button tap, written to our own database. "visit" is a random id that
   lives only as long as this page is open, so a view and its tap can be joined. */
(function () {
  var URL_ = 'https://dmjjvialipouthauhtgd.supabase.co/functions/v1/site-hit';
  var q = new URLSearchParams(location.search);
  var ref = '';
  try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
  if (ref === location.hostname) ref = '';
  var source = q.get('utm_source') || (q.get('fbclid') ? 'facebook' : '') || (ref.indexOf('facebook') > -1 || ref.indexOf('instagram') > -1 ? 'facebook' : ref) || 'direct';
  var ua = navigator.userAgent;
  var device = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(ua) ? 'android' : 'desktop';
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var visit = Math.random().toString(36).slice(2, 12);
  var base = { page: location.pathname, source: source, campaign: q.get('utm_campaign') || '', lang: navigator.language || '', tz: tz, device: device, visit: visit };

  function send(event) {
    var body = JSON.stringify(Object.assign({ event: event }, base));
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(URL_, body)) return;
      fetch(URL_, { method: 'POST', body: body, keepalive: true, mode: 'cors' });
    } catch (e) {}
  }
  window.nfTrack = send;

  /* Google Play keeps the referrer, so an install shows up in Play Console under the
     visitor's real source and campaign (the ad's utm tags, or where they came from). */
  var refParts = ['utm_source=' + source, 'utm_medium=' + (q.get('utm_medium') || 'nanafeed.io')];
  if (q.get('utm_campaign')) refParts.push('utm_campaign=' + q.get('utm_campaign'));
  if (q.get('utm_content')) refParts.push('utm_content=' + q.get('utm_content'));
  var playRef = 'referrer=' + encodeURIComponent(refParts.join('&'));
  window.nfPlayRef = playRef;
  function wire() {
    document.querySelectorAll('a[href*="play.google.com/store/apps/details"]').forEach(function (a) {
      if (a.href.indexOf('referrer=') < 0) a.href += '&' + playRef;
      a.addEventListener('click', function () { send('click_android'); });
    });
    document.querySelectorAll('a[href*="apps.apple.com"]').forEach(function (a) {
      a.addEventListener('click', function () { send('click_ios'); });
    });
  }
  send('view');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
