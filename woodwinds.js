/* Woodwind fingering chart (flute, clarinet, saxophone). Adds three entries to the Fingering instrument menu.
   Uses the fingering data already in app.js (window.mbWW) and shows every key, one design for all three. */
(() => {
const A = window.mbWW, fing = document.getElementById('fingerings'), ddl = document.getElementById('ddl');
if (!A || !fing || !ddl) return;
const $ = s => document.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const SH = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'], FL = ['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const nm = m => SH[m % 12] + (Math.floor(m / 12) - 1), alt = m => SH[m % 12].includes('♯') ? FL[m % 12] + (Math.floor(m / 12) - 1) : '';
/* regs: [name, lowest, highest] written MIDI. keys: [label, pattern found in the key note of the chart data] */
const I = {
  flute: { th: 'Thumb', sound: 'sounds as written', regs: [['Low',59,71],['Middle',72,83],['High',84,93]],
    keys: [['B foot',/B key/],['C',/\bC key/],['C♯',/C♯ key/],['E♭',/E♭ key/],['G♯',/G♯ key/]] },
  clarinet: { th: 'Thumb hole', sound: 'sounds a major 2nd lower', regs: [['Chalumeau',52,70],['Clarion',71,84],['Altissimo',85,91]],
    keys: [['Register',/register key/],['A',/\bA key/],['Side G♯',/side G♯/],['C♯',/C♯ key/],['G♯',/G♯ key/],['E',/\bE key/],['F',/\bF key/],['F♯',/F♯ key/],['Side E♭',/lowest right side/],['Sliver',/sliver/]] },
  sax: { th: 'Octave key', sound: 'alto sounds a major 6th lower, tenor a major 9th', regs: [['Low',58,73],['Middle',74,85],['Palm keys',86,89]],
    keys: [['Low B♭',/low B♭/],['Low B',/low B key/],['Low C♯',/low C♯/],['Low C',/low C key/],['E♭',/E♭ key(?!s)/],['G♯',/G♯ key/],['Side B♭',/side B♭/],['Palm D',/palm D/],['Palm E♭',/palm D,? (and )?E♭/],['Palm F',/E♭ and F keys/],['Side E',/side E key/]] }
};
const S = { k: 'clarinet', m: 71 };
const HK = { ' ': 'T', a: 'L1', s: 'L2', d: 'L3', j: 'R1', k: 'R2', l: 'R3' }, XK = 'qwertyuiop[';
const H = new Set(), shown = new Set(), byP = new Map(), cache = {};
let blow = false, latch = matchMedia('(pointer:coarse)').matches, voice = null, vt = 0, vm = null, timer = 0, vis = false;
const root = el('section'); root.id = 'wwp';
root.innerHTML = '<div class="wwtabs" id="wwt" role="group" aria-label="Register"></div><div class="wwfig"><div id="wwd"></div><div class="wwread" aria-live="polite"><div class="wwnav"><button class="btn alt" id="wwp1" aria-label="Lower note">−</button><b id="wwn"></b><button class="btn alt" id="wwn1" aria-label="Higher note">+</button></div><p id="wws"></p><p class="mut" id="wwx"></p><div class="wwctl"><button class="pill sm" id="wwl" type="button" aria-pressed="false">Latch keys</button><button class="pill sm" id="wwc0" type="button">Clear</button><button class="btn" id="wwb" type="button" aria-pressed="false">Hold to blow</button></div></div></div><div class="wwnotes" id="wwc" role="group" aria-label="Notes"></div><p class="mut" id="wwh"></p>';
$('#fctl').parentNode.prepend(root);
const data = () => A.WW[S.k].f, notes = () => Object.keys(data()).map(Number).sort((a, b) => a - b);
const regOf = m => I[S.k].regs.findIndex(r => m >= r[1] && m <= r[2]);
const esc = s => s.replace(/"/g, '&quot;');
/* which controls (thumb, 6 holes, extra keys) a chart note uses */
function ctrlSet(m) {
  const p = data()[m], x = (p.x || '').replace(/side G♯ key/g, 'side-G♯'), s = new Set();
  if (p.l[0]) s.add('T'); [1, 2, 3].forEach(i => { if (p.l[i]) s.add('L' + i); }); p.r.forEach((v, i) => { if (v) s.add('R' + (i + 1)); });
  I[S.k].keys.forEach(([l, re], i) => { if (re.test(l === 'Side G♯' ? x.replace('side-G♯', 'side G♯') : x)) s.add('K' + i); });
  return s;
}
const NS = m => (cache[S.k + m] = cache[S.k + m] || ctrlSet(m));
/* the note for the keys you are holding: every hole must match, one extra key may differ. Ties go to your register, then the nearest note. */
const lt = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; };
function match() {
  let best = null; const n = I[S.k].keys.length;
  outer: for (const m of notes()) {
    const s = NS(m); let cost = 0;
    for (const h of ['T', 'L1', 'L2', 'L3', 'R1', 'R2', 'R3']) if (s.has(h) !== H.has(h)) continue outer;
    for (let i = 0; i < n; i++) if (s.has('K' + i) !== H.has('K' + i)) cost++;
    if (cost > 1) continue;
    const sc = [cost, regOf(m) === regOf(S.m) ? 0 : 1, Math.abs(m - S.m), m];
    if (!best || lt(sc, best.sc)) best = { m, sc };
  }
  return best && best.m;
}
const live = () => H.size > 0 || blow, sounding = () => blow || (!latch && H.size > 0);
const lit = c => live() ? H.has(c) : shown.has(c);
function hole(c, x, y, on, t, k) { return `<g class="wk${on ? ' on' : ''}" data-c="${c}"><circle cx="${x}" cy="${y}" r="19" class="wk-b"/><ellipse cx="${x - 6}" cy="${y - 8}" rx="8" ry="2.6" class="wk-h"/><text x="${x}" y="${y + (k ? 1 : 4)}" class="wk-t">${t}</text>${k ? `<text x="${x}" y="${y + 12}" class="wk-k">${k}</text>` : ''}</g>`; }
function pill(c, x, y, t) { return `<g class="wk" data-c="${c}"><rect x="${x}" y="${y}" width="54" height="26" rx="13" class="wk-b"/><text x="${x + 27}" y="${y + 17}" class="wk-t">${t}</text></g>`; }
function build() {
  const c = I[S.k], ks = c.keys, H2 = 196 + Math.ceil(ks.length / 4) * 34;
  const hs = [['L1', 100, 50, '1', 'A'], ['L2', 100, 98, '2', 'S'], ['L3', 100, 146, '3', 'D'], ['R1', 180, 50, '1', 'J'], ['R2', 180, 98, '2', 'K'], ['R3', 180, 146, '3', 'L']];
  $('#wwd').innerHTML = `<svg viewBox="0 0 240 ${H2}" role="group" aria-label="${A.WW[S.k].n} keys. Press and hold to cover holes and press keys."><defs><linearGradient id="ww-body" x1="0" x2="1"><stop offset="0" stop-color="#08112b"/><stop offset=".3" stop-color="#1a3578"/><stop offset="1" stop-color="#070e24"/></linearGradient><radialGradient id="ww-pearl" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c9d8f8"/></radialGradient></defs>`
    + `<text x="100" y="20" class="wk-s">LEFT</text><text x="180" y="20" class="wk-s">RIGHT</text>` + hole('T', 40, 74, 0, S.k === 'sax' ? 'Oct' : 'T', 'Space') + `<text x="40" y="106" class="wk-s">${c.th}</text>`
    + hs.map(h => hole(h[0], h[1], h[2], 0, h[3], h[4])).join('') + `<path d="M140 36v128" class="wk-l"/>`
    + ks.map(([l], i) => pill('K' + i, 6 + (i % 4) * 59, 196 + Math.floor(i / 4) * 34, l)).join('') + '</svg>';
}
function say() {
  const L = [lit('T') ? I[S.k].th.toLowerCase() : '', ...[1, 2, 3].filter(i => lit('L' + i)).map(String)].filter(Boolean), R = [1, 2, 3].filter(i => lit('R' + i)),
    X = I[S.k].keys.filter((k, i) => lit('K' + i)).map(k => k[0]);
  return `Left hand: ${L.join(', ') || 'nothing'}. Right hand: ${R.join(', ') || 'nothing'}.${X.length ? ' Keys: ' + X.join(', ') + '.' : ''}`;
}
function render() {
  const L = live(), m = L ? match() : S.m;
  root.querySelectorAll('.wk').forEach(g => g.classList.toggle('on', lit(g.dataset.c)));
  $('#wwd').classList.toggle('live', sounding() && m != null);
  $('#wwn').textContent = m != null ? nm(m) : '–';
  $('#wws').textContent = L && m == null ? 'No note for this fingering. Try one from the chart.' : say();
  const p = data()[S.m], x = p && p.x;
  $('#wwx').textContent = !L && x && !/^no (fingers|thumb)$/.test(x) ? x.charAt(0).toUpperCase() + x.slice(1) : '';
  $('#wwl').setAttribute('aria-pressed', latch); $('#wwb').setAttribute('aria-pressed', blow);
}
function tabs() {
  const r = regOf(S.m), g = I[S.k].regs[r];
  $('#wwt').innerHTML = I[S.k].regs.map((q, i) => `<button class="pill sm" type="button" data-r="${i}" aria-pressed="${i === r}">${q[0]}</button>`).join('');
  $('#wwc').innerHTML = notes().filter(m => m >= g[1] && m <= g[2]).map(m => `<button class="pill sm wkn" type="button" data-m="${m}" aria-pressed="${m === S.m}">${nm(m)}${alt(m) ? `<small>${alt(m)}</small>` : ''}</button>`).join('');
}
function hint() { $('#wwh').innerHTML = `Written pitch, like your music; ${I[S.k].sound}. Covers ${A.WW[S.k].cover}. Hold the keys and you hear the note. On a phone, turn on Latch keys, tap the keys you want, then hold the blow button.<span class="wwkb"> Keyboard: A S D left hand, J K L right hand, Space ${S.k === 'sax' ? 'octave key' : 'thumb'}, ${XK.slice(0, I[S.k].keys.length).toUpperCase().split('').join(' ')} extra keys in order, hold B to blow.</span>`; }
/* sound */
function stopVoice() { vt++; vm = null; if (voice) { voice.stop(); voice = null; } }
function commit() {
  timer = 0;
  if (!sounding()) { stopVoice(); render(); return; }
  const m = match(); render();
  if (m == null) { stopVoice(); return; }
  if (m === vm) return;
  stopVoice(); vm = m; const tok = vt, w = A.WW[S.k];
  A.hold(w.sf, m - w.off).then(h => { if (tok !== vt) h.stop(); else voice = h; });
  if (S.m !== m) { S.m = m; tabs(); }
  shown.clear(); NS(m).forEach(c => shown.add(c));
}
function changed() { render(); clearTimeout(timer); timer = setTimeout(commit, 35); }
function release(id) { const c = byP.get(id); if (c == null) return; byP.delete(id); if (!latch) { if (![...byP.values()].includes(c)) H.delete(c); changed(); } }
/* choosing notes from the chart */
function preview(m) {
  stopVoice(); H.clear(); blow = false; S.m = m; shown.clear(); NS(m).forEach(c => shown.add(c)); tabs(); render();
  const w = A.WW[S.k]; A.play(w.sf, m - w.off);
}
function open(k) {
  S.k = k; S.m = I[k].regs[1][1]; H.clear(); blow = false; stopVoice(); fing.classList.add('ww-on');
  const ic = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="6" r="3.2" fill="currentColor"/><circle cx="12" cy="13" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="20" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  $('#ddn').textContent = A.WW[k].n; $('#ddav').innerHTML = ic;
  shown.clear(); NS(S.m).forEach(c => shown.add(c)); build(); tabs(); hint(); render();
}
function leave() { fing.classList.remove('ww-on'); H.clear(); blow = false; byP.clear(); stopVoice(); }
const ICO = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="6" r="3.2" fill="currentColor"/><circle cx="12" cy="13" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="20" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
['flute', 'clarinet', 'sax'].forEach(k => ddl.append(el('li', '', `<button data-w="${k}"><span class="av sm">${ICO}</span>${A.WW[k].n}</button>`)));
ddl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.w) { e.stopImmediatePropagation(); open(b.dataset.w); ddl.hidden = true; $('#ddb').setAttribute('aria-expanded', 'false'); $('#ddb').focus(); }
  else leave();
}, true);
new MutationObserver(() => { if (fing.classList.contains('ww-on') && $('#ddn').textContent !== A.WW[S.k].n) leave(); }).observe($('#ddn'), { childList: true, characterData: true, subtree: true });
new IntersectionObserver(es => { vis = es[0].isIntersecting; if (!vis) { H.clear(); blow = false; stopVoice(); } }, { threshold: 0 }).observe(fing);
/* fingers: press and hold on the diagram (several fingers at once work on a phone) */
$('#wwd').addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-c]'); if (!g) return; e.preventDefault();
  const c = g.dataset.c; byP.set(e.pointerId, c);
  if (latch) { H.has(c) ? H.delete(c) : H.add(c); changed(); } else { H.add(c); changed(); }
});
['pointerup', 'pointercancel'].forEach(n => addEventListener(n, e => { if (byP.has(e.pointerId)) release(e.pointerId); if (e.pointerId === bp) { bp = null; blow = false; changed(); } }));
let bp = null;
$('#wwb').addEventListener('pointerdown', e => { e.preventDefault(); bp = e.pointerId; blow = true; changed(); });
$('#wwl').onclick = () => { latch = !latch; H.clear(); byP.clear(); stopVoice(); render(); };
$('#wwc0').onclick = () => { H.clear(); stopVoice(); render(); };
/* keyboard */
const kmap = k => HK[k] || (XK.indexOf(k) >= 0 && XK.indexOf(k) < I[S.k].keys.length ? 'K' + XK.indexOf(k) : null);
const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
addEventListener('keydown', e => {
  if (!fing.classList.contains('ww-on') || !vis || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(); if (k === ' ' && e.target.tagName === 'BUTTON') return;
  if (k === 'b') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) { blow = true; changed(); } return; }
  const c = kmap(k); if (!c) return; e.preventDefault(); e.stopImmediatePropagation();
  if (!e.repeat) { if (latch) H.has(c) ? H.delete(c) : H.add(c); else H.add(c); changed(); }
}, true);
addEventListener('keyup', e => {
  if (!fing.classList.contains('ww-on')) return; const k = e.key.toLowerCase();
  if (k === 'b') { blow = false; changed(); return; }
  const c = kmap(k); if (c && !latch) { H.delete(c); changed(); }
}, true);
addEventListener('blur', () => { H.clear(); blow = false; byP.clear(); stopVoice(); render(); });
/* note chart, register tabs and steppers */
root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.m) preview(+b.dataset.m);
  else if (b.dataset.r) preview(I[S.k].regs[+b.dataset.r][1]);
  else if (b.id === 'wwp1' || b.id === 'wwn1') { const n = notes(), i = n.indexOf(S.m) + (b.id === 'wwn1' ? 1 : -1); if (n[i]) preview(n[i]); }
});
})();
