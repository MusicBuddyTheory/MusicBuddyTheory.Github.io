/* ------------------------------------------------------------------
   Metronome sounds
   Adds a "Click sound" drop-down under "Beats per bar" with 14 sounds: Classic click (the original),
   Woodblock, Clave, Cowbell, Beep, Hi-hat, Kick drum, Snare, Rimshot, Shaker, Bell, Synth pluck,
   Bubble pop and Laser zap. Every sound is made in the browser, so nothing downloads.
   Beat 1 of each bar is higher or stronger than the rest. All the new sounds run through a built-in
   limiter, so they're loud and clear but can't spike or crackle in earbuds.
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
    function envelope(c, t, peak, hold, end) {
      const gain = c.createGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.002);
      if (hold > 0) gain.gain.setValueAtTime(peak, t + 0.002 + hold);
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
    function puff(c, t, end, type, freq, q, peak) {
      const source = c.createBufferSource();
      source.buffer = noiseBuffer(c);
      const filter = c.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = envelope(c, t, peak, 0, end);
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
      // Warm, round knock
      wood(c, t, a) {
        const f = a ? 900 : 700;
        const g = envelope(c, t, 1.1, 0, 0.13);
        tone(c, 'sine', f, t, 0.13, g);
        tone(c, 'sine', f * 2.4, t, 0.13, partial(c, 0.3, g));
      },
      // Bright, sharp tap
      clave(c, t, a) {
        const f = a ? 2900 : 2300;
        const g = envelope(c, t, 1.0, 0.004, 0.09);
        tone(c, 'sine', f, t, 0.09, g);
        tone(c, 'sine', f * 2.01, t, 0.09, partial(c, 0.35, g));
      },
      // Two square waves through a band-pass filter, like a drum machine cowbell
      cowbell(c, t, a) {
        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 900;
        filter.Q.value = 0.8;
        const gain = c.createGain();
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(1.3, t + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.3, t + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        filter.connect(gain);
        gain.connect(out(c));
        const mix = partial(c, 0.6, filter);
        tone(c, 'square', a ? 659 : 587, t, 0.32, mix);
        tone(c, 'square', a ? 988 : 845, t, 0.32, mix);
      },
      // Plain electronic beep
      beep(c, t, a) {
        const g = envelope(c, t, 1.0, 0.055, 0.09);
        tone(c, 'sine', a ? 1500 : 1000, t, 0.09, g);
      },
      // Short tick of high-frequency noise. Beat 1 rings a little longer.
      hat(c, t, a) {
        puff(c, t, a ? 0.14 : 0.06, 'highpass', a ? 6000 : 7000, 0.7, 1.2);
      },
      // Deep thump with a tiny click on the front so it still cuts through
      kick(c, t, a) {
        const g = envelope(c, t, 1.5, 0, 0.28);
        sweep(c, 'sine', a ? 180 : 150, 48, t, 0.12, 0.28, g);
        puff(c, t, 0.02, 'bandpass', 3000, 1, 0.5);
      },
      // Noise crack on top of a short drum tone
      snare(c, t, a) {
        const g = envelope(c, t, 0.8, 0, 0.13);
        sweep(c, 'sine', a ? 250 : 200, 150, t, 0.1, 0.13, g);
        puff(c, t, a ? 0.22 : 0.16, 'highpass', 1400, 0.7, 1.2);
      },
      // Sharp "tock" from the rim of a drum
      rim(c, t, a) {
        const g = envelope(c, t, 0.9, 0, 0.045);
        tone(c, 'sine', a ? 2100 : 1750, t, 0.045, g);
        puff(c, t, 0.04, 'highpass', 2500, 0.7, 1.0);
      },
      // Soft swish that swells in, like a shaker or maraca
      shaker(c, t, a) {
        const source = c.createBufferSource();
        source.buffer = noiseBuffer(c);
        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = a ? 5500 : 6500;
        filter.Q.value = 1;
        const end = a ? 0.15 : 0.1;
        const gain = c.createGain();
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(a ? 1.4 : 1.1, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + end);
        gain.connect(out(c));
        source.connect(filter);
        filter.connect(gain);
        source.start(t);
        source.stop(t + end + 0.02);
      },
      // Bright ringing bell
      bell(c, t, a) {
        const f = a ? 2093 : 1568;
        const g = envelope(c, t, 0.9, 0, 0.7);
        tone(c, 'sine', f, t, 0.7, g);
        const g2 = envelope(c, t, 0.35, 0, 0.35);
        tone(c, 'sine', f * 2.76, t, 0.35, g2);
        const g3 = envelope(c, t, 0.15, 0, 0.18);
        tone(c, 'sine', f * 5.4, t, 0.18, g3);
      },
      // Buzzy synth note that closes up as it fades
      pluck(c, t, a) {
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.value = 2;
        filter.frequency.setValueAtTime(4000, t);
        filter.frequency.exponentialRampToValueAtTime(600, t + 0.18);
        const g = envelope(c, t, 1.0, 0, 0.22);
        filter.connect(g);
        tone(c, 'sawtooth', a ? 660 : 440, t, 0.22, filter);
      },
      // Rising "bloop"
      bubble(c, t, a) {
        const g = envelope(c, t, 1.1, 0, 0.12);
        sweep(c, 'sine', a ? 450 : 350, a ? 1400 : 1100, t, 0.09, 0.12, g);
      },
      // Falling sci-fi "pew"
      zap(c, t, a) {
        const g = envelope(c, t, 0.6, 0, 0.13);
        sweep(c, 'sawtooth', a ? 3000 : 2400, a ? 400 : 300, t, 0.1, 0.13, g);
      }
    };

    // app.js calls loudClick(audioContext, time, isBeatOne) for every beat, so this is all that has to change
    window.loudClick = function (c, t, accent) {
      const play = PLAY[select.value];
      if (play) play(c, t, accent);
      else originalClick(c, t, accent);
    };

    function preview() {
      if (startButton.getAttribute('aria-pressed') === 'true') return; // running, so the next beat is the preview
      try {
        const c = typeof cx === 'function' ? cx() : null;
        if (!c) return;
        const t = c.currentTime + 0.03;
        window.loudClick(c, t, true);
        window.loudClick(c, t + 0.4, false);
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
