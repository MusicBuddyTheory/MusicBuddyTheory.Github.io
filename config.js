/* ------------------------------------------------------------------
   Front code screen
   Visitors must enter one of 12 five-digit codes before they can see the site. Once a code is
   accepted, that browser stays unlocked for 30 days. The codes are stored scrambled with a slow
   hash (PBKDF2), not as plain numbers, and every few wrong tries the wait gets longer.
   This makes guessing slower, but it is NOT real security: the check runs in the visitor's
   browser and this file is public, so a determined person can still work the codes out.
   Delete this whole block to remove the screen.
------------------------------------------------------------------- */
(function () {
  const SALT = 'mbt-gate-v2:';
  const KEY = 'mb-gate-ok-v2';
  const DAYS = 30;
  const ITERATIONS = 600000;
  const HASHES = [
    '899c949247c2ef02b37bebdab253633f1b0317acce5113f573eff6e79ffced82',
    '7f7c1bc3497fa1342a43dcf84510d4dc3b13f51e77afa4ee575669c7fe836cc0',
    '48c8e940fe12f682393718be6010543b6857674b0d5dedf75dee3863604caa89',
    '5f6ddf4ebe010493e3390ffca587c85d11aada0e40e136c07e0fd3de6ee8a53e',
    'fd2cb1c0ebb3bfb88f9349b64580b077fd51442c3cee41394025ebaa4ec910b3',
    '9314c69e933b5ba731f7a0ce224ee3ce5e22af5e74fb5731674a058707137b7c',
    '33f1bd8a4aac52c2d8cac7859c4bbd9ba7ab1b96f65ed39a5fb49c84ff9f3428',
    '0441c80d1234f516cfc22b43eae9bb06aa198014c3612e6e82637d258de53aa2',
    '57936c3cbd0e00831dc6b583c0690b049aa25c0622b49d948cde886021c12980',
    '1ff17a41bc966742b08d591dfc2ac2b1fd424caed57d4b1ecbb4414aadc5ab89',
    '0d78595a5c8689bbfc453b5313cb1b80ffc6a512b4fb161c39d5dec405de5f30',
    'c990261c6b3bbfab41dd54dc3ecafbce4355e864c82aea6458a606ff8c790c69'
  ];

  const LOCK_KEY = 'mb-gate-lock';
  const CODE_LENGTH = 5;
  const TRIES_BEFORE_WAIT = 5;
  const FIRST_WAIT_MS = 30 * 1000;
  const MAX_WAIT_MS = 60 * 60 * 1000;
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  const BULLET = '\u2022';

  // The CSS vars come from the site's stylesheet; the fallbacks keep the screen readable if they're missing.
  const GATE_CSS = `
    .gate {
      position: fixed;
      inset: 0;
      z-index: 99999;
      display: grid;
      place-items: center;
      padding: 20px;
      overflow: auto;
      background: var(--bg, #050505);
    }
    .gate-card {
      width: min(100%, 360px);
      text-align: center;
    }
    .gate-mel {
      width: 96px;
      height: 96px;
      margin: 0 auto;
      display: grid;
      place-items: center;
      background: var(--panel2, #0e1424);
      border: 1px solid var(--blue, #2f6bff);
      border-radius: 22px;
      outline: 1px solid var(--rule, #14275a);
      outline-offset: 5px;
    }
    .gate-mel svg {
      width: 80%;
      height: 80%;
      display: block;
    }
    .gate h2 {
      font: 500 clamp(30px, 8vw, 40px)/1.05 var(--serif, Georgia, serif);
      color: var(--hi, #d4e2ff);
      margin: 26px 0 8px;
    }
    .gate p {
      font: 13px/1.5 var(--mono, monospace);
      color: var(--dim, #6b8bd1);
      margin: 0 0 22px;
    }
    .gate-dots {
      display: flex;
      gap: 10px;
      justify-content: center;
      margin: 0 0 10px;
    }
    .gate-dots i {
      flex: 1 1 0;
      max-width: 54px;
      min-width: 0;
      height: 64px;
      border: 1px solid var(--blue, #2f6bff);
      border-radius: 12px;
      background: var(--panel, #090c14);
      display: grid;
      place-items: center;
      font: 500 30px var(--serif, Georgia, serif);
      font-style: normal;
      color: var(--hi, #d4e2ff);
    }
    .gate-dots i.on {
      box-shadow: 0 0 0 1px var(--blue, #2f6bff);
    }
    .gate-dots.bad {
      animation: gshake .3s;
    }
    @keyframes gshake {
      25% { transform: translateX(-7px); }
      75% { transform: translateX(7px); }
    }
    .gate p.gate-msg {
      min-height: 20px;
      margin: 0;
      font: 12px var(--mono, monospace);
      color: #ff8f8f;
    }
    .gate-pad {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 14px;
    }
    .gate-pad button {
      height: 58px;
      border: 1px solid var(--blue, #2f6bff);
      border-radius: 14px;
      background: var(--panel, #090c14);
      color: var(--hi, #d4e2ff);
      font: 500 24px var(--serif, Georgia, serif);
      cursor: pointer;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }
    .gate-pad button:active {
      background: var(--blue, #2f6bff);
      color: #050505;
    }
    .gate-pad .fn {
      font: 600 11px var(--mono, monospace);
      letter-spacing: .08em;
      color: var(--blue, #2f6bff);
    }
  `;

  function isStillUnlocked() {
    try {
      const unlockedAt = Number(localStorage.getItem(KEY));
      return Boolean(unlockedAt) && Date.now() - unlockedAt < DAYS * MS_PER_DAY;
    } catch (error) {
      return false; // storage is blocked, so just show the screen
    }
  }

  // Wrong tries are remembered in the browser, so refreshing the page doesn't reset the wait
  function readLock() {
    const fresh = { fails: 0, rounds: 0, until: 0 };
    try {
      return Object.assign(fresh, JSON.parse(localStorage.getItem(LOCK_KEY)));
    } catch (error) {
      return fresh;
    }
  }

  function writeLock(lock) {
    try { localStorage.setItem(LOCK_KEY, JSON.stringify(lock)); } catch (error) { /* ignore */ }
  }

  function describeWait(ms) {
    const seconds = Math.ceil(ms / 1000);
    if (seconds < 60) return seconds + ' seconds';
    const minutes = Math.ceil(seconds / 60);
    return minutes + (minutes === 1 ? ' minute' : ' minutes');
  }

  // PBKDF2 is deliberately slow (about a third of a second), which makes each guess cost more
  async function hashCode(code) {
    const encoder = new TextEncoder();
    const material = await crypto.subtle.importKey('raw', encoder.encode(code), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(SALT), iterations: ITERATIONS },
      material,
      256
    );
    return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  function buildGate() {
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'DEL'];
    const keypad = labels.map((label) => {
      const extraClass = label.length > 1 ? ' class="fn"' : '';
      return `<button type="button" data-key="${label}"${extraClass}>${label}</button>`;
    }).join('');
    const digitBoxes = '<i></i>'.repeat(CODE_LENGTH);

    // Mel only shows up if the site's mascot drawing is on the page
    const melIcon = document.getElementById('mel-note')
      ? `<div class="gate-mel"><svg viewBox="0 0 128 128" aria-hidden="true" focusable="false"><use href="#mel-note"/></svg></div>`
      : '';

    const gate = document.createElement('div');
    gate.className = 'gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-label', 'Enter your code');
    gate.innerHTML = `
      <div class="gate-card">
        ${melIcon}
        <h2>Enter your code</h2>
        <p>Type the ${CODE_LENGTH}-digit code you were given.</p>
        <div class="gate-dots" aria-live="polite">${digitBoxes}</div>
        <p class="gate-msg" role="status"></p>
        <div class="gate-pad">${keypad}</div>
      </div>`;
    return gate;
  }

  function showGate() {
    const style = document.createElement('style');
    style.textContent = GATE_CSS;
    document.head.appendChild(style);

    const gate = buildGate();
    document.body.appendChild(gate);

    // Lock the page behind the screen: no scrolling, and no tabbing into the content underneath
    document.documentElement.style.overflow = 'hidden';
    const pageSections = Array.from(document.body.children).filter((element) => element !== gate);
    pageSections.forEach((element) => { element.inert = true; });

    const digitBoxes = gate.querySelectorAll('.gate-dots i');
    const dotsRow = gate.querySelector('.gate-dots');
    const message = gate.querySelector('.gate-msg');

    let entered = '';
    let checking = false;
    let lock = readLock();

    function renderDigits() {
      digitBoxes.forEach((box, index) => {
        box.textContent = index < entered.length ? BULLET : '';
        box.className = index === entered.length ? 'on' : ''; // highlight the box being filled
      });
    }

    function showWaitMessage() {
      const remaining = lock.until - Date.now();
      if (remaining <= 0) return;
      message.textContent = 'Too many tries. Please wait ' + describeWait(remaining) + '.';
      setTimeout(() => { if (Date.now() >= lock.until) message.textContent = ''; }, remaining + 50);
    }

    function unlock() {
      try {
        localStorage.setItem(KEY, String(Date.now()));
        localStorage.removeItem(LOCK_KEY);
      } catch (error) { /* can't remember them; that's fine */ }
      document.removeEventListener('keydown', handleKeydown, true);
      pageSections.forEach((element) => { element.inert = false; });
      document.documentElement.style.overflow = '';
      gate.remove();
    }

    function rejectCode() {
      checking = false;
      entered = '';

      // Remove and re-add the class so the shake restarts; reading offsetWidth forces a reflow in between
      dotsRow.classList.remove('bad');
      void dotsRow.offsetWidth;
      dotsRow.classList.add('bad');

      lock.fails++;
      if (lock.fails >= TRIES_BEFORE_WAIT) {
        // Each round of wrong tries doubles the wait: 30 seconds, 1 minute, 2 minutes... up to an hour
        const wait = Math.min(FIRST_WAIT_MS * 2 ** lock.rounds, MAX_WAIT_MS);
        lock = { fails: 0, rounds: lock.rounds + 1, until: Date.now() + wait };
        writeLock(lock);
        showWaitMessage();
      } else {
        writeLock(lock);
        message.textContent = "That code isn't right. Try again.";
      }
      renderDigits();
    }

    async function checkCode() {
      checking = true;
      message.textContent = 'Checking\u2026';
      const hash = await hashCode(entered);
      if (HASHES.includes(hash)) unlock();
      else rejectCode();
    }

    function addDigit(digit) {
      if (checking || Date.now() < lock.until || entered.length >= CODE_LENGTH) return;
      message.textContent = '';
      entered += digit;
      renderDigits();
      if (entered.length === CODE_LENGTH) checkCode();
    }

    function deleteDigit() {
      if (checking) return;
      entered = entered.slice(0, -1);
      renderDigits();
    }

    function clearDigits() {
      if (checking) return;
      entered = '';
      if (Date.now() >= lock.until) message.textContent = '';
      renderDigits();
    }

    // Runs in the capture phase and swallows the keys so the site's own shortcuts (valves, metronome) don't fire
    function handleKeydown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return; // leave browser shortcuts like reload alone
      if (event.key === 'Tab') return;

      if (/^[0-9]$/.test(event.key)) addDigit(event.key);
      else if (event.key === 'Backspace') deleteDigit();

      event.preventDefault();
      event.stopPropagation();
    }

    document.addEventListener('keydown', handleKeydown, true);
    gate.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;

      const key = button.dataset.key;
      if (key === 'DEL') deleteDigit();
      else if (key === 'CLEAR') clearDigits();
      else addDigit(key);
    });

    renderDigits();
    showWaitMessage(); // still waiting from an earlier visit or refresh
  }

  if (isStillUnlocked()) return;
  // crypto.subtle only exists on secure (https) pages. Without it we can't check codes, so don't lock everyone out.
  if (!(window.crypto && crypto.subtle)) return;
  showGate();
})();


