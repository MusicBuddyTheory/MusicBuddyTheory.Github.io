/* PRODUCTS FOR MUSIC. Edit this file to change the shop section. No other file needs to change.
   1. Put your Amazon Associates tracking ID between the quotes below (looks like yourname-20).
      Leave it empty and the links still work, they just do not earn anything yet.
   2. Each product is: name, for (who uses it), price (a typical price, check the real one on the store),
      text (what it is), q (the search words the link uses), icon (a drawing id from ICONS below).
   Links are search links, so they never break when a store changes a product page. */
window.MB_AFFILIATE = { amazon: '' };

window.MB_PRODUCTS = [
  { name: 'Valve oil', for: 'Trumpet, horn, euphonium, tuba', price: 'About $6', icon: 'oil',
    text: 'Thin oil that keeps piston valves moving fast and quiet. A few drops on each valve before you play.',
    q: 'brass valve oil trumpet' },
  { name: 'Slide cream', for: 'Trombone', price: 'About $7', icon: 'cream',
    text: 'A cream you rub on the inner slide so it glides smoothly. Mist with a little water to keep it slick.',
    q: 'trombone slide cream' },
  { name: 'Cork grease', for: 'Flute, clarinet, saxophone', price: 'About $3', icon: 'grease',
    text: 'A small stick of wax you rub on the cork joints so the pieces slide together without tearing the cork.',
    q: 'cork grease woodwind' },
  { name: 'Reeds', for: 'Clarinet, saxophone', price: 'About $30 a box', icon: 'reeds',
    text: 'The thin piece of cane that vibrates to make the sound. Ask your director which strength to buy; 2.5 is a common start.',
    q: 'clarinet reeds box of 10' },
  { name: 'Cleaning swab', for: 'Clarinet, saxophone, flute', price: 'About $10', icon: 'swab',
    text: 'A weighted cloth you pull through the instrument after playing to dry out the moisture.',
    q: 'woodwind cleaning swab' },
  { name: 'Clip-on tuner', for: 'Every instrument', price: 'About $15', icon: 'tuner',
    text: 'Clips onto your instrument and shows whether you are sharp or flat, even in a loud band room.',
    q: 'clip on tuner instrument' },
  { name: 'Metronome', for: 'Every instrument', price: 'About $20', icon: 'metro',
    text: 'Clicks a steady beat so you can practice in time. Start slow and speed up a little each day.',
    q: 'digital metronome' },
  { name: 'Folding music stand', for: 'Every instrument', price: 'About $25', icon: 'stand',
    text: 'A light stand that folds flat and fits in a bag. Good for practicing at home at the right height.',
    q: 'folding music stand' },
  { name: 'Rosin', for: 'Violin, viola, cello, bass', price: 'About $8', icon: 'rosin',
    text: 'Sticky resin you rub on the bow hair so it grips the string and makes a clear sound.',
    q: 'violin rosin' },
  { name: 'Drumsticks', for: 'Percussion', price: 'About $10', icon: 'sticks',
    text: 'The classic 5A pair is a good all-round size for snare practice and a practice pad.',
    q: 'drumsticks 5A' }
];

/* Simple drawings, one per product. They use the page colours, so nothing to download. */
window.MB_ICONS = {
  oil: '<rect x="22" y="26" width="20" height="30" rx="5"/><rect x="28" y="17" width="8" height="10" rx="2"/><path d="M30 5h4v12h-4z"/><path d="M32 33c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" style="fill:var(--cut)"/>',
  cream: '<rect x="20" y="14" width="24" height="34" rx="4"/><path d="M20 48h24v7H20z"/><rect x="26" y="7" width="12" height="8" rx="2"/><rect x="24" y="24" width="16" height="14" rx="3" style="fill:var(--cut)"/><path d="M20 51h24" style="stroke:var(--cut);stroke-width:1.2"/>',
  grease: '<rect x="23" y="28" width="18" height="28" rx="4"/><path d="M26 28V19a6 6 0 0 1 12 0v9z"/><path d="M23 33h18" style="stroke:var(--cut);stroke-width:1.5"/><rect x="27" y="40" width="10" height="9" rx="2" style="fill:var(--cut)"/>',
  reeds: '<g id="rd"><path d="M25 56V22q0-14 7-14t7 14v34z"/><path d="M25 38h14M32 22v16" style="stroke:var(--cut);stroke-width:1.3;fill:none"/></g><g transform="rotate(-20 32 58)"><use href="#rd" opacity=".55"/></g><g transform="rotate(20 32 58)"><use href="#rd" opacity=".55"/></g>',
  swab: '<circle cx="32" cy="10" r="5"/><path d="M32 14v18" style="stroke:currentColor;stroke-width:2.4;fill:none"/><path d="M16 56V38q0-6 6-6h20q6 0 6 6v18q-5 3-10 0t-10 0-10 0z"/><path d="M22 42h20M22 48h20" style="stroke:var(--cut);stroke-width:1.2"/>',
  tuner: '<rect x="8" y="12" width="48" height="30" rx="6"/><rect x="14" y="18" width="36" height="16" rx="3" style="fill:var(--cut)"/><path d="M32 30V22M24 30l-3-6M40 30l3-6" style="stroke:currentColor;stroke-width:2;fill:none"/><path d="M24 42v8h16v-8" style="fill:none;stroke:currentColor;stroke-width:4"/><rect x="20" y="50" width="24" height="6" rx="2"/>',
  metro: '<path d="M17 57 25 9h14l8 48z"/><path d="M32 49 42 16" style="stroke:var(--cut);stroke-width:3;fill:none"/><rect x="37" y="20" width="8" height="7" rx="1.5" style="fill:var(--cut)"/><rect x="21" y="53" width="22" height="4" rx="1.5"/>',
  stand: '<rect x="8" y="6" width="48" height="30" rx="3"/><path d="M14 14h36M14 20h36M14 26h36" style="stroke:var(--cut);stroke-width:1.2"/><rect x="30" y="36" width="4" height="14"/><path d="M32 49 14 59M32 49l18 10M32 49v10" style="stroke:currentColor;stroke-width:3;fill:none"/>',
  rosin: '<rect x="10" y="22" width="44" height="30" rx="7"/><path d="M18 30h14" style="stroke:var(--cut);stroke-width:3;fill:none"/><ellipse cx="32" cy="42" rx="14" ry="5" style="fill:var(--cut)"/><path d="M6 12h52" style="stroke:currentColor;stroke-width:2;fill:none"/>',
  sticks: '<path d="M10 54 48 14M54 54 16 14" style="stroke:currentColor;stroke-width:4.5;fill:none"/><circle cx="50" cy="12" r="5.5"/><circle cx="14" cy="12" r="5.5"/>'
};
