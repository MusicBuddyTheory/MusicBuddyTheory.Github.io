/* ------------------------------------------------------------------
   Metronome sounds
   Adds a "Click sound" drop-down under "Beats per bar" with 9 sounds: Old-timey metronome,
   Classic click (the original), Woodblock, Cowbell, Beep, Hi-hat, Kick drum, Snare and Bell.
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
    ['bell', 'Bell']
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
      // Old-timey clockwork metronome: a sharp "tick" from the steel spring and a small wooden box
      metronome(c, t, a, v) {
        const f = a ? 2350 : 1780;
        const g = envelope(c, t, 1.05, 0, 0.06, v);
        ping(c, t, f, 0.05, 1.0, g);
        ping(c, t, f * 1.52, 0.032, 0.5, g);
        ping(c, t, f * 2.3, 0.02, 0.3, g);
        const body = envelope(c, t, 0.5, 0, 0.07, v);
        ping(c, t, a ? 430 : 360, 0.07, 1.0, body);
        ping(c, t, a ? 880 : 760, 0.045, 0.45, body);
        puff(c, t, 0.012, 'bandpass', a ? 5200 : 4400, 2.0, 0.9, v);
        puff(c, t, 0.006, 'highpass', 6000, 0.7, 0.35, v);
      },
      // Woodblock: a hollow wooden "tok" with inharmonic knock modes and a short stick click
      wood(c, t, a, v) {
        const f = a ? 910 : 720;
        const g = envelope(c, t, 1.0, 0, 0.09, v);
        ping(c, t, f, 0.09, 1.0, g);
        ping(c, t, f * 1.62, 0.06, 0.5, g);
        ping(c, t, f * 2.48, 0.035, 0.32, g);
        ping(c, t, f * 3.4, 0.022, 0.16, g);
        puff(c, t, 0.022, 'bandpass', 1900, 1.6, 0.85, v);
        puff(c, t, 0.008, 'highpass', 3800, 0.7, 0.3, v);
      },
      // Cowbell: clanky metal with two strong ringing modes and a short stick click
      cowbell(c, t, a, v) {
        const f = a ? 610 : 525;
        const g = envelope(c, t, 0.9, 0, 0.3, v);
        ping(c, t, f, 0.3, 1.0, g);
        ping(c, t, f * 1.48, 0.25, 0.8, g);
        ping(c, t, f * 2.31, 0.16, 0.45, g);
        ping(c, t, f * 3.14, 0.09, 0.28, g);
        ping(c, t, f * 4.25, 0.05, 0.16, g);
        tone(c, 'square', f, t, 0.18, partial(c, 0.1, g));
        puff(c, t, 0.02, 'bandpass', 2900, 1.5, 0.7, v);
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
      },
      // Bell: a struck bell with its low hum and bright ringing overtones
      bell(c, t, a, v) {
        const f = a ? 1320 : 1040;
        const g = envelope(c, t, 0.85, 0, 1.1, v);
        ping(c, t, f * 0.5, 1.1, 0.4, g);
        ping(c, t, f, 1.0, 0.85, g);
        ping(c, t, f * 1.2, 0.7, 0.4, g);
        ping(c, t, f * 1.5, 0.5, 0.28, g);
        ping(c, t, f * 2.0, 0.8, 0.5, g);
        ping(c, t, f * 2.5, 0.4, 0.22, g);
        ping(c, t, f * 3.0, 0.24, 0.14, g);
        ping(c, t, f * 4.1, 0.1, 0.1, g);
        puff(c, t, 0.014, 'bandpass', 4800, 1.2, 0.5, v);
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
