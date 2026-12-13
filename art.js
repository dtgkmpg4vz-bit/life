'use strict';
/*
  The dashboard's art, all drawn in code (nothing is downloaded).
  - Rose window: a Gothic rose, the Church's own mandala, with the cross at its centre.
  - Waters: "the spirit of God moved over the waters" (Genesis 1:2), and Jung's picture of the unconscious.
  - Stars: "Look up to heaven and number the stars" (Genesis 15:5).
  - Jacob's ladder (Genesis 28:12) on Dreams, a labyrinth on Inner life, rays and a dove on Pray,
    and the vine (John 15:5) on Habits.
*/
window.ART = (() => {
  const f = n => (Math.round(n * 10) / 10).toString();
  const at = (cx, cy, r, deg) => { const a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const P = (r, deg) => at(300, 300, r, deg).map(f).join(' ');
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // keeps slow animations in step when a page is redrawn, so they never jump back to the start
  const phase = secs => `animation-delay:-${((Date.now() / 1000) % secs).toFixed(1)}s`;

  function rose(cls = '') {
    const o = [];
    [[296, 1.4], [289, .7], [248, 1.2], [241, .7], [152, 1.2], [145, .7], [64, 1.1], [30, .8]].forEach(([r, w]) => o.push(`<circle cx="300" cy="300" r="${r}" stroke-width="${w}"/>`));
    for (let i = 0; i < 24; i++) { const [x, y] = at(300, 300, 268.5, i * 15); o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="15.5"/><circle cx="${f(x)}" cy="${f(y)}" r="6" stroke-width=".6"/>`); }
    for (let i = 0; i < 12; i++) o.push(`<path d="M${P(64, i * 30)} L${P(241, i * 30)}" stroke-width=".8"/>`);
    for (let i = 0; i < 12; i++) {
      const a = i * 30 + 15;
      o.push(`<path d="M${P(152, a - 11)} Q${P(212, a - 12)} ${P(238, a)} Q${P(212, a + 12)} ${P(152, a + 11)}"/>`);
      const [x, y] = at(300, 300, 192, a);
      o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="15" stroke-width=".8"/>`);
      [0, 120, 240].forEach(t => { const [tx, ty] = at(x, y, 6.5, a + t); o.push(`<circle cx="${f(tx)}" cy="${f(ty)}" r="5.5" stroke-width=".5"/>`); });
    }
    for (let i = 0; i < 12; i++) { const [x, y] = at(300, 300, 104, i * 30 + 15); o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="38" stroke-width=".6"/>`); }
    o.push('<path d="M300 276 V324 M280 294 H320" stroke-width="2.4" stroke-linecap="round"/>');
    return `<svg class="rose ${cls}" viewBox="0 0 600 600" fill="none" stroke="currentColor" aria-hidden="true" style="${phase(360)}">${o.join('')}</svg>`;
  }

  function waves(cls = '') {
    const W = 2880, H = 240, L = [[120, 22, 360, 0], [148, 16, 480, 1.4], [172, 13, 288, 2.2], [196, 9, 720, .7]];
    const path = (y, a, wl, ph) => { let d = `M0 ${f(y + a * Math.sin(ph))}`; for (let x = 24; x <= W; x += 24) d += ` L${x} ${f(y + a * Math.sin(x / wl * 2 * Math.PI + ph))}`; return d; };
    return `<svg class="waves ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" style="${phase(90)}">${L.map(([y, a, wl, ph], i) => `<path d="${path(y, a, wl, ph)} L${W} ${H} L0 ${H} Z" fill="currentColor" fill-opacity="${(.022 + i * .012).toFixed(3)}" stroke="currentColor" stroke-opacity="${(.34 - i * .06).toFixed(2)}" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`;
  }

  function stars(n = 110) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const z = rnd(i + 900) > .93 ? 2.2 : .7 + rnd(i + 3) * 1.1;
      s += `<i style="left:${f(rnd(i) * 100)}%;top:${f(rnd(i + 500) * 100)}%;width:${f(z)}px;height:${f(z)}px;animation-delay:${f(-rnd(i + 77) * 8)}s;animation-duration:${f(4 + rnd(i + 33) * 6)}s"></i>`;
    }
    for (let i = 0; i < 9; i++) s += `<svg class="spark" viewBox="0 0 20 20" style="left:${f(rnd(i + 40) * 96)}%;top:${f(rnd(i + 60) * 90)}%;width:${f(8 + rnd(i + 80) * 8)}px;animation-delay:${f(-rnd(i + 90) * 7)}s"><path d="M10 0C10.7 7 13 9.3 20 10C13 10.7 10.7 13 10 20C9.3 13 7 10.7 0 10C7 9.3 9.3 7 10 0Z"/></svg>`;
    return `<div class="starfield">${s}</div>`;
  }

  function motes(n = 16) {
    let s = '';
    for (let i = 0; i < n; i++) s += `<span class="mote${rnd(i + 5) > .75 ? ' warm' : ''}" style="left:${f(rnd(i + 200) * 100)}%;animation-duration:${f(26 + rnd(i + 210) * 30)}s;animation-delay:${f(-rnd(i + 220) * 50)}s;--dx:${f((rnd(i + 230) - .5) * 120)}px;--s:${f(1.5 + rnd(i + 240) * 2.5)}px"></span>`;
    return `<div class="motes">${s}</div>`;
  }

  function background() {
    return `${stars()}<div class="bg-rose">${rose()}</div>${motes()}<div class="bg-waves">${waves()}</div>`;
  }

  // Jacob's ladder: "angels of God ascending and descending by it" (Genesis 28:12)
  function ladder() {
    const rungs = [];
    let y = 296, k = 0;
    while (y > 18) { rungs.push(`M${f(92 - 30 * y / 300)} ${f(y)} H${f(108 + 30 * y / 300)}`); y -= 19 - k * .6; k++; }
    return `<svg class="ladder" viewBox="0 0 200 300" fill="none" aria-hidden="true">
      <defs><linearGradient id="ldr" gradientUnits="userSpaceOnUse" x1="0" y1="300" x2="0" y2="0"><stop offset="0" stop-color="currentColor" stop-opacity=".6"/><stop offset=".85" stop-color="currentColor" stop-opacity=".08"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>
      <radialGradient id="ldl"><stop offset="0" stop-color="rgba(225,255,250,.5)"/><stop offset="1" stop-color="rgba(225,255,250,0)"/></radialGradient></defs>
      <ellipse cx="100" cy="0" rx="90" ry="70" fill="url(#ldl)"/>
      <g stroke="url(#ldr)"><path d="M62 300 L92 0 M138 300 L108 0" stroke-width="2"/><path d="${rungs.join(' ')}" stroke-width="1.2"/></g>
      ${[0, 1, 2].map(i => `<circle class="angel" cx="100" cy="${230 - i * 70}" r="2.2" fill="#e6fffb" style="animation-delay:${-i * 2.7}s"/>`).join('')}
    </svg>`;
  }

  // a labyrinth: the old Christian picture of the journey inward (and Jung's individuation)
  function labyrinth() {
    const o = [], c = 150;
    for (let i = 1; i <= 7; i++) {
      const r = 18 + i * 17, gap = 14 + 4 * (i % 2), start = (i * 97) % 360, a0 = start + gap / 2, a1 = start + 360 - gap / 2;
      const [x0, y0] = at(c, c, r, a0), [x1, y1] = at(c, c, r, a1);
      o.push(`<path d="M${f(x0)} ${f(y0)} A${r} ${r} 0 1 1 ${f(x1)} ${f(y1)}"/>`);
      if (i < 7) { const [wx0, wy0] = at(c, c, r, a1 + 4), [wx1, wy1] = at(c, c, r + 17, a1 + 4); o.push(`<path d="M${f(wx0)} ${f(wy0)} L${f(wx1)} ${f(wy1)}"/>`); }
      if (i % 2 && i < 7) { const [ax, ay] = at(c, c, r, start + 180), [bx, by] = at(c, c, r + 17, start + 180); o.push(`<path d="M${f(ax)} ${f(ay)} L${f(bx)} ${f(by)}" stroke-width=".7"/>`); }
    }
    for (let i = 0; i < 12; i++) { const [x, y] = at(c, c, 147, i * 30); o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="2.2" fill="currentColor" stroke="none"/>`); }
    o.push(`<circle cx="${c}" cy="${c}" r="12"/><path d="M${c} ${c - 7} V${c + 7} M${c - 5} ${c - 2} H${c + 5}" stroke-width="1.4"/>`);
    return `<svg class="labyrinth" viewBox="0 0 300 300" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">${o.join('')}</svg>`;
  }

  // light from above, and the Spirit descending like a dove (Matthew 3:16)
  function rays(dove = false, id = 'r') {
    const o = [];
    for (let i = 0; i < 19; i++) {
      const a = -54 + i * 6, len = 170 + rnd(i + 300) * 60, x = 150 + len * Math.sin(a * Math.PI / 180), y = len * Math.cos(a * Math.PI / 180);
      o.push(`<path d="M150 0 L${f(x)} ${f(y)}" stroke-opacity="${f(.25 + rnd(i + 310) * .5)}"/>`);
    }
    return `<svg class="rays" viewBox="0 0 300 240" fill="none" aria-hidden="true">
      <defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="230"><stop offset="0" stop-color="currentColor" stop-opacity=".9"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>
      <radialGradient id="${id}c"><stop offset="0" stop-color="rgba(230,255,250,.45)"/><stop offset="1" stop-color="rgba(230,255,250,0)"/></radialGradient></defs>
      <ellipse cx="150" cy="0" rx="90" ry="55" fill="url(#${id}c)"/>
      <g stroke="url(#${id}g)" stroke-width="1">${o.join('')}</g>
      ${dove ? `<g transform="translate(150 58)"><g class="dove" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" fill="rgba(230,255,250,.12)">
        <path d="M0 -4 C-10 -20 -26 -26 -40 -22 C-30 -16 -22 -8 -16 0 C-10 2 -4 2 0 0 C4 2 10 2 16 0 C22 -8 30 -16 40 -22 C26 -26 10 -20 0 -4 Z"/>
        <path d="M-5 -2 C-6 8 -3 18 0 24 C3 18 6 8 5 -2"/>
        <path d="M-4 -5 L0 -13 L4 -5"/>
      </g></g>` : ''}
    </svg>`;
  }

  // the vine and the branches (John 15:5)
  function vine() {
    const o = ['<path d="M300 8 C250 30 262 70 214 86 S150 104 140 150 S92 206 40 214" stroke-width="1.6"/>'];
    const leaf = (x, y, rot, s) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 C4 -9 14 -13 20 -8 C24 -14 33 -10 31 -2 C39 0 38 10 30 11 C31 19 21 22 17 15 C13 21 4 18 5 11 C-1 10 -3 4 0 0 Z"/><path d="M0 0 L22 2 M10 1 L17 -7 M14 2 L22 12" stroke-width=".6"/></g>`;
    o.push(leaf(250, 44, -20, 1), leaf(196, 92, 30, .9), leaf(150, 128, -60, .8), leaf(108, 182, 40, 1), leaf(64, 206, -10, .7));
    const spiral = (x, y, r, turns, dir) => { let d = ''; for (let t = 0; t <= turns * 2 * Math.PI; t += .25) { const rr = r * (1 - t / (turns * 2 * Math.PI)); d += `${d ? ' L' : 'M'}${f(x + dir * rr * Math.cos(t))} ${f(y + rr * Math.sin(t))}`; } return `<path d="${d}" stroke-width=".7"/>`; };
    o.push(spiral(232, 70, 10, 1.6, 1), spiral(170, 112, 8, 1.5, -1), spiral(84, 198, 9, 1.6, 1));
    const grapes = (x, y, s) => { const g = [`<path d="M${x} ${y - 12 * s} L${x} ${y - 4}" stroke-width=".7"/>`]; [[4, 0], [3, 1], [2, 2], [1, 3]].forEach(([n, row]) => { for (let k = 0; k < n; k++) g.push(`<circle cx="${f(x + (k - (n - 1) / 2) * 7.5 * s)}" cy="${f(y + row * 6.8 * s)}" r="${f(3.9 * s)}"/>`); }); return g.join(''); };
    o.push(grapes(214, 100, 1), grapes(140, 164, .85));
    return `<svg class="vine" viewBox="0 0 300 240" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">${o.join('')}</svg>`;
  }

  return { rose, waves, background, ladder, labyrinth, rays, vine, phase };
})();
