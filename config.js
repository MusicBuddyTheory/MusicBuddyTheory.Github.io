/* Your settings. This file is separate from app.js on purpose: when you update app.js, this file is not touched,
   so your Worker link stays connected. Paste your Cloudflare Worker URL between the quotes (see the README, "Make Mel a real AI chatbot").
   Example: window.MEL_API = 'https://mel-worker.yourname.workers.dev'; */
window.MEL_API = '';

/* Move the Practice tools plate (metronome and tuning tones) to the top, right under the title,
   with the "On the stand" section right below it, above the instrument index and setup guides.
   The side menu is renumbered so Tools is 01. Delete this block to put everything back where it was. */
(function () {
  var tools = document.getElementById('tools'), bench = document.getElementById('bench'), idx = document.querySelector('main .index'), nav = document.querySelector('nav.tabs');
  if (!tools || !idx || !nav) return;
  idx.parentNode.insertBefore(tools, idx);
  if (bench) idx.parentNode.insertBefore(bench, idx);
  var link = nav.querySelector('a[href="#tools"]'), first = nav.querySelector('a:not(.brand)');
  if (link && first && link !== first) nav.insertBefore(link, first);
  [].forEach.call(nav.querySelectorAll('a:not(.brand)'), function (a, i) {
    var n = a.querySelector('i'); if (n) n.textContent = (i < 9 ? '0' : '') + (i + 1);
  });
})();

/* Big picture of Mel (the metronome mascot) in the top section. It is a drawing, not a photo, so it stays
   perfectly sharp at any size and on any screen. Delete this block to remove it. */
(function () {
  var hero = document.querySelector('.hero'), text = hero && hero.firstElementChild;
  if (!text || !document.getElementById('mel-note')) return;
  var st = document.createElement('style');
  st.textContent =
    '.hero > div{position:relative}' +
    '.hero-mel{display:grid;place-items:center;width:min(100%,220px);aspect-ratio:1;margin:34px 0 0;color:var(--blue);background:var(--panel2);border:1px solid var(--blue);border-radius:28px;outline:1px solid var(--rule);outline-offset:6px}' +
    '.hero-mel svg{width:80%;height:80%;display:block}' +
    '@media(min-width:900px){.hero-mel{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:clamp(230px,30vw,320px);margin:0}' +
    '.hero > div > .lede{max-width:min(36em,calc(100% - 340px))}}';
  document.head.appendChild(st);
  var fig = document.createElement('div');
  fig.className = 'hero-mel'; fig.setAttribute('role', 'img'); fig.setAttribute('aria-label', 'Mel, the Music Buddy Theory metronome mascot');
  fig.innerHTML = '<svg viewBox="0 0 128 128" aria-hidden="true" focusable="false"><use href="#mel-note"/></svg>';
  text.appendChild(fig);
})();

/* Valve buttons (valves.css and valves.js). Delete this block to go back to the plain valve blocks. */
(function () {
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'valves.css?v=1'; document.head.appendChild(l);
  function go() { var s = document.createElement('script'); s.src = 'valves.js?v=1'; document.body.appendChild(s); }
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();

/* Visitor counter: shows "Visitors this month" in the footer and starts over every month.
   It works by using a new counter name each month (musicbuddytheory-visits-2026-12, then 2027-01, and so on).
   Each browser is counted once per month. Delete this block to remove the counter. */
(function () {
  var BASE = 'https://countapi.mileshilliard.com/api/v1/';
  var NAME = 'musicbuddytheory-visits-';   /* change this name to start over from zero */
  function run() {
    var foot = document.querySelector('.foot'); if (!foot) return;
    var month = new Date().toISOString().slice(0, 7), key = NAME + month, flag = 'mb-visit-' + month, counted = false, canStore = true;
    try { counted = !!localStorage.getItem(flag); } catch (e) { canStore = false; }
    var hit = canStore && !counted;   /* only add 1 if this browser has not been counted this month */
    fetch(BASE + (hit ? 'hit/' : 'get/') + key)
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        if (hit) { try { localStorage.setItem(flag, '1'); } catch (e) {} }
        var n = parseInt(d.value, 10); if (isNaN(n)) return;
        var p = document.createElement('p');
        p.textContent = 'Visitors this month: ' + n.toLocaleString();
        p.style.cssText = 'margin:10px 0 0;color:var(--hi)';
        foot.appendChild(p);
      })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
