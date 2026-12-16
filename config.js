/* Your settings. This file is separate from app.js on purpose: when you update app.js, this file is not touched,
   so your Worker link stays connected. Paste your Cloudflare Worker URL between the quotes (see the README, "Make Mel a real AI chatbot").
   Example: window.MEL_API = 'https://mel-worker.yourname.workers.dev'; */
window.MEL_API = '';


/* ------------------------------------------------------------------
   No double-tap zoom
   Tapping a button twice quickly just presses it twice instead of zooming the page in.
   Pinch-to-zoom still works. Delete this whole block to bring double-tap zoom back.
------------------------------------------------------------------- */
(function () {
  const style = document.createElement('style');
  style.textContent = '* { touch-action: manipulation; }';
  document.head.appendChild(style);
})();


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
   Page order
   Moves the Practice tools plate (metronome and tuning tones) to the top, right under the title,
   with the "On the stand" section right below it (the instrument index and setup guide sit inside that section, under Mel).
   The side menu is reordered and renumbered to match, so Tools is 01.
   Delete this whole block to put everything back where it was.
------------------------------------------------------------------- */
(function () {
  try {
  const tools = document.getElementById('tools');
  const bench = document.getElementById('bench');
  const nav = document.querySelector('nav.tabs');
  if (!tools || !bench || !nav) return;

  // Tools goes right above the "On the stand" section, which sits under the title.
  // (The instrument index and setup guide now live inside "On the stand", under Mel.)
  bench.parentNode.insertBefore(tools, bench);

  const toolsLink = nav.querySelector('a[href="#tools"]');
  const firstLink = nav.querySelector('a:not(.brand)');
  if (toolsLink && firstLink && toolsLink !== firstLink) nav.insertBefore(toolsLink, firstLink);

  // The numbers in the menu are plain text, so they need rewriting after the shuffle
  Array.from(nav.querySelectorAll('a:not(.brand)')).forEach((link, index) => {
    const number = link.querySelector('i');
    if (number) number.textContent = String(index + 1).padStart(2, '0');
  });
  } catch (error) {
    // Never let this block stop the rest of the file from running.
  }
})();


/* ------------------------------------------------------------------
   Big picture of Mel in the top section
   Mel is a drawing, not a photo, so he stays perfectly sharp at any size and on any screen.
   Delete this whole block to remove it.
------------------------------------------------------------------- */
(function () {
  const hero = document.querySelector('.hero');
  const heroText = hero && hero.firstElementChild;
  if (!heroText || !document.getElementById('mel-note')) return;

  const style = document.createElement('style');
  style.textContent = `
    .hero > div {
      position: relative;
    }
    .hero-mel {
      display: grid;
      place-items: center;
      width: min(100%, 220px);
      aspect-ratio: 1;
      margin: 34px 0 0;
      color: var(--blue);
      background: var(--panel2);
      border: 1px solid var(--blue);
      border-radius: 28px;
      outline: 1px solid var(--rule);
      outline-offset: 6px;
    }
    .hero-mel svg {
      width: 80%;
      height: 80%;
      display: block;
    }

    /* On wide screens Mel sits to the right of the title, and the intro text makes room for him */
    @media (min-width: 900px) {
      .hero-mel {
        position: absolute;
        right: 6px;
        top: 50%;
        transform: translateY(-50%);
        width: clamp(230px, 30vw, 320px);
        margin: 0;
      }
      .hero > div > .lede {
        max-width: min(36em, calc(100% - 340px));
      }
    }
  `;
  document.head.appendChild(style);

  const picture = document.createElement('div');
  picture.className = 'hero-mel';
  picture.setAttribute('role', 'img');
  picture.setAttribute('aria-label', 'Mel, the Music Buddy Theory metronome mascot');
  picture.innerHTML = '<svg viewBox="0 0 128 128" aria-hidden="true" focusable="false"><use href="#mel-note"/></svg>';
  heroText.appendChild(picture);
})();


