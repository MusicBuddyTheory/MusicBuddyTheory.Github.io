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
const root = el('section'); root.id = 'wwp';
root.innerHTML = '<div class="wwtabs" id="wwt" role="group" aria-label="Register"></div><div class="wwfig"><div id="wwd"></div><div class="wwread" aria-live="polite"><div class="wwnav"><button class="btn alt" id="wwp1" aria-label="Lower note">−</button><b id="wwn"></b><button class="btn alt" id="wwn1" aria-label="Higher note">+</button></div><p id="wws"></p><p class="mut" id="wwx"></p></div></div><div class="wwnotes" id="wwc" role="group" aria-label="Notes"></div><p class="mut" id="wwh"></p>';
$('#fctl').parentNode.prepend(root);
const data = () => A.WW[S.k].f, notes = () => Object.keys(data()).map(Number).sort((a, b) => a - b);
const regOf = m => I[S.k].regs.findIndex(r => m >= r[1] && m <= r[2]);

function hole(x, y, on, t) { return `<g class="wk${on ? ' on' : ''}"><circle cx="${x}" cy="${y}" r="19" class="wk-b"/><ellipse cx="${x - 6}" cy="${y - 8}" rx="8" ry="2.6" class="wk-h"/><text x="${x}" y="${y + 4}" class="wk-t">${t}</text></g>`; }
function pill(x, y, on, t) { return `<g class="wk${on ? ' on' : ''}"><rect x="${x}" y="${y}" width="54" height="26" rx="13" class="wk-b"/><text x="${x + 27}" y="${y + 17}" class="wk-t">${t}</text></g>`; }
function draw() {
  const c = I[S.k], p = data()[S.m], x = (p.x || '').replace(/side G♯ key/g, 'side-G♯'), t = c.th;
  const ks = c.keys.map(([l, re]) => [l, re.test(x.replace('side-G♯', l === 'Side G♯' ? 'side G♯' : ''))]);
  const hs = [[100,50,p.l[1],'1'],[100,98,p.l[2],'2'],[100,146,p.l[3],'3'],[180,50,p.r[0],'1'],[180,98,p.r[1],'2'],[180,146,p.r[2],'3']];
  const rows = Math.ceil(ks.length / 4), H = 196 + rows * 34;
  $('#wwd').innerHTML = `<svg viewBox="0 0 240 ${H}" role="img" aria-label="${esc(say(p, ks))}"><defs><linearGradient id="ww-body" x1="0" x2="1"><stop offset="0" stop-color="#08112b"/><stop offset=".3" stop-color="#1a3578"/><stop offset="1" stop-color="#070e24"/></linearGradient><radialGradient id="ww-pearl" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c9d8f8"/></radialGradient></defs>`
    + `<text x="100" y="20" class="wk-s">LEFT</text><text x="180" y="20" class="wk-s">RIGHT</text>`
    + hole(40, 74, p.l[0], S.k === 'sax' ? 'Oct' : 'T') + `<text x="40" y="106" class="wk-s">${t}</text>`
    + hs.map(h => hole(...h.slice(0, 2), h[2], h[3])).join('') + `<path d="M140 36v128" class="wk-l"/>`
    + ks.map(([l, on], i) => pill(6 + (i % 4) * 59, 196 + Math.floor(i / 4) * 34, on, l)).join('') + '</svg>';
  $('#wwn').textContent = nm(S.m); $('#wws').textContent = say(p, ks);
  $('#wwx').textContent = p.x && !/^no (fingers|thumb)$/.test(p.x) ? p.x.charAt(0).toUpperCase() + p.x.slice(1) : '';
  $('#wwh').textContent = `Written pitch, like your music; ${c.sound}. Covers ${A.WW[S.k].cover}. Lit keys are pressed.`;
}
const esc = s => s.replace(/"/g, '&quot;');
function say(p, ks) {
  const L = [p.l[0] ? I[S.k].th.toLowerCase() : '', ...[1, 2, 3].filter(i => p.l[i]).map(String)].filter(Boolean), R = [1, 2, 3].filter(i => p.r[i - 1]), X = ks.filter(k => k[1]).map(k => k[0]);
  return `Left hand: ${L.join(', ') || 'nothing'}. Right hand: ${R.join(', ') || 'nothing'}.${X.length ? ' Keys: ' + X.join(', ') + '.' : ''}`;
}
function tabs() {
  const r = regOf(S.m);
  $('#wwt').innerHTML = I[S.k].regs.map((g, i) => `<button class="pill sm" type="button" data-r="${i}" aria-pressed="${i === r}">${g[0]}</button>`).join('');
  const g = I[S.k].regs[r], d = data();
  $('#wwc').innerHTML = notes().filter(m => m >= g[1] && m <= g[2]).map(m => `<button class="pill sm wkn" type="button" data-m="${m}" aria-pressed="${m === S.m}">${nm(m)}${alt(m) ? `<small>${alt(m)}</small>` : ''}</button>`).join('');
}
function go(m, hear) {
  S.m = m; tabs(); draw();
  if (hear) { const w = A.WW[S.k]; A.play(w.sf, m - w.off); }
}
function open(k) {
  S.k = k; S.m = I[k].regs[1][1]; fing.classList.add('ww-on');
  $('#ddn').textContent = A.WW[k].n; $('#ddav').innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="6" r="3.2" fill="currentColor"/><circle cx="12" cy="13" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="20" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  go(S.m, false);
}
['flute', 'clarinet', 'sax'].forEach(k => ddl.append(el('li', '', `<button data-w="${k}"><span class="av sm"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="6" r="3.2" fill="currentColor"/><circle cx="12" cy="13" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="20" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>${A.WW[k].n}</button>`)));
ddl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.w) { e.stopImmediatePropagation(); open(b.dataset.w); ddl.hidden = true; $('#ddb').setAttribute('aria-expanded', 'false'); $('#ddb').focus(); }
  else fing.classList.remove('ww-on');
}, true);
new MutationObserver(() => { if (fing.classList.contains('ww-on') && $('#ddn').textContent !== A.WW[S.k].n) fing.classList.remove('ww-on'); }).observe($('#ddn'), { childList: true, characterData: true, subtree: true });
root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.m) go(+b.dataset.m, true);
  else if (b.dataset.r) go(I[S.k].regs[+b.dataset.r][1], true);
  else if (b.id === 'wwp1' || b.id === 'wwn1') { const n = notes(), i = n.indexOf(S.m) + (b.id === 'wwn1' ? 1 : -1); if (n[i]) go(n[i], true); }
});
root.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = notes(), i = n.indexOf(S.m) + (e.key === 'ArrowRight' ? 1 : -1); if (n[i]) { e.preventDefault(); go(n[i], true); $('#wwc .wkn[aria-pressed=true]')?.focus(); } } });
})();
