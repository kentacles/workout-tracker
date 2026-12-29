/* The character and the game board. fit runs 0 to 1 and changes the character's build. gear is the count of rewards reached. */
var WT = globalThis.WT = globalThis.WT || {};
{
const mix = (a, b, t) => +(a + (b - a) * t).toFixed(1);
WT.GEAR = ['Headband', 'Sunglasses', 'Surfboard', 'Basketball', 'Gold chain', 'Crown'];
WT.avatar = (fit, gear, inner) => {
  const t = Math.max(0, Math.min(1, fit)), sh = mix(19, 34, t), wa = mix(20, 18, t), arm = mix(8, 17, t), leg = mix(11, 17, t), skin = '#e3a877', dk = '#c98856', c = 60;
  const ay = 84, arms = [-1, 1].map(s => {
    const x = c + s * sh, ex = c + s * (sh + mix(7, 13, t)), hx = c + s * (sh + mix(5, 6, t));
    return `<path d="M${x},${ay} L${ex},${ay + 17} L${hx},${ay + 34}" fill="none" stroke="${skin}" stroke-width="${arm}" stroke-linecap="round" stroke-linejoin="round"/>` + (t > .3 ? `<path d="M${ex + s * arm * .1},${ay + 8} q${s * -4},5 0,11" fill="none" stroke="${dk}" stroke-width="2" stroke-linecap="round"/>` : '');
  }).join('');
  const body = `${gear > 2 ? `<g><path d="M103,18 C119,50 119,112 103,142 C87,112 87,50 103,18Z" fill="#fff"/><path d="M103,18 C110,50 110,112 103,142 C96,112 96,50 103,18Z" fill="#ff7a1a"/></g>` : ''}
  <ellipse cx="${c}" cy="143" rx="${mix(24, 32, t)}" ry="4" fill="#0003"/>
  ${[-1, 1].map(s => `<path d="M${c + s * 9},116 L${c + s * 11},138" stroke="${skin}" stroke-width="${leg}" stroke-linecap="round"/><path d="M${c + s * 10},141 h${s * 6}" stroke="${dk}" stroke-width="6" stroke-linecap="round"/>`).join('')}
  ${arms}
  <path d="M${c - sh},80 Q${c},${mix(76, 68, t)} ${c + sh},80 Q${c + sh + 2},94 ${c + wa},110 L${c - wa},110 Q${c - sh - 2},94 ${c - sh},80Z" fill="${skin}"/>
  ${t > .2 ? `<path d="M${c - sh * .62},91 q${sh * .3},6 ${sh * .6},0 q${sh * .3},6 ${sh * .6},0" fill="none" stroke="${dk}" stroke-width="2.2" stroke-linecap="round"/>` : ''}
  ${t > .55 ? `<path d="M${c},95 v13 M${c - 7},100 h14 M${c - 6},106 h12" stroke="${dk}" stroke-width="1.8" stroke-linecap="round"/>` : ''}
  <path d="M${c - wa - 1},107 h${wa * 2 + 2} l2,20 h-${wa - 1} l-3,-8 l-3,8 h-${wa - 1}Z" fill="#ff7a1a"/><path d="M${c - wa - 1},107 h${wa * 2 + 2} v4 h-${wa * 2 + 2}Z" fill="#fff"/>
  ${gear > 4 ? `<path d="M${c - 11},76 q11,17 22,0" fill="none" stroke="#ffcf3f" stroke-width="3"/>` : ''}
  <circle cx="${c - 27}" cy="50" r="6" fill="${dk}"/><circle cx="${c + 27}" cy="50" r="6" fill="${dk}"/>
  <path d="M${c - 27},44 Q${c - 27},20 ${c},20 Q${c + 27},20 ${c + 27},44 Q${c + 27},75 ${c},75 Q${c - 27},75 ${c - 27},44Z" fill="${skin}"/>
  <path d="M${c - 29},44 Q${c - 33},14 ${c - 4},13 Q${c + 8},7 ${c + 20},16 Q${c + 33},24 ${c + 28},44 Q${c + 22},30 ${c + 8},31 Q${c - 8},36 ${c - 18},30 Q${c - 26},34 ${c - 29},44Z" fill="#33211a"/>
  ${gear > 0 ? `<path d="M${c - 28},36 Q${c},27 ${c + 28},36 l0,7 Q${c},34 ${c - 28},43Z" fill="#17a2a8"/>` : ''}
  ${gear > 1 ? `<path d="M${c - 21},45 h18 v5 q0,8 -9,8 q-9,0 -9,-8Z M${c + 3},45 h18 v5 q0,8 -9,8 q-9,0 -9,-8Z M${c - 4},47 h8" fill="#0b2a30" stroke="#0b2a30" stroke-width="2"/><path d="M${c - 17},48 l5,0 M${c + 7},48 l5,0" stroke="#7fdbe0" stroke-width="2.4" stroke-linecap="round"/>` : `<circle cx="${c - 11}" cy="51" r="3.6" fill="#0b2a30"/><circle cx="${c + 11}" cy="51" r="3.6" fill="#0b2a30"/><circle cx="${c - 10}" cy="50" r="1.2" fill="#fff"/><circle cx="${c + 12}" cy="50" r="1.2" fill="#fff"/>`}
  <path d="M${c - 8},62 q8,8 16,0" fill="none" stroke="#7b3b20" stroke-width="2.6" stroke-linecap="round"/><circle cx="${c - 19}" cy="60" r="4" fill="#f08a6a88"/><circle cx="${c + 19}" cy="60" r="4" fill="#f08a6a88"/>
  ${gear > 3 ? `<g><circle cx="15" cy="131" r="13" fill="#ef6c12"/><path d="M2,131 h26 M15,118 v26 M6,122 q8,9 0,18 M24,122 q-8,9 0,18" fill="none" stroke="#5b2500" stroke-width="1.6"/></g>` : ''}
  ${gear > 5 ? `<path d="M${c - 18},17 l-3,-16 l10,8 l11,-12 l11,12 l10,-8 l-3,16Z" fill="#ffcf3f" stroke="#c98a00" stroke-width="1.5"/>` : ''}`;
  return inner ? body : `<svg class="av" viewBox="0 -4 120 152" role="img" aria-label="Your character">${body}</svg>`;
};
/* Rows are as long as the reward interval, so every reward sits at a turn in the path. Start is the sea at the bottom, finish is the court at the top. */
WT.board = (goal, n, fit, gear, crop) => {
  const per = goal.every, rows = Math.ceil(goal.total / per), rh = 82, topH = 96, W = 360, H = topH + rows * rh + 62, x0 = 46, dx = (W - 2 * x0) / Math.max(1, per - 1);
  const pos = i => { if (i <= 0) return [x0 - 4, H - 24]; const k = i - 1, r = Math.floor(k / per), c = k % per; return [per === 1 ? W / 2 : r % 2 ? W - x0 - c * dx : x0 + c * dx, H - 88 - r * rh]; };
  const pts = Array.from({ length: goal.total + 1 }, (_, i) => pos(i));
  const path = a => a.map((p, i) => { if (!i) return `M${p}`; const q = a[i - 1]; if (q[1] === p[1]) return `L${p}`; const o = Math.abs(q[0] - p[0]) < 30 ? (p[0] > W / 2 ? 30 : -30) : 0; return `C${q[0] + o},${q[1] - rh * .3} ${p[0] + o},${p[1] + rh * .3} ${p}`; }).join(' ');
  const end = pts[goal.total], shore = H - 58, me = pts[n], s = .56;
  const palm = (x, y, f) => `<g transform="translate(${x},${y}) scale(${f * .8},.8)"><path d="M0,0 Q7,-20 3,-40" fill="none" stroke="#8a5a34" stroke-width="6" stroke-linecap="round"/><path d="M3,-40 Q-14,-54 -24,-36 Q-12,-42 3,-40 Q-8,-28 -12,-22 Q4,-28 3,-40 Q22,-56 28,-36 Q16,-42 3,-40 Q16,-30 16,-20 Q2,-28 3,-40" fill="#1f8f63"/></g>`;
  const wave = (y, o) => `<path d="M-20,${y} ${Array.from({ length: 11 }, () => 'q9,-9 18,0 t18,0').join(' ')}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width="3" stroke-linecap="round"/>`;
  let deco = ''; for (let r = 0; r < rows; r++) { const y = H - 88 - r * rh - rh / 2 + 16; deco += r % 3 === 0 ? palm(r % 2 ? 250 : 110, y, r % 2 ? -1 : 1) : r % 3 === 1 ? `<g transform="translate(${r % 2 ? 206 : 150},${y - 10})"><path d="M-15,8 A15,15 0 0 1 15,8Z" fill="#e8503a"/><path d="M-5,8 A5,15 0 0 1 5,8Z" fill="#fff"/><path d="M0,8 v12" stroke="#8a5a34" stroke-width="3"/></g>` : `<g transform="translate(180,${y - 6}) rotate(68)"><ellipse rx="6" ry="21" fill="#17a2a8"/><path d="M0,-20 V20" stroke="#fff" stroke-width="2"/></g>`; }
  const spots = pts.slice(1).map(([x, y], k) => {
    const i = k + 1, rew = i % per === 0 || i === goal.total, past = i <= n;
    if (i === goal.total) return `<g><circle cx="${x}" cy="${y}" r="21" fill="#ffcf3f" stroke="#fff" stroke-width="4"/><path d="M${x - 8},${y - 10} h16 v6 q0,9 -8,9 q-8,0 -8,-9Z M${x - 2},${y + 4} h4 v4 h5 v3 h-14 v-3 h5Z" fill="#8a4b00"/></g>`;
    if (rew) return `<g><circle cx="${x}" cy="${y}" r="18" fill="${past ? '#0c7a56' : '#ff7a1a'}" stroke="#fff" stroke-width="4"/>${past ? `<path d="M${x - 7},${y} l5,6 l9,-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${x - 9},${y - 4} h18 v4 h-18Z M${x - 7},${y + 1.5} h14 v7 h-14Z M${x},${y - 4} q-9,-8 -6,-1 M${x},${y - 4} q9,-8 6,-1" fill="#fff" stroke="#fff" stroke-width="1"/>`}</g>`;
    return `<circle cx="${x}" cy="${y}" r="12.5" fill="${past ? '#0c7a56' : '#fff'}" stroke="${past ? '#fff' : '#d8a955'}" stroke-width="3"/><text x="${x}" y="${y + 4.6}" text-anchor="middle" font-size="13" fill="${past ? '#fff' : '#6b4a14'}">${i}</text>`;
  }).join('');
  const ch = Math.min(H, 300), top = crop ? Math.max(0, Math.min(H - ch, me[1] - 190)) : 0;
  return `<svg class="board" viewBox="0 ${top} ${W} ${crop ? ch : H}" role="img" aria-label="Game board: space ${n} of ${goal.total}">
  <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2bb3bd"/><stop offset="1" stop-color="#0b7285"/></linearGradient><linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0c97e"/><stop offset="1" stop-color="#f8e0ac"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sand)"/><rect width="${W}" height="${topH - 6}" fill="#c4662f"/><path d="M0,${topH - 6} H${W}" stroke="#fff" stroke-width="4"/><path d="M110,${topH - 6} V44 H250 V${topH - 6}" fill="#a94f1f" stroke="#fff" stroke-width="3"/>
  <g><path d="M180,60 V30" stroke="#33484c" stroke-width="6"/><rect x="146" y="4" width="68" height="40" rx="4" fill="#fff" stroke="#33484c" stroke-width="3"/><rect x="167" y="16" width="26" height="18" fill="none" stroke="#e8503a" stroke-width="3"/><path d="M166,40 h28" stroke="#ff4f00" stroke-width="5" stroke-linecap="round"/><path d="M168,42 l5,18 h14 l5,-18 M174,42 l8,18 M186,42 l-8,18" fill="none" stroke="#fff" stroke-width="2"/></g>
  <path d="M0,${shore} Q60,${shore - 12} 120,${shore} T240,${shore} T360,${shore} V${H} H0Z" fill="#fff"/><path d="M0,${shore + 7} Q60,${shore - 5} 120,${shore + 7} T240,${shore + 7} T360,${shore + 7} V${H} H0Z" fill="url(#sea)"/>${wave(H - 26, .55)}${wave(H - 10, .35)}
  ${deco}
  <path d="${path(pts)}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path d="${path(pts.slice(0, n + 1))}" fill="none" stroke="#0c7a56" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  ${spots}
  <g id="me" transform="translate(${me[0] - 60 * s},${me[1] - 139 * s}) scale(${s})"><g class="bob">${WT.avatar(fit, gear, true)}</g></g></svg>`;
};
}
