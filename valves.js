/* Valve buttons: replaces the plain valve blocks with drawn valves in the Fingering chart and on the Play page.
   It only changes how the buttons look. app.js still handles every press, key and sound, because each valve
   is still the same <button class="vb" data-v="..."> that app.js builds. Loaded by the block at the bottom of config.js. */
(function () {
  if (window.__vv) return; window.__vv = 1;

  var DEFS =
    '<svg id="vv-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<pattern id="vv-knurl" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#13296a"/><path d="M1 0V4" stroke="#5b88ff" stroke-width="1.2"/></pattern>' +
      '<linearGradient id="vv-body" x1="0" x2="1"><stop offset="0" stop-color="#08112b"/><stop offset=".28" stop-color="#1a3578"/><stop offset=".55" stop-color="#10224f"/><stop offset="1" stop-color="#070e24"/></linearGradient>' +
      '<linearGradient id="vv-metal" x1="0" x2="1"><stop offset="0" stop-color="#4a6fd0"/><stop offset=".3" stop-color="#eaf1ff"/><stop offset=".6" stop-color="#8fb0ff"/><stop offset="1" stop-color="#34529f"/></linearGradient>' +
      '<radialGradient id="vv-pearl" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d8f8"/></radialGradient>' +
      '<clipPath id="vv-clip"><rect x="0" y="-20" width="100" height="105"/></clipPath>' +
    '</defs></svg>';

  /* One valve drawing, reused for every valve. Edit it here and all of them change. */
  var ART =
    '<svg viewBox="0 0 100 200" aria-hidden="true" focusable="false">' +
      '<ellipse cx="50" cy="194" rx="36" ry="5" fill="#000" opacity=".55"/>' +
      '<rect x="16" y="100" width="68" height="86" rx="8" fill="url(#vv-body)" stroke="#2f6bff" stroke-width="2"/>' +
      '<rect x="24" y="112" width="6" height="58" rx="3" fill="#8fb0ff" opacity=".38"/>' +
      '<rect x="33" y="112" width="2" height="58" rx="1" fill="#8fb0ff" opacity=".2"/>' +
      '<rect x="16" y="136" width="68" height="5" fill="#1d3b8f"/><rect x="16" y="136" width="68" height="1.5" fill="#6f95e8" opacity=".6"/>' +
      '<rect x="11" y="174" width="78" height="16" rx="7" fill="#12286a" stroke="#2f6bff" stroke-width="2"/>' +
      '<rect x="17" y="177" width="6" height="10" rx="3" fill="#8fb0ff" opacity=".35"/>' +
      '<rect x="8" y="86" width="84" height="22" rx="9" fill="url(#vv-knurl)" stroke="#2f6bff" stroke-width="2"/>' +
      '<path d="M12 108h76" stroke="#0b1530" stroke-width="2" opacity=".8"/>' +
      '<ellipse cx="50" cy="86" rx="42" ry="10" fill="#17306f" stroke="#5b88ff" stroke-width="2"/>' +
      '<ellipse cx="50" cy="86" rx="37" ry="8" fill="none" stroke="#0b1530" stroke-width="1.5"/>' +
      '<ellipse cx="50" cy="85.5" rx="32" ry="7" fill="#01030a"/>' +
      '<ellipse cx="50" cy="85" rx="13" ry="3.6" fill="#0b1530" stroke="#9db8ff" stroke-width="1.6"/>' +
      '<g clip-path="url(#vv-clip)"><g class="vv-plunger">' +
        '<rect x="44.5" y="30" width="11" height="62" fill="url(#vv-metal)"/>' +
        '<rect x="39" y="28" width="22" height="6" rx="3" fill="#3d5fb8" stroke="#2f6bff" stroke-width="1.5"/>' +
        '<rect x="21" y="10" width="58" height="22" rx="9" fill="url(#vv-knurl)" stroke="#2f6bff" stroke-width="2"/>' +
        '<ellipse class="vv-face" cx="50" cy="11" rx="29" ry="10.5" fill="#1f3f9a" stroke="#5b88ff" stroke-width="2"/>' +
        '<ellipse cx="50" cy="11" rx="25" ry="8.4" fill="none" stroke="#0b1530" stroke-width="1.2"/>' +
        '<ellipse cx="50" cy="10.5" rx="21" ry="7.2" fill="url(#vv-pearl)"/>' +
        '<ellipse cx="43" cy="8.4" rx="9" ry="2" fill="#fff" opacity=".85"/>' +
      '</g></g>' +
    '</svg>';

  /* app.js rebuilds the buttons whenever you change instrument, so watch for that and dress the new ones too */
  function upgrade(box) {
    var btns = box.querySelectorAll('.vb[data-v]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.querySelector('.vv-art')) continue;
      var key = b.querySelector('small');
      b.classList.add('vv');
      b.innerHTML = '<span class="vv-art">' + ART + '</span><span class="vv-tag">' + b.dataset.v + '<small>' + (key ? key.textContent : '') + '</small></span>';
    }
    box.classList.toggle('vv-on', btns.length > 0);
  }

  function init() {
    if (!document.getElementById('vv-defs')) document.body.insertAdjacentHTML('afterbegin', DEFS);
    ['fctl', 'pctl'].forEach(function (id) {
      var box = document.getElementById(id);
      if (!box) return;
      new MutationObserver(function () { upgrade(box); }).observe(box, { childList: true });
      upgrade(box);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
