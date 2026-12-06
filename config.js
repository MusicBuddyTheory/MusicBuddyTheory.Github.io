/* Your settings. This file is separate from app.js on purpose: when you update app.js, this file is not touched,
   so your Worker link stays connected. Paste your Cloudflare Worker URL between the quotes (see the README, "Make Mel a real AI chatbot").
   Example: window.MEL_API = 'https://mel-worker.yourname.workers.dev'; */
window.MEL_API = '';

/* Valve buttons (valves.css and valves.js). Delete this block to go back to the plain valve blocks. */
(function () {
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'valves.css?v=1'; document.head.appendChild(l);
  function go() { var s = document.createElement('script'); s.src = 'valves.js?v=1'; document.body.appendChild(s); }
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