/* ------------------------------------------------------------------
   Metronome sounds
   Adds a "Click sound" drop-down under "Beats per bar" with 14 sounds: Old-timey metronome,
   Classic click (the original), Woodblock, Cowbell, Beep, Hi-hat, Kick drum, Snare, plus six odd ones.
   Every sound is made in the browser, so nothing downloads.
   Beat 1 of each bar is higher or stronger than the rest. The sounds use short noise bursts and
   ringing parts (like the real object's parts) so wood sounds woody, metal sounds metallic and
   drums sound like drums. All run through a built-in limiter, so they're loud and clear but
   can't spike or crackle in earbuds.
   Picking a sound plays a quick two-beat preview (unless the metronome is running, in which case it
   switches on the next beat). The choice is remembered on that device.
   Delete this whole block to go back to the single click sound.
------------------------------------------------------------------- */
(function () {
  const SAVE_KEY = 'mb-met-sound';
  const SOUNDS = [
    ['metronome', 'Old-timey metronome'],
    ['click', 'Classic click'],
    ['wood', 'Woodblock'],
    ['cowbell', 'Cowbell'],
    ['beep', 'Beep'],
    ['hat', 'Hi-hat'],
    ['kick', 'Kick drum'],
    ['snare', 'Snare'],
    ['drop', 'Water drop'],
    ['laser', 'Laser zap'],
    ['frog', 'Frog'],
    ['boing', 'Spring boing'],
    ['duck', 'Duck quack'],
    ['type', 'Typewriter']
  ];

  function setUpMetronomeSounds() {
    const startButton = document.getElementById('met');
    const beatsSelect = document.getElementById('bpb');
    // app.js defines loudClick; this block runs after it, so it can swap in a version that knows about sounds
    const originalClick = window.loudClick;
    if (!startButton || !beatsSelect || typeof originalClick !== 'function' || document.getElementById('msnd')) return;

    // ----- the drop-down, built the same way as "Beats per bar" -----
    const row = startButton.parentNode;
    const label = document.createElement('label');
    label.htmlFor = 'msnd';
    label.style.marginTop = '12px';
    label.textContent = 'Click sound';
    const select = document.createElement('select');
    select.id = 'msnd';
    select.innerHTML = SOUNDS.map(([id, name]) => '<option value="' + id + '">' + name + '</option>').join('');
    row.parentNode.insertBefore(label, row);
    row.parentNode.insertBefore(select, row);

    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved && SOUNDS.some(([id]) => id === saved)) select.value = saved;
    } catch (error) { /* storage blocked, so it just starts on Classic click */ }

    // ----- loud but safe: every new sound goes through a compressor and a soft limiter -----
    // The compressor evens out sudden peaks, and the limiter after it caps the signal just under full
    // scale, so sounds can be driven hard (loud) without clipping or harsh spikes in earbuds.
    let bus = null;
    let busFor = null;
    function out(c) {
      if (bus && busFor === c) return bus;
      const compressor = c.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.knee.value = 6;
      compressor.ratio.value = 12;
      compressor.attack.value = 0.001;
      compressor.release.value = 0.1;
      const limiter = c.createWaveShaper();
      const curve = new Float32Array(1024);
      for (let i = 0; i < curve.length; i++) curve[i] = 0.9 * Math.tanh(1.6 * (i / 511.5 - 1));
      limiter.curve = curve;
      compressor.connect(limiter);
      limiter.connect(c.destination);
      bus = compressor;
      busFor = c;
      return bus;
    }

    let noise = null;
    let noiseFor = null;
    function noiseBuffer(c) {
      if (!noise || noiseFor !== c) {
        noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.4), c.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        noiseFor = c;
      }
      return noise;
    }

    // A volume envelope: quick rise, optional hold, then a fade to silence
    function envelope(c, t, peak, hold, end, vol) {
      const gain = c.createGain();
      const p = Math.max(0.002, peak * (vol == null ? 1 : vol));
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(p, t + 0.002);
      if (hold > 0) gain.gain.setValueAtTime(p, t + 0.002 + hold);
      gain.gain.exponentialRampToValueAtTime(0.001, t + end);
      gain.connect(out(c));
      return gain;
    }

    // A steady pitch
    function tone(c, type, freq, t, end, target) {
      const osc = c.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      osc.connect(target);
      osc.start(t);
      osc.stop(t + end + 0.02);
    }

    // A pitch that glides from one note to another
    function sweep(c, type, from, to, t, glide, end, target) {
      const osc = c.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.exponentialRampToValueAtTime(to, t + glide);
      osc.connect(target);
      osc.start(t);
      osc.stop(t + end + 0.02);
    }

    // A short puff of filtered noise
    function puff(c, t, end, type, freq, q, peak, vol) {
      const source = c.createBufferSource();
      source.buffer = noiseBuffer(c);
      const filter = c.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = envelope(c, t, peak, 0, end, vol);
      source.connect(filter);
      filter.connect(gain);
      source.start(t);
      source.stop(t + end + 0.02);
    }

    function partial(c, gainValue, target) {
      const gain = c.createGain();
      gain.gain.value = gainValue;
      gain.connect(target);
      return gain;
    }

    // One ringing part of a sound: a quick rise, then a natural fade. Used for wood, metal and drums.
    function ping(c, t, freq, end, gainValue, target) {
      const osc = c.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      const g = c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gainValue, t + 0.0015);
      g.gain.exponentialRampToValueAtTime(0.0005, t + end);
      osc.connect(g);
      g.connect(target);
      osc.start(t);
      osc.stop(t + end + 0.02);
    }

    const PLAY = {
      drop(c, t, a, v) {
        const g = envelope(c, t, 1.2, 0, 0.12, v);
        sweep(c, 'sine', a ? 600 : 420, a ? 2200 : 1500, t, 0.08, 0.12, g);
      },
      laser(c, t, a, v) {
        const g = envelope(c, t, 0.5, 0, 0.16, v);
        sweep(c, 'sawtooth', a ? 3200 : 2200, 120, t, 0.15, 0.16, g);
      },
      frog(c, t, a, v) {
        [0, 1, 2, 3, 4].forEach(k => {
          const g = envelope(c, t + k * 0.022, 0.7, 0, 0.02, v);
          sweep(c, 'square', a ? 260 : 190, a ? 180 : 130, t + k * 0.022, 0.02, 0.02, g);
        });
      },
      boing(c, t, a, v) {
        const g = envelope(c, t, 0.9, 0, 0.3, v);
        const f = a ? 300 : 210;
        const osc = c.createOscillator(), lfo = c.createOscillator(), depth = c.createGain();
        osc.type = 'triangle'; osc.frequency.value = f; lfo.frequency.value = 24; depth.gain.value = f * 0.35;
        lfo.connect(depth); depth.connect(osc.frequency); osc.connect(g);
        osc.start(t); lfo.start(t); osc.stop(t + 0.32); lfo.stop(t + 0.32);
      },
      duck(c, t, a, v) {
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = a ? 1300 : 1100; bp.Q.value = 4;
        bp.connect(envelope(c, t, 1.6, 0.03, 0.14, v));
        sweep(c, 'sawtooth', a ? 420 : 340, a ? 300 : 240, t, 0.13, 0.14, bp);
      },
      type(c, t, a, v) {
        puff(c, t, 0.012, 'bandpass', 2000, 2, 1.4, v);
        puff(c, t + 0.028, 0.02, 'bandpass', 900, 3, 1.2, v);
        if (a) ping(c, t + 0.03, 2600, 0.25, 0.35, out(c));
      },
      // Old-timey clockwork metronome: a dry metal "tick" from the spring, a hollow wooden case and an escapement click
      metronome(c, t, a, v) {
        const f = a ? 2550 : 1950;
        const g = envelope(c, t, 1.0, 0, 0.045, v);
        ping(c, t, f, 0.04, 1.0, g);
        ping(c, t, f * 1.47, 0.028, 0.55, g);
        ping(c, t, f * 2.16, 0.018, 0.3, g);
        // hollow wooden case rings for a moment, driven by noise instead of a pure tone
        const boxSrc = c.createBufferSource();
        boxSrc.buffer = noiseBuffer(c);
        const boxFilter = c.createBiquadFilter();
        boxFilter.type = 'bandpass';
        boxFilter.frequency.value = a ? 620 : 500;
        boxFilter.Q.value = 7;
        const box = envelope(c, t, 1.5, 0, 0.06, v);
        boxSrc.connect(boxFilter);
        boxFilter.connect(box);
        boxSrc.start(t);
        boxSrc.stop(t + 0.08);
        // the little steel escapement snaps at the start
        puff(c, t, 0.01, 'bandpass', a ? 5200 : 4400, 2.2, 0.85, v);
        puff(c, t, 0.005, 'highpass', 6500, 0.7, 0.3, v);
      },
      // Woodblock: a dry, hollow wooden "tok"; most of the sound is a short noisy knock from the cavity
      wood(c, t, a, v) {
        const f = a ? 880 : 700;
        // the hollow cavity rings briefly, excited by the stick's noise
        const cavSrc = c.createBufferSource();
        cavSrc.buffer = noiseBuffer(c);
        const cavity = c.createBiquadFilter();
        cavity.type = 'bandpass';
        cavity.frequency.value = f;
        cavity.Q.value = 5.5;
        const knock = envelope(c, t, 1.7, 0, 0.085, v);
        cavSrc.connect(cavity);
        cavity.connect(knock);
        cavSrc.start(t);
        cavSrc.stop(t + 0.11);
        // a little wood tone under it, short so it does not ring like a bell
        const g = envelope(c, t, 0.4, 0, 0.07, v);
        ping(c, t, f, 0.07, 1.0, g);
        ping(c, t, f * 2.35, 0.04, 0.35, g);
        // stick contact click
        puff(c, t, 0.016, 'bandpass', 2300, 1.2, 0.75, v);
        puff(c, t, 0.006, 'highpass', 4300, 0.7, 0.3, v);
      },
      // Cowbell: a struck steel shell. Uneven ringing modes (no square waves) plus the stick's clank
      cowbell(c, t, a, v) {
        const f = a ? 587 : 540;
        const g = envelope(c, t, 1.0, 0, 0.42, v);
        [[1, .9, .34], [1.504, 1, .28], [1.52, .5, .2], [2.47, .5, .16], [3.93, .28, .09], [5.41, .18, .05]]
          .forEach(([r, amp, len]) => ping(c, t, f * r, len, amp, g));
        puff(c, t, 0.03, 'bandpass', f * 1.5, 3, 1.3, v);
        puff(c, t, 0.012, 'bandpass', 2600, 1.5, 0.8, v);
      },
      // Beep: a clean electronic tone with a soft top and a little body
      beep(c, t, a, v) {
        const g = envelope(c, t, 0.95, 0.045, 0.09, v);
        tone(c, 'sine', a ? 1480 : 990, t, 0.09, g);
        tone(c, 'sine', a ? 740 : 495, t, 0.09, partial(c, 0.2, g));
        tone(c, 'triangle', a ? 2960 : 1980, t, 0.05, partial(c, 0.08, g));
      },
      // Hi-hat: a tight metallic "ts" of bright noise with a short ring from the cymbals
      hat(c, t, a, v) {
        const source = c.createBufferSource();
        source.buffer = noiseBuffer(c);
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = a ? 6800 : 7800;
        hp.Q.value = 0.7;
        const peak = c.createBiquadFilter();
        peak.type = 'peaking';
        peak.frequency.value = 10000;
        peak.Q.value = 1.2;
        peak.gain.value = 6;
        const end = a ? 0.11 : 0.045;
        const g = envelope(c, t, 1.15, 0, end, v);
        source.connect(hp);
        hp.connect(peak);
        peak.connect(g);
        source.start(t);
        source.stop(t + end + 0.02);
        const ring = envelope(c, t, 0.16, 0, end, v);
        ping(c, t, a ? 8300 : 9100, end, 1.0, ring);
        ping(c, t, a ? 10400 : 11200, end, 0.7, ring);
      },
      // Kick drum: a deep thump from the skin, a beater knock and a tiny click
      kick(c, t, a, v) {
        const g = envelope(c, t, 1.45, 0, 0.32, v);
        sweep(c, 'sine', a ? 170 : 145, 46, t, 0.1, 0.32, g);
        const g2 = envelope(c, t, 0.3, 0, 0.06, v);
        sweep(c, 'sine', a ? 360 : 300, 120, t, 0.05, 0.06, g2);
        puff(c, t, 0.016, 'bandpass', 3000, 1.1, 0.5, v);
      },
      // Snare: two drum-shell thumps with a burst of buzzy snare wires on top
      snare(c, t, a, v) {
        const body = envelope(c, t, 0.85, 0, 0.11, v);
        sweep(c, 'sine', a ? 260 : 210, a ? 180 : 150, t, 0.08, 0.11, body);
        ping(c, t, a ? 340 : 290, 0.08, 0.5, body);
        const source = c.createBufferSource();
        source.buffer = noiseBuffer(c);
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = a ? 3600 : 3100;
        bp.Q.value = 0.6;
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1500;
        const end = a ? 0.24 : 0.17;
        const ng = envelope(c, t, 1.1, 0, end, v);
        source.connect(hp);
        hp.connect(bp);
        bp.connect(ng);
        source.start(t);
        source.stop(t + end + 0.02);
      }
    };

    // The original Classic click at a chosen volume, for softer subdivisions
    function classicClick(c, t, accent, vol) {
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 6000;
      filter.connect(out(c));
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'square';
      osc.frequency.value = accent ? 2400 : 1800;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.8 * vol, t + 0.002);
      gain.gain.setValueAtTime(0.8 * vol, t + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(t);
      osc.stop(t + 0.1);
    }

    // Plays one click of the chosen sound. vol lets the subdivision block make softer clicks.
    window.mbClick = function (c, t, accent, vol) {
      const play = PLAY[select.value];
      const v = vol == null ? 1 : vol;
      if (play) play(c, t, accent, v);
      else if (v === 1) originalClick(c, t, accent);
      else classicClick(c, t, accent, v);
    };

    // app.js calls loudClick(audioContext, time, isBeatOne) for every beat, so this is all that has to change
    window.loudClick = function (c, t, accent) {
      // if the phone paused the sound while hidden, wake it again so the next click is heard
      if (c.state !== 'running') { try { c.resume(); } catch (error) { /* ignore */ } }
      window.mbClick(c, t, accent, 1);
    };

    function preview() {
      if (startButton.getAttribute('aria-pressed') === 'true') return; // running, so the next beat is the preview
      try {
        const c = typeof cx === 'function' ? cx() : null;
        if (!c) return;
        const t = c.currentTime + 0.03;
        window.mbClick(c, t, true, 1);
        window.mbClick(c, t + 0.4, false, 1);
      } catch (error) { /* no audio available, nothing to preview */ }
    }

    select.addEventListener('change', () => {
      try { localStorage.setItem(SAVE_KEY, select.value); } catch (error) { /* ignore */ }
      preview();
      select.blur();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setUpMetronomeSounds);
  else setUpMetronomeSounds();
})();