/* ------------------------------------------------------------------
   Valve buttons
   Loads valves.css and valves.js, which turn the plain valve blocks into drawn valves.
   Delete this whole block to go back to the plain blocks.
------------------------------------------------------------------- */
(function () {
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = 'valves.css?v=1';
  document.head.appendChild(stylesheet);

  // valves.js has to wait until app.js has built the valve buttons, so load it once the page is done loading
  function loadValveScript() {
    const script = document.createElement('script');
    script.src = 'valves.js?v=1';
    document.body.appendChild(script);
  }

  if (document.readyState === 'complete') loadValveScript();
  else window.addEventListener('load', loadValveScript);
})();


/* ------------------------------------------------------------------
   Visitor counter
   Shows "Visitors this month" in the footer and starts over every month by using a new counter name
   each month (musicbuddytheory-visits-2026-12, then 2027-01, and so on).
   Each browser is counted once per month.
   Delete this whole block to remove the counter.
------------------------------------------------------------------- */
(function () {
  const BASE = 'https://countapi.mileshilliard.com/api/v1/';
  const NAME = 'musicbuddytheory-visits-'; // change this name to start over from zero

  async function showVisitorCount() {
    const footer = document.querySelector('.foot');
    if (!footer) return;

    const month = new Date().toISOString().slice(0, 7); // e.g. "2026-12"
    const counterKey = NAME + month;
    const countedFlag = 'mb-visit-' + month;

    let alreadyCounted = false;
    let storageWorks = true;
    try {
      alreadyCounted = Boolean(localStorage.getItem(countedFlag));
    } catch (error) {
      storageWorks = false;
    }

    // Only add 1 if this browser hasn't been counted this month. If storage is blocked we can't
    // remember that, so we only read the number and never add to it.
    const shouldCount = storageWorks && !alreadyCounted;

    try {
      const response = await fetch(BASE + (shouldCount ? 'hit/' : 'get/') + counterKey);
      if (!response.ok) return;
      const data = await response.json();

      if (shouldCount) {
        try { localStorage.setItem(countedFlag, '1'); } catch (error) { /* ignore */ }
      }

      const total = parseInt(data.value, 10);
      if (Number.isNaN(total)) return;

      const line = document.createElement('p');
      line.textContent = 'Visitors this month: ' + total.toLocaleString();
      line.style.cssText = 'margin: 10px 0 0; color: var(--hi)';
      footer.appendChild(line);
    } catch (error) {
      // The counter service is down or blocked. Skip the line; the rest of the site is unaffected.
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showVisitorCount);
  else showVisitorCount();
})();
/* ------------------------------------------------------------------
   Remove the "Products for music" plate (the Shop)
   Hides the plate and takes its link out of the side menu. The plate stays in the page, hidden,
   because app.js still fills it in and could stop working if it disappeared completely.
   Delete this whole block to bring the Shop back.
------------------------------------------------------------------- */
(function () {
  const style = document.createElement('style');
  style.textContent = '#shop { display: none !important; }';
  document.head.appendChild(style);

  document.querySelectorAll('a[href="#shop"]').forEach((link) => link.remove());
})();


/* ------------------------------------------------------------------
   Metronome keypad
   The tempo slider works exactly as before (drag it). The tempo number above it ("90 BPM") is now
   also a button: tap it and a small keypad opens so you can type an exact tempo, like 200, then
   press SET. Tempos from 40 to 208 are accepted, the same range as the slider. If the metronome
   is running, it switches to the new tempo on the next beat.
   Delete this whole block to go back to the slider only.
------------------------------------------------------------------- */
(function () {
  function setUpMetronomeKeypad() {
    const slider = document.getElementById('bpm');
    const readout = document.getElementById('bpmv');
    if (!slider || !readout || document.getElementById('bpm-tap')) return;

    const MIN = Number(slider.min) || 40;
    const MAX = Number(slider.max) || 208;
    const MAX_DIGITS = String(MAX).length;
    const RANGE_NOTE = MIN + ' to ' + MAX + ' BPM';

    // The CSS vars come from the site's stylesheet; the fallbacks keep it readable if they're missing.
    const style = document.createElement('style');
    style.textContent = `
      .bpm-tap {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        margin: 14px 0 0;
        padding: 8px 16px 8px 18px;
        background: var(--bg, #050505);
        color: var(--hi, #d4e2ff);
        border: 1px solid var(--rule2, #22408f);
        border-radius: 999px;
        cursor: pointer;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        transition: border-color .15s, background .15s;
      }
      .bpm-tap:hover {
        border-color: var(--blue, #2f6bff);
        background: var(--panel2, #0e1424);
      }
      .bpm-tap output {
        min-width: 1.6em;
        text-align: right;
        font: 500 30px/1 var(--serif, Georgia, serif);
        letter-spacing: -.03em;
        font-variant-numeric: lining-nums tabular-nums;
        color: var(--hi, #d4e2ff);
      }
      .bpm-tap .bpm-unit {
        font: 600 11px var(--mono, monospace);
        letter-spacing: .14em;
        color: var(--dim, #6b8bd1);
      }
      .bpm-tap svg {
        width: 18px;
        height: 18px;
        flex: none;
        color: var(--blue, #2f6bff);
      }
      .bpm-pad {
        position: fixed;
        inset: 0;
        z-index: 9000;
        display: grid;
        place-items: center;
        padding: 20px;
        overflow: auto;
        background: rgba(5, 5, 5, .8);
      }
      .bpm-pad[hidden] {
        display: none;
      }
      .bpm-card {
        width: min(100%, 320px);
        padding: 20px 20px 22px;
        background: var(--panel, #090c14);
        border: 1px solid var(--blue, #2f6bff);
        border-radius: 24px;
        outline: 0;
      }
      .bpm-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .bpm-top b {
        font: 500 11px var(--mono, monospace);
        letter-spacing: .16em;
        text-transform: uppercase;
        color: var(--dim, #6b8bd1);
      }
      .bpm-x {
        width: 32px;
        height: 32px;
        display: grid;
        place-items: center;
        background: none;
        border: 1px solid transparent;
        border-radius: 8px;
        font-size: 24px;
        line-height: 1;
        color: var(--dim, #6b8bd1);
        cursor: pointer;
      }
      .bpm-x:hover {
        border-color: var(--rule2, #22408f);
        color: var(--hi, #d4e2ff);
      }
      .bpm-screen {
        display: flex;
        align-items: baseline;
        justify-content: center;
        gap: 10px;
        margin: 12px 0 0;
        padding: 14px 10px;
        background: var(--bg, #050505);
        border: 1px solid var(--rule2, #22408f);
        border-radius: 14px;
      }
      .bpm-screen.bad {
        animation: bpmshake .3s;
      }
      @keyframes bpmshake {
        25% { transform: translateX(-7px); }
        75% { transform: translateX(7px); }
      }
      .bpm-num {
        font: 500 54px/1 var(--serif, Georgia, serif);
        letter-spacing: -.03em;
        font-variant-numeric: lining-nums tabular-nums;
        color: var(--hi, #d4e2ff);
      }
      .bpm-num.ph {
        color: var(--dim, #6b8bd1);
      }
      .bpm-screen .bpm-unit {
        font: 600 12px var(--mono, monospace);
        letter-spacing: .14em;
        color: var(--dim, #6b8bd1);
      }
      .bpm-msg {
        min-height: 20px;
        margin: 8px 0 12px;
        text-align: center;
        font: 12px var(--mono, monospace);
        color: var(--dim, #6b8bd1);
      }
      .bpm-msg.bad {
        color: #ff8f8f;
      }
      .bpm-keys {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
      }
      .bpm-keys button {
        height: 56px;
        border: 1px solid var(--blue, #2f6bff);
        border-radius: 14px;
        background: var(--panel, #090c14);
        color: var(--hi, #d4e2ff);
        font: 500 24px var(--serif, Georgia, serif);
        cursor: pointer;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }
      .bpm-keys button:active {
        background: var(--blue, #2f6bff);
        color: #050505;
      }
      .bpm-keys .fn {
        font: 600 11px var(--mono, monospace);
        letter-spacing: .08em;
        color: var(--blue, #2f6bff);
      }
      .bpm-keys .go {
        background: var(--blue, #2f6bff);
        color: #050505;
      }
    `;
    document.head.appendChild(style);

    // The tempo number becomes a button. The number itself moves into it, so the slider keeps updating it.
    const oldLabel = readout.closest('label');
    const tap = document.createElement('button');
    tap.type = 'button';
    tap.id = 'bpm-tap';
    tap.className = 'bpm-tap';
    tap.title = 'Tap to type an exact tempo';
    tap.setAttribute('aria-haspopup', 'dialog');
    const unit = document.createElement('span');
    unit.className = 'bpm-unit';
    unit.textContent = 'BPM';
    tap.appendChild(readout);
    tap.appendChild(unit);
    tap.insertAdjacentHTML('beforeend',
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="currentColor">' +
      [6, 12, 18].map((y) => [6, 12, 18].map((x) => '<circle cx="' + x + '" cy="' + y + '" r="1.8"/>').join('')).join('') +
      '</g></svg>');
    slider.parentNode.insertBefore(tap, oldLabel || slider);
    if (oldLabel && !oldLabel.contains(slider)) oldLabel.hidden = true;
    slider.setAttribute('aria-label', 'Tempo in beats per minute');

    const keys = [
      ['1'], ['2'], ['3'], ['4'], ['5'], ['6'], ['7'], ['8'], ['9'],
      ['DEL', 'fn', 'Delete'], ['0'], ['SET', 'fn go', 'Set tempo']
    ].map(([key, cls, name]) =>
      '<button type="button" data-key="' + key + '"' + (cls ? ' class="' + cls + '"' : '') + (name ? ' aria-label="' + name + '"' : '') + '>' + key + '</button>'
    ).join('');

    const overlay = document.createElement('div');
    overlay.className = 'bpm-pad';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="bpm-card" role="dialog" aria-modal="true" aria-label="Type a tempo" tabindex="-1">' +
        '<div class="bpm-top"><b>Type a tempo</b><button type="button" class="bpm-x" data-key="CLOSE" aria-label="Close">&times;</button></div>' +
        '<div class="bpm-screen" aria-live="polite" aria-atomic="true"><span class="bpm-num"></span><span class="bpm-unit">BPM</span></div>' +
        '<p class="bpm-msg" role="status"></p>' +
        '<div class="bpm-keys">' + keys + '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    const card = overlay.querySelector('.bpm-card');
    const screen = overlay.querySelector('.bpm-screen');
    const number = overlay.querySelector('.bpm-num');
    const message = overlay.querySelector('.bpm-msg');

    let entered = '';
    let held = [];           // page sections made inert while the keypad is open
    let savedOverflow = '';

    function showNote() {
      message.textContent = RANGE_NOTE;
      message.classList.remove('bad');
    }

    function render() {
      // Before anything is typed, the current tempo shows dimmed
      number.textContent = entered || slider.value;
      number.classList.toggle('ph', !entered);
    }

    function addDigit(digit) {
      if (entered === '' && digit === '0') return; // no leading zeros
      if (entered.length >= MAX_DIGITS) return;
      entered += digit;
      showNote();
      render();
    }

    function deleteDigit() {
      entered = entered.slice(0, -1);
      showNote();
      render();
    }

    function open() {
      entered = '';
      showNote();
      render();
      savedOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      held = Array.from(document.body.children).filter((element) => element !== overlay && !element.inert);
      held.forEach((element) => { element.inert = true; });
      overlay.hidden = false;
      card.focus();
    }

    function close() {
      overlay.hidden = true;
      held.forEach((element) => { element.inert = false; });
      held = [];
      document.documentElement.style.overflow = savedOverflow;
      tap.focus();
    }

    function apply() {
      if (!entered) { close(); return; } // nothing typed, so keep the current tempo
      const tempo = parseInt(entered, 10);
      if (tempo < MIN || tempo > MAX) {
        message.textContent = tempo + ' is out of range. Try ' + MIN + ' to ' + MAX + '.';
        message.classList.add('bad');
        screen.classList.remove('bad');
        void screen.offsetWidth; // lets the shake restart
        screen.classList.add('bad');
        return;
      }
      slider.value = String(tempo);
      // The site's own slider code listens for these, so the number and the metronome follow along
      slider.dispatchEvent(new Event('input', { bubbles: true }));
      slider.dispatchEvent(new Event('change', { bubbles: true }));
      readout.textContent = slider.value;
      close();
    }

    // Runs in the capture phase so the site's own keyboard shortcuts (valves, etc.) don't fire underneath
    function handleKeydown(event) {
      if (overlay.hidden) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return; // leave browser shortcuts alone
      event.stopPropagation();
      const key = event.key;
      if (key === 'Tab' || key === ' ') return; // Space presses whichever key is focused
      if (/^[0-9]$/.test(key)) addDigit(key);
      else if (key === 'Backspace' || key === 'Delete') deleteDigit();
      else if (key === 'Enter') apply();
      else if (key === 'Escape') close();
      else return;
      event.preventDefault();
    }

    tap.addEventListener('click', open);
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) { close(); return; } // tapping outside the card closes it
      const button = event.target.closest('button');
      if (!button) return;
      const key = button.dataset.key;
      if (key === 'DEL') deleteDigit();
      else if (key === 'SET') apply();
      else if (key === 'CLOSE') close();
      else addDigit(key);
    });
    document.addEventListener('keydown', handleKeydown, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setUpMetronomeKeypad);
  else setUpMetronomeKeypad();
})();
/* ------------------------------------------------------------------
   Metronome sounds
   Adds a "Click sound" drop-down under "Beats per bar" so you can pick what the metronome sounds like:
   Classic click (the original), Woodblock, Clave, Cowbell, Beep or Hi-hat. Every sound is made right in
   the browser, so there is nothing to download. Beat 1 of each bar is higher or stronger than the rest.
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
    ['hat', 'Hi-hat']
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

    // ----- the sounds -----
    let noise = null;
    let noiseFor = null;
    function noiseBuffer(c) {
      if (!noise || noiseFor !== c) {
        noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.3), c.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        noiseFor = c;
      }
      return noise;
    }

    // A volume envelope: quick rise, optional hold, then a fade to silence. Peaks stay under 1 so nothing clips.
    function envelope(c, t, peak, hold, end) {
      const gain = c.createGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.002);
      if (hold > 0) gain.gain.setValueAtTime(peak, t + 0.002 + hold);
      gain.gain.exponentialRampToValueAtTime(0.001, t + end);
      gain.connect(c.destination);
      return gain;
    }

    function tone(c, type, freq, t, end, target) {
      const osc = c.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      osc.connect(target);
      osc.start(t);
      osc.stop(t + end + 0.02);
    }

    const PLAY = {
      // Warm, round knock with a quick-fading overtone
      wood(c, t, accent) {
        const f = accent ? 900 : 700;
        const out = envelope(c, t, 0.7, 0, 0.13);
        tone(c, 'sine', f, t, 0.13, out);
        const over = c.createGain();
        over.gain.value = 0.3;
        over.connect(out);
        tone(c, 'sine', f * 2.4, t, 0.13, over);
      },
      // Bright, sharp tap
      clave(c, t, accent) {
        const f = accent ? 2900 : 2300;
        const out = envelope(c, t, 0.6, 0.004, 0.09);
        tone(c, 'sine', f, t, 0.09, out);
        const over = c.createGain();
        over.gain.value = 0.35;
        over.connect(out);
        tone(c, 'sine', f * 2.01, t, 0.09, over);
      },
      // Two square waves through a band-pass filter, like a drum machine cowbell
      cowbell(c, t, accent) {
        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 900;
        filter.Q.value = 0.8;
        const gain = c.createGain();
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.9, t + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.25, t + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        filter.connect(gain);
        gain.connect(c.destination);
        const mix = c.createGain();
        mix.gain.value = 0.5;
        mix.connect(filter);
        tone(c, 'square', accent ? 659 : 587, t, 0.32, mix);
        tone(c, 'square', accent ? 988 : 845, t, 0.32, mix);
      },
      // Plain electronic beep
      beep(c, t, accent) {
        const out = envelope(c, t, 0.8, 0.055, 0.09);
        tone(c, 'sine', accent ? 1500 : 1000, t, 0.09, out);
      },
      // A short burst of high-frequency noise. Beat 1 rings a little longer.
      hat(c, t, accent) {
        const source = c.createBufferSource();
        source.buffer = noiseBuffer(c);
        const filter = c.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = accent ? 6000 : 7000;
        const end = accent ? 0.14 : 0.06;
        const out = envelope(c, t, 0.9, 0, end);
        source.connect(filter);
        filter.connect(out);
        source.start(t);
        source.stop(t + end + 0.02);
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
   A small blue light sits beside the counting number and flashes on every beat. Beat 1 of the bar
   flashes a little bigger and brighter than the rest. It flashes exactly when the number changes,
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
