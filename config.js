/* ------------------------------------------------------------------
   Metronome sounds
   Adds a "Click sound" drop-down under "Beats per bar" with 14 sounds: Classic click (the original),
   Woodblock, Clave, Cowbell, Beep, Hi-hat, Kick drum, Snare, Rimshot, Shaker, Bell, Synth pluck,
   Bubble pop and Laser zap. Every sound is made in the browser, so nothing downloads.
   Beat 1 of each bar is higher or stronger than the rest. The sounds use richer bodies, filtered
   noise and soft attacks so they sound warmer and fuller, and all run through a built-in limiter,
   so they're loud and clear but can't spike or crackle in earbuds.
   Picking a sound plays a quick two-beat preview (unless the metronome is running, in which case it
   switches on the next beat). The choice is remembered on that device.
   Delete this whole block to go back to the single click sound.
------------------------------------------------------------------- */
(function () {
  const SAVE_KEY = 'mb-met-sound';
  const SOUNDS = [
    ['click', 'Classic click'],
    ['wood', 'Woodblock'],
    ['clave', 'Clave'],
    ['cowbell', 'Cowbell'],
    ['beep', 'Beep'],
    ['hat', 'Hi-hat'],
    ['kick', 'Kick drum'],
    ['snare', 'Snare'],
    ['rim', 'Rimshot'],
    ['shaker', 'Shaker'],
    ['bell', 'Bell'],
    ['pluck', 'Synth pluck'],
    ['bubble', 'Bubble pop'],
    ['zap', 'Laser zap']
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

    const PLAY = {
      // Warm, round wooden knock with a short noise tap on the front
      wood(c, t, a, v) {
        const f = a ? 920 : 730;
        const g = envelope(c, t, 1.05, 0, 0.11, v);
        tone(c, 'sine', f, t, 0.11, g);
        tone(c, 'sine', f * 2.76, t, 0.07, partial(c, 0.22, g));
        tone(c, 'triangle', f * 5.4, t, 0.035, partial(c, 0.12, g));
        puff(c, t, 0.018, 'bandpass', 1800, 1.2, 0.55, v);
      },
      // Bright, sharp tap with a little wooden body under it
      clave(c, t, a, v) {
        const f = a ? 2900 : 2350;
        const g = envelope(c, t, 0.95, 0.004, 0.085, v);
        tone(c, 'sine', f, t, 0.085, g);
        tone(c, 'sine', f * 2.01, t, 0.05, partial(c, 0.3, g));
        puff(c, t, 0.012, 'highpass', 5000, 0.7, 0.5, v);
      },
      // Drum-machine cowbell: two detuned squares through a band-pass, with a click
      cowbell(c, t, a, v) {
        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = a ? 1600 : 1350;
        filter.Q.value = 1.4;
        const gain = c.createGain();
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(1.25 * v, t + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.45 * v, t + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
        filter.connect(gain);
        gain.connect(out(c));
        const mix = partial(c, 0.55, filter);
        tone(c, 'square', a ? 659 : 587, t, 0.38, mix);
        tone(c, 'square', a ? 988 : 845, t, 0.38, mix);
        puff(c, t, 0.02, 'bandpass', 2600, 1.2, 0.5, v);
      },
      // Clean electronic beep with a soft body and a touch of warmth
      beep(c, t, a, v) {
        const g = envelope(c, t, 0.95, 0.05, 0.09, v);
        tone(c, 'sine', a ? 1480 : 990, t, 0.09, g);
        tone(c, 'triangle', a ? 2960 : 1980, t, 0.06, partial(c, 0.12, g));
        tone(c, 'sine', a ? 740 : 495, t, 0.09, partial(c, 0.18, g));
      },
      // Crisp hi-hat: bright noise through a high-pass with a little sparkle up top
      hat(c, t, a, v) {
        const source = c.createBufferSource();
        source.buffer = noiseBuffer(c);
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = a ? 6200 : 7400;
        hp.Q.value = 0.7;
        const peak = c.createBiquadFilter();
        peak.type = 'peaking';
        peak.frequency.value = 9500;
        peak.Q.value = 1.2;
        peak.gain.value = 5;
        const end = a ? 0.13 : 0.055;
        const g = envelope(c, t, 1.2, 0, end, v);
        source.connect(hp);
        hp.connect(peak);
        peak.connect(g);
        source.start(t);
        source.stop(t + end + 0.02);
      },
      // Deep thump with a beater knock and a tiny click so it still cuts through
      kick(c, t, a, v) {
        const g = envelope(c, t, 1.5, 0, 0.3, v);
        sweep(c, 'sine', a ? 185 : 155, 46, t, 0.11, 0.3, g);
        const g2 = envelope(c, t, 0.35, 0, 0.05, v);
        tone(c, 'triangle', a ? 330 : 270, t, 0.05, g2);
        puff(c, t, 0.018, 'bandpass', 3200, 1.1, 0.55, v);
      },
      // Snare: short drum body with band-limited noise wires on top
      snare(c, t, a, v) {
        const g = envelope(c, t, 0.9, 0, 0.12, v);
        sweep(c, 'sine', a ? 255 : 205, 150, t, 0.09, 0.12, g);
        tone(c, 'triangle', a ? 420 : 360, t, 0.06, partial(c, 0.35, g));
        const source = c.createBufferSource();
        source.buffer = noiseBuffer(c);
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 3400;
        bp.Q.value = 0.7;
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1200;
        const end = a ? 0.21 : 0.15;
        const ng = envelope(c, t, 1.15, 0, end, v);
        source.connect(hp);
        hp.connect(bp);
        bp.connect(ng);
        source.start(t);
        source.stop(t + end + 0.02);
      },
      // Sharp "tock" from the rim of a drum, with a woody body
      rim(c, t, a, v) {
        const g = envelope(c, t, 0.9, 0, 0.05, v);
        tone(c, 'sine', a ? 2050 : 1720, t, 0.05, g);
        tone(c, 'triangle', a ? 410 : 340, t, 0.035, partial(c, 0.35, g));
        puff(c, t, 0.03, 'bandpass', 3000, 1.5, 1.0, v);
      },
      // Soft swish that swells in, like a shaker or maraca
      shaker(c, t, a, v) {
        const source = c.createBufferSource();
        source.buffer = noiseBuffer(c);
        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = a ? 5600 : 6600;
        filter.Q.value = 1.2;
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2500;
        const end = a ? 0.15 : 0.1;
        const gain = c.createGain();
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime((a ? 1.35 : 1.05) * v, t + 0.022);
        gain.gain.exponentialRampToValueAtTime(0.001, t + end);
        gain.connect(out(c));
        source.connect(filter);
        filter.connect(hp);
        hp.connect(gain);
        source.start(t);
        source.stop(t + end + 0.02);
      },
      // Bright ringing bell with a mallet strike
      bell(c, t, a, v) {
        const f = a ? 2093 : 1568;
        const g = envelope(c, t, 0.85, 0, 0.75, v);
        tone(c, 'sine', f, t, 0.75, g);
        const g2 = envelope(c, t, 0.3, 0, 0.4, v);
        tone(c, 'sine', f * 2.76, t, 0.4, g2);
        const g3 = envelope(c, t, 0.14, 0, 0.2, v);
        tone(c, 'sine', f * 5.4, t, 0.2, g3);
        const g4 = envelope(c, t, 0.5, 0, 0.012, v);
        tone(c, 'triangle', f * 4, t, 0.012, g4);
        puff(c, t, 0.012, 'bandpass', 5000, 1, 0.3, v);
      },
      // Buzzy synth note with a light chorus, closing up as it fades
      pluck(c, t, a, v) {
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.value = 2.5;
        filter.frequency.setValueAtTime(4200, t);
        filter.frequency.exponentialRampToValueAtTime(650, t + 0.18);
        const g = envelope(c, t, 0.95, 0, 0.24, v);
        filter.connect(g);
        tone(c, 'sawtooth', a ? 660 : 440, t, 0.24, filter);
        tone(c, 'sawtooth', a ? 663 : 442, t, 0.24, partial(c, 0.35, filter));
      },
      // Rising "bloop" with a soft harmonic
      bubble(c, t, a, v) {
        const g = envelope(c, t, 1.05, 0, 0.13, v);
        sweep(c, 'sine', a ? 420 : 330, a ? 1450 : 1150, t, 0.085, 0.13, g);
        const g2 = envelope(c, t, 0.28, 0, 0.09, v);
        sweep(c, 'sine', a ? 840 : 660, a ? 2900 : 2300, t, 0.085, 0.09, g2);
      },
      // Falling sci-fi "pew" with a touch of square growl
      zap(c, t, a, v) {
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.value = 1.2;
        filter.frequency.setValueAtTime(6000, t);
        filter.frequency.exponentialRampToValueAtTime(900, t + 0.12);
        const g = envelope(c, t, 0.7, 0, 0.14, v);
        filter.connect(g);
        sweep(c, 'sawtooth', a ? 3000 : 2400, a ? 420 : 320, t, 0.1, 0.14, filter);
        sweep(c, 'square', a ? 1500 : 1200, a ? 210 : 160, t, 0.1, 0.14, partial(c, 0.25, filter));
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
    if (!beat || document.getElementById('beat-light')) return;

    // The CSS vars come from the site's stylesheet; the fallbacks keep it readable if they're missing.
    const style = document.createElement('style');
    style.textContent = `
      .beat-light {
        display: inline-block;
        flex: none;
        width: 24px;
        height: 24px;
        margin-left: 16px;
        border-radius: 50%;
        background: var(--blue, #2f6bff);
        box-shadow: 0 0 22px 6px var(--blue, #2f6bff);
        opacity: 0;
        vertical-align: middle;
        pointer-events: none;
      }
      .beat-light.flash {
        animation: beatflash .3s ease-out;
      }
      .beat-light.flash.first {
        animation-name: beatflash1;
        animation-duration: .4s;
      }
      @keyframes beatflash {
        0%   { opacity: 1; transform: scale(1.1); }
        100% { opacity: 0; transform: scale(.5); }
      }
      @keyframes beatflash1 {
        0%   { opacity: 1; transform: scale(1.8); box-shadow: 0 0 36px 12px var(--blue, #2f6bff); }
        100% { opacity: 0; transform: scale(.6); }
      }
    `;
    document.head.appendChild(style);

    const light = document.createElement('span');
    light.id = 'beat-light';
    light.className = 'beat-light';
    light.setAttribute('aria-hidden', 'true');
    beat.insertAdjacentElement('afterend', light);

    // app.js writes the beat number into #beat each time a beat lands, so watching it keeps the light in sync
    new MutationObserver(() => {
      const n = parseInt(beat.textContent, 10);
      if (Number.isNaN(n)) return; // shows a dash when stopped, so no flash
      light.classList.remove('flash', 'first');
      void light.offsetWidth; // lets the animation restart on every beat
      light.classList.add('flash');
      if (n === 1) light.classList.add('first');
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