/* ------------------------------------------------------------------
   Metronome subdivisions
   Adds a "Subdivide" menu under "Click sound" with Off, Eighth notes, Triplets and Sixteenth
   notes. Subdivision clicks are softer than the main beats, use the same click sound and time
   signature, and follow the tempo exactly. Picking one while stopped plays a quick preview.
   The choice is remembered on that device. Delete this whole block to remove subdivisions.
------------------------------------------------------------------- */
(function () {
  const SAVE_KEY = 'mb-met-subdiv';
  const OPTIONS = [['0', 'Off'], ['2', 'Eighth notes'], ['3', 'Triplets'], ['4', 'Sixteenth notes']];

  // How loud each subdivision of a beat is, compared with the main beat
  function levelFor(div, i) {
    if (div === 3) return i === 1 ? 0.46 : 0.4;
    if (i === 1) return 0.5;
    if (i === 2) return 0.34;
    return 0.42;
  }

  function setUpSubdivisions() {
    const startButton = document.getElementById('met');
    const soundSelect = document.getElementById('msnd');
    if (!startButton || !soundSelect || typeof window.loudClick !== 'function' || document.getElementById('msub')) return;

    const base = typeof window.mbClick === 'function' ? window.mbClick : null;
    const originalLoud = window.loudClick;

    const row = startButton.parentNode;
    const label = document.createElement('label');
    label.htmlFor = 'msub';
    label.style.marginTop = '12px';
    label.textContent = 'Subdivide';
    const select = document.createElement('select');
    select.id = 'msub';
    select.innerHTML = OPTIONS.map(([value, name]) => '<option value="' + value + '">' + name + '</option>').join('');
    row.parentNode.insertBefore(label, row);
    row.parentNode.insertBefore(select, row);

    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved && OPTIONS.some(([value]) => value === saved)) select.value = saved;
    } catch (error) { /* storage blocked, so it starts on Off */ }

    function bpmNow() {
      const bpmEl = document.getElementById('bpm');
      const bpm = bpmEl ? +bpmEl.value : 90;
      return bpm > 0 ? bpm : 90;
    }

    // Every beat app.js schedules goes through here, so the extra clicks land in time with it
    window.loudClick = function (c, t, accent) {
      originalLoud(c, t, accent);
      const div = +select.value;
      if (!(div > 1) || !base) return;
      const step = 60 / bpmNow() / div;
      for (let i = 1; i < div; i++) {
        try { base(c, t + i * step, false, levelFor(div, i)); } catch (error) { /* skip a soft click that fails */ }
      }
    };

    function preview() {
      if (startButton.getAttribute('aria-pressed') === 'true') return; // running, so the next beat is the preview
      try {
        const c = typeof cx === 'function' ? cx() : null;
        if (!c) return;
        const beat = 60 / bpmNow();
        const t = c.currentTime + 0.03;
        window.loudClick(c, t, true);
        window.loudClick(c, t + beat, false);
      } catch (error) { /* no audio available, nothing to preview */ }
    }

    select.addEventListener('change', () => {
      try { localStorage.setItem(SAVE_KEY, select.value); } catch (error) { /* ignore */ }
      preview();
      select.blur();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setUpSubdivisions);
  else setUpSubdivisions();
})();


