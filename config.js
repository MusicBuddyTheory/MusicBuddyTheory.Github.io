/* Your settings. This file is separate from app.js on purpose: when you update app.js, this file is not touched,
   so your Worker link stays connected. Paste your Cloudflare Worker URL between the quotes (see the README, "Make Mel a real AI chatbot").
   Example: window.MEL_API = 'https://mel-worker.yourname.workers.dev'; */
window.MEL_API = '';


/* ------------------------------------------------------------------
   Front code screen
   Visitors must enter one of 12 four-digit codes before they can see the site. Once a code is
   accepted, that browser stays unlocked for 30 days. The codes are stored scrambled (salted
   SHA-256), not as plain numbers.
   This is a casual door, not real security: anyone who knows how can get around it.
   Delete this whole block to remove the screen.
------------------------------------------------------------------- */
(function () {
  const SALT = 'mbt-gate-v1:';
  const KEY = 'mb-gate-ok';
  const DAYS = 30;
  const HASHES = [
    '98bc01f2809d70e0ea0304dfb4098756cac4bb9288c314d3a481686bf4493b97',
    '04363ff512971da7a9e43d9ad7e5b81e3358cb3204d118b3700cf7410e49e04b',
    'b88885187aedcda535ba6eca49f16ca53232ef552e9a7250d490743d299a2d5f',
    '8aeaf12cf7baf66f6ddaab7da42a62f16a7c6504233e96b7a5dbb99a62881746',
    'eb9037f5c0b1c0e8c5da7b7b92444b6c107d3d2ce27bfd63d260fc690abc1f2b',
    'baab6b484e16a6e5d667442c0ded0e41e62477760d0e6a3505ec1cb9fe328857',
    '0da92bd8ab2486870a216fcc6cb7cfd6049248590891cecfe553ada83eeb2ca7',
    'bebfb504065d1de64925d67c344e19a6415c3d755ca9104eb38838de7d1cf88a',
    '7435e559e00a86e703db58e71959728e12a36b7ad4d0d7c9afb8245a4c52a8fe',
    '42fb7d6902747ca7971d19ecd2e3b96d9b93444b48d68a692d0a536b62b47e73',
    '4df1923e6a0540769c48de1e88a8d8ba8b3752019284ed4cb0b4836ee50a5b92',
    'f7adee9bd0b7035af1ecbb4df33a86950260ee39307317fd52b4c764cedf3580'
  ];

  const CODE_LENGTH = 4;
  const MAX_FAILED_ATTEMPTS = 5;
  const COOLDOWN_MS = 30 * 1000;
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
      gap: 12px;
      justify-content: center;
      margin: 0 0 10px;
    }
    .gate-dots i {
      width: 54px;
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

  async function sha256Hex(text) {
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  function buildGate() {
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'DEL'];
    const keypad = labels.map((label) => {
      const extraClass = label.length > 1 ? ' class="fn"' : '';
      return `<button type="button" data-key="${label}"${extraClass}>${label}</button>`;
    }).join('');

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
        <p>Type the 4-digit code you were given.</p>
        <div class="gate-dots" aria-live="polite"><i></i><i></i><i></i><i></i></div>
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
    let failedAttempts = 0;
    let lockedUntil = 0;
    let checking = false;

    function renderDigits() {
      digitBoxes.forEach((box, index) => {
        box.textContent = index < entered.length ? BULLET : '';
        box.className = index === entered.length ? 'on' : ''; // highlight the box being filled
      });
    }

    function unlock() {
      try { localStorage.setItem(KEY, String(Date.now())); } catch (error) { /* can't remember them; that's fine */ }
      document.removeEventListener('keydown', handleKeydown, true);
      pageSections.forEach((element) => { element.inert = false; });
      document.documentElement.style.overflow = '';
      gate.remove();
    }

    function rejectCode() {
      failedAttempts++;
      checking = false;
      entered = '';

      // Remove and re-add the class so the shake restarts; reading offsetWidth forces a reflow in between
      dotsRow.classList.remove('bad');
      void dotsRow.offsetWidth;
      dotsRow.classList.add('bad');

      if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
        failedAttempts = 0;
        lockedUntil = Date.now() + COOLDOWN_MS;
        message.textContent = 'Too many tries. Please wait 30 seconds.';
        setTimeout(() => { message.textContent = ''; }, COOLDOWN_MS);
      } else {
        message.textContent = "That code isn't right. Try again.";
      }
      renderDigits();
    }

    async function checkCode() {
      checking = true;
      const hash = await sha256Hex(SALT + entered);
      if (HASHES.includes(hash)) unlock();
      else rejectCode();
    }

    function addDigit(digit) {
      if (checking || Date.now() < lockedUntil || entered.length >= CODE_LENGTH) return;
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
      message.textContent = '';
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
  }

  if (isStillUnlocked()) return;
  // crypto.subtle only exists on secure (https) pages. Without it we can't check codes, so don't lock everyone out.
  if (!(window.crypto && crypto.subtle)) return;
  showGate();
})();


/* ------------------------------------------------------------------
   Page order
   Moves the Practice tools plate (metronome and tuning tones) to the top, right under the title,
   with the "On the stand" section right below it, above the instrument index and setup guides.
   The side menu is reordered and renumbered to match, so Tools is 01.
   Delete this whole block to put everything back where it was.
------------------------------------------------------------------- */
(function () {
  const tools = document.getElementById('tools');
  const bench = document.getElementById('bench');
  const instrumentIndex = document.querySelector('main .index');
  const nav = document.querySelector('nav.tabs');
  if (!tools || !instrumentIndex || !nav) return;

  const main = instrumentIndex.parentNode;
  main.insertBefore(tools, instrumentIndex);
  if (bench) main.insertBefore(bench, instrumentIndex);

  const toolsLink = nav.querySelector('a[href="#tools"]');
  const firstLink = nav.querySelector('a:not(.brand)');
  if (toolsLink && firstLink && toolsLink !== firstLink) nav.insertBefore(toolsLink, firstLink);

  // The numbers in the menu are plain text, so they need rewriting after the shuffle
  Array.from(nav.querySelectorAll('a:not(.brand)')).forEach((link, index) => {
    const number = link.querySelector('i');
    if (number) number.textContent = String(index + 1).padStart(2, '0');
  });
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