/* ------------------------------------------------------------------
   Metronome beat flash
   A blue light sits beside the counting number and flashes on every beat. Beat 1 of the bar
   flashes bigger and brighter than the rest. It flashes exactly when the number changes,
   so it always lines up with what you see and hear. Nothing shows when the metronome is stopped.
   Delete this whole block to remove the light.
------------------------------------------------------------------- */
(function () {
  function setUpBeatFlash() {
    const beat = document.getElementById('beat');
    const sig = document.getElementById('bpb');
    if (!beat || !sig || document.getElementById('beat-lights')) return;
    const style = document.createElement('style');
    style.textContent = `
      .beat-lights { display: flex; justify-content: space-evenly; align-items: center; margin-top: 16px; min-height: 36px; }
      .beat-lights i { width: 24px; height: 24px; border-radius: 50%; background: rgba(47,107,255,.09); box-shadow: inset 0 0 0 1px rgba(47,107,255,.12); }
      .beat-lights i.on { animation: led .42s cubic-bezier(.1,.6,.3,1) forwards; }
      .beat-lights i.on.first { animation-name: led1; animation-duration: .55s; }
      @keyframes led {
        0%   { background: #e8f0ff; box-shadow: 0 0 5px 2px #cfe0ff, 0 0 22px 9px rgba(47,107,255,.85), 0 0 46px 16px rgba(47,107,255,.35); }
        18%  { background: #7aa2ff; box-shadow: 0 0 12px 4px rgba(47,107,255,.7), 0 0 30px 10px rgba(47,107,255,.25); }
        100% { background: rgba(47,107,255,.09); box-shadow: inset 0 0 0 1px rgba(47,107,255,.12); }
      }
      @keyframes led1 {
        0%   { background: #fff; box-shadow: 0 0 7px 3px #fff, 0 0 28px 12px rgba(150,190,255,.95), 0 0 64px 24px rgba(47,107,255,.5); }
        20%  { background: #a9c4ff; box-shadow: 0 0 16px 6px rgba(120,165,255,.7), 0 0 40px 14px rgba(47,107,255,.3); }
        100% { background: rgba(47,107,255,.09); box-shadow: inset 0 0 0 1px rgba(47,107,255,.12); }
      }
    `;
    document.head.appendChild(style);
    const row = document.createElement('div');
    row.id = 'beat-lights';
    row.className = 'beat-lights';
    row.setAttribute('aria-hidden', 'true');
    beat.parentNode.insertAdjacentElement('afterend', row);
    const draw = () => { row.innerHTML = '<i></i>'.repeat(+sig.value || 4); };
    draw();
    sig.addEventListener('change', draw);
    window.addEventListener('load', () => setTimeout(draw, 0));
    new MutationObserver(() => {
      const n = parseInt(beat.textContent, 10);
      if (Number.isNaN(n)) return; // dash when stopped
      const d = row.children[n - 1];
      if (!d) return;
      d.classList.remove('on', 'first');
      void d.offsetWidth; // restart the animation on every beat
      d.classList.add('on');
      if (n === 1) d.classList.add('first');
    }).observe(beat, { childList: true, characterData: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setUpBeatFlash);
  else setUpBeatFlash();
})();

/* ------------------------------------------------------------------
   Drawn valves
   Loads valves.css and valves.js, which draw the valve buttons in the Fingering chart and on the Play page.
   Delete this whole block to go back to the plain blocks.
------------------------------------------------------------------- */
(function () {
  function loadValves() {
    if (document.getElementById('vv-css')) return;
    var link = document.createElement('link');
    link.id = 'vv-css';
    link.rel = 'stylesheet';
    link.href = 'valves.css?v=1';
    document.head.appendChild(link);
    var script = document.createElement('script');
    script.src = 'valves.js?v=1';
    document.body.appendChild(script);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadValves);
  else loadValves();
})();


/* ------------------------------------------------------------------
   Monthly visit counter
   Shows how many times the site was opened this month, in the footer under the credits.
   Uses the free Abacus counter service, which needs no account or key. Each month gets its own
   key, so the count starts again at 1 on the first day of the month. If the service cannot be
   reached, nothing is shown and the rest of the footer stays as it was. Delete this block to remove it.
------------------------------------------------------------------- */
(function () {
  function setUpMonthlyCounter() {
    const foot = document.querySelector('.foot');
    if (!foot || document.getElementById('monthly-counter')) return;

    const now = new Date();
    const monthKey = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    const monthName = now.toLocaleString(undefined, { month: 'long', year: 'numeric' });

    const box = document.createElement('div');
    box.id = 'monthly-counter';
    box.className = 'foot-count';
    box.hidden = true;
    foot.appendChild(box);

    const url = 'https://abacus.jasoncameron.dev/hit/musicbuddytheory.github.io/monthly-' + monthKey;
    fetch(url, { cache: 'no-store' })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('counter ' + response.status)))
      .then(data => {
        if (!data || typeof data.value !== 'number') return;
        box.textContent = 'Visits in ' + monthName + ': ' + data.value.toLocaleString();
        box.hidden = false;
      })
      .catch(() => { box.remove(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setUpMonthlyCounter);
  else setUpMonthlyCounter();
})();


/* ------------------------------------------------------------------
   Metronome on the lock screen
   Keeps the metronome going when the phone screen is off. While it runs, the site tells the
   phone it is playing media, so the phone does not pause the page and shows play/pause buttons
   on the lock screen. When the page is hidden, app.js also lines up clicks further ahead, so a
   short timer slowdown does not cause gaps. Delete this whole block to remove it.
------------------------------------------------------------------- */
(function () {
  function setUpScreenOffPlay() {
    const startButton = document.getElementById('met');
    if (!startButton || !('mediaSession' in navigator) && !navigator.audioSession) return;

    function isOn() {
      return startButton.getAttribute('aria-pressed') === 'true';
    }

    function meta(on) {
      if (!('mediaSession' in navigator)) return;
      try {
        if (typeof MediaMetadata === 'function') {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: 'Metronome',
            artist: 'Music Buddy Theory',
            album: 'Practice tools'
          });
        }
        navigator.mediaSession.playbackState = on ? 'playing' : 'paused';
      } catch (error) { /* older browsers may not allow this, sound still works */ }
    }

    // Tell phones this is normal music playback, so it keeps going when the screen is locked
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (error) { /* ignore */ }

    if ('mediaSession' in navigator) {
      const toggle = () => { startButton.click(); };
      try {
        navigator.mediaSession.setActionHandler('play', () => { if (!isOn()) toggle(); });
        navigator.mediaSession.setActionHandler('pause', () => { if (isOn()) toggle(); });
        navigator.mediaSession.setActionHandler('stop', () => { if (isOn()) toggle(); });
      } catch (error) { /* ignore unsupported actions */ }
    }

    startButton.addEventListener('click', () => {
      // app.js switches the button on the same click, so read it just after
      setTimeout(() => { meta(isOn()); }, 0);
    });

    // When the screen turns off or the tab is hidden, check the click clock is not paused
    document.addEventListener('visibilitychange', () => {
      if (!isOn()) return;
      try {
        const c = typeof cx === 'function' ? cx() : null;
        if (c && c.state !== 'running') c.resume();
      } catch (error) { /* ignore */ }
      meta(true);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setUpScreenOffPlay);
  else setUpScreenOffPlay();
})();
