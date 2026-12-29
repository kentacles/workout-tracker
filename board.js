/* The character and the game board. fit runs 0 to 1 and changes the character's build. gear is the count of rewards reached. */
var WT = globalThis.WT = globalThis.WT || {};
{
const mix = (a, b, t) => +(a + (b - a) * t).toFixed(1);
WT.GEAR = ['Headband', 'Sunglasses', 'Surfboard', 'Basketball', 'Gold chain', 'Crown'];
/* How the character looks. Every part is optional: with nothing chosen it is the original character. */
WT.LOOK = {
  skin: [['porcelain', 'Very light', '#fbdcc4', '#e2ac8a'], ['light', 'Light', '#f0c09a', '#d49a70'], ['tan', 'Tan', '#e3a877', '#c98856'], ['olive', 'Medium brown', '#c68a58', '#a26a3c'], ['brown', 'Brown', '#96603a', '#734423'], ['deep', 'Deep brown', '#653d27', '#472716']],
  hair: [['short', 'Short'], ['buzz', 'Buzz cut'], ['curly', 'Curly'], ['afro', 'Afro'], ['bob', 'Chin length'], ['long', 'Long'], ['ponytail', 'Ponytail'], ['bun', 'Bun'], ['none', 'Bald']],
  color: [['black', 'Black', '#17141a'], ['darkbrown', 'Dark brown', '#33211a'], ['brown', 'Brown', '#6f4427'], ['red', 'Red', '#b14a22'], ['blond', 'Blond', '#e2b54f'], ['gray', 'Gray', '#a9adb3']],
};
const cloud = (pts, h) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${h}"/>`).join('');
/* Hair in two layers: [behind the head and body, over the forehead]. The head is centered on 60 and spans about 20 to 75. */
const HAIR = {
  short: h => ['', `<path d="M31,44 Q27,14 56,13 Q68,7 80,16 Q93,24 88,44 Q82,30 68,31 Q52,36 42,30 Q34,34 31,44Z" fill="${h}"/>`],
  buzz: h => ['', `<path d="M32.5,42 Q32,18 60,18 Q88,18 87.5,42 Q84,31 74,29 Q60,26 46,29 Q36,31 32.5,42Z" fill="${h}" fill-opacity=".85"/>`],
  curly: h => ['', cloud([[33, 38, 7], [36, 27, 8], [45, 19, 9], [57, 15, 10], [70, 17, 9.5], [81, 24, 9], [87, 36, 7], [48, 29, 6], [60, 27, 7], [72, 28, 6]], h)],
  afro: h => [cloud([[60, 32, 36], [30, 44, 12], [90, 44, 12]], h), `<path d="M32,42 Q33,16 60,15 Q87,16 88,42 Q82,30 60,29 Q38,30 32,42Z" fill="${h}"/>`],
  bob: h => [`<path d="M28,44 Q26,11 60,11 Q94,11 92,44 L93,70 Q88,77 78,73 H42 Q32,77 27,70Z" fill="${h}"/>`, `<path d="M31,52 Q27,15 60,13 Q93,15 89,52 Q86,36 72,27 Q56,38 38,36 Q33,42 31,52Z" fill="${h}"/>`],
  long: h => [`<path d="M28,44 Q26,11 60,11 Q94,11 92,44 Q92,76 97,97 Q84,104 75,96 H45 Q36,104 23,97 Q28,76 28,44Z" fill="${h}"/>`, `<path d="M31,54 Q27,15 60,13 Q93,15 89,54 Q85,38 66,24 Q52,38 36,40 Q33,44 31,54Z" fill="${h}"/>`],
  ponytail: h => [`<path d="M80,20 Q106,14 107,44 Q108,68 98,84 Q92,72 94,54 Q94,38 80,34Z" fill="${h}"/>`, `<path d="M31.5,44 Q28,14 60,13 Q92,14 88.5,44 Q82,27 60,27 Q38,27 31.5,44Z" fill="${h}"/>`],
  bun: h => [`<circle cx="60" cy="8" r="11" fill="${h}"/>`, `<path d="M31.5,44 Q28,14 60,13 Q92,14 88.5,44 Q82,27 60,27 Q38,27 31.5,44Z" fill="${h}"/>`],
  none: () => ['', ''],
};
WT.lookOf = (l = {}) => ({ sex: l.sex, skin: l.skin || 'tan', hair: l.hair || (l.sex === 'f' ? 'long' : 'short'), color: l.color || 'darkbrown' });
WT.avatar = (fit, gear, inner, look) => {
  const l = WT.lookOf(look), fem = l.sex === 'f', [, , skin, dk] = WT.LOOK.skin.find(x => x[0] === l.skin) || WT.LOOK.skin[2], hc = (WT.LOOK.color.find(x => x[0] === l.color) || WT.LOOK.color[1])[2], [back, front] = (HAIR[l.hair] || HAIR.short)(hc);
  const t = Math.max(0, Math.min(1, fit)), sh = fem ? mix(17, 27, t) : mix(19, 34, t), wa = fem ? mix(17, 16, t) : mix(20, 18, t), arm = fem ? mix(7.5, 13.5, t) : mix(8, 17, t), leg = mix(11, fem ? 16 : 17, t), c = 60;
  const ay = 84, arms = [-1, 1].map(s => {
    const x = c + s * sh, ex = c + s * (sh + mix(7, 13, t)), hx = c + s * (sh + mix(5, 6, t));
    return `<path d="M${x},${ay} L${ex},${ay + 17} L${hx},${ay + 34}" fill="none" stroke="${skin}" stroke-width="${arm}" stroke-linecap="round" stroke-linejoin="round"/>` + (t > .3 ? `<path d="M${ex + s * arm * .1},${ay + 8} q${s * -4},5 0,11" fill="none" stroke="${dk}" stroke-width="2" stroke-linecap="round"/>` : '');
  }).join('');
  const body = `${gear > 2 ? `<g><path d="M103,18 C119,50 119,112 103,142 C87,112 87,50 103,18Z" fill="#fff"/><path d="M103,18 C110,50 110,112 103,142 C96,112 96,50 103,18Z" fill="#ff7a1a"/></g>` : ''}
  ${back}<ellipse cx="${c}" cy="143" rx="${mix(24, 32, t)}" ry="4" fill="#0003"/>
  ${[-1, 1].map(s => `<path d="M${c + s * 9},116 L${c + s * 11},138" stroke="${skin}" stroke-width="${leg}" stroke-linecap="round"/><path d="M${c + s * 10},141 h${s * 6}" stroke="${dk}" stroke-width="6" stroke-linecap="round"/>`).join('')}
  ${arms}
  <path d="M${c - sh},80 Q${c},${mix(76, 68, t)} ${c + sh},80 Q${c + sh + 2},94 ${c + wa},110 L${c - wa},110 Q${c - sh - 2},94 ${c - sh},80Z" fill="${skin}"/>
  ${fem ? `<path d="M${c - sh * .62},77 Q${c - sh * .5},86 ${c},87 Q${c + sh * .5},86 ${c + sh * .62},77 L${c + sh * .9},79 Q${c + sh * .72},92 ${c + wa + .5},110 H${c - wa - .5} Q${c - sh * .72},92 ${c - sh * .9},79Z" fill="#fff"/>${t > .55 ? [-1, 1].map(s => `<path d="M${c + s * 13},128 q${s * 3},4 0,8" fill="none" stroke="${dk}" stroke-width="1.8" stroke-linecap="round"/>`).join('') : ''}` : ''}
  ${!fem && t > .2 ? `<path d="M${c - sh * .62},91 q${sh * .3},6 ${sh * .6},0 q${sh * .3},6 ${sh * .6},0" fill="none" stroke="${dk}" stroke-width="2.2" stroke-linecap="round"/>` : ''}
  ${!fem && t > .55 ? `<path d="M${c},95 v13 M${c - 7},100 h14 M${c - 6},106 h12" stroke="${dk}" stroke-width="1.8" stroke-linecap="round"/>` : ''}
  <path d="M${c - wa - 1},107 h${wa * 2 + 2} l2,20 h-${wa - 1} l-3,-8 l-3,8 h-${wa - 1}Z" fill="#ff7a1a"/><path d="M${c - wa - 1},107 h${wa * 2 + 2} v4 h-${wa * 2 + 2}Z" fill="#fff"/>
  ${gear > 4 ? `<path d="M${c - 11},76 q11,17 22,0" fill="none" stroke="#ffcf3f" stroke-width="3"/>` : ''}
  <circle cx="${c - 27}" cy="50" r="6" fill="${dk}"/><circle cx="${c + 27}" cy="50" r="6" fill="${dk}"/>
  <path d="M${c - 27},44 Q${c - 27},20 ${c},20 Q${c + 27},20 ${c + 27},44 Q${c + 27},75 ${c},75 Q${c - 27},75 ${c - 27},44Z" fill="${skin}"/>
  ${front}
  ${gear > 0 ? `<path d="M${c - 28},36 Q${c},27 ${c + 28},36 l0,7 Q${c},34 ${c - 28},43Z" fill="#17a2a8"/>` : ''}
  ${gear > 1 ? `<path d="M${c - 21},45 h18 v5 q0,8 -9,8 q-9,0 -9,-8Z M${c + 3},45 h18 v5 q0,8 -9,8 q-9,0 -9,-8Z M${c - 4},47 h8" fill="#0b2a30" stroke="#0b2a30" stroke-width="2"/><path d="M${c - 17},48 l5,0 M${c + 7},48 l5,0" stroke="#7fdbe0" stroke-width="2.4" stroke-linecap="round"/>` : `<circle cx="${c - 11}" cy="51" r="3.6" fill="#0b2a30"/><circle cx="${c + 11}" cy="51" r="3.6" fill="#0b2a30"/><circle cx="${c - 10}" cy="50" r="${/deep|brown/.test(l.skin) ? 1.7 : 1.2}" fill="#fff"/><circle cx="${c + 12}" cy="50" r="${/deep|brown/.test(l.skin) ? 1.7 : 1.2}" fill="#fff"/>`}
  ${fem && gear < 2 ? `<path d="M${c - 14.3},49.4 l-3,-1.4 M${c - 12.6},47.4 l-1.8,-2.6 M${c + 14.3},49.4 l3,-1.4 M${c + 12.6},47.4 l1.8,-2.6" stroke="#0b2a30" stroke-width="1.5" stroke-linecap="round"/>` : ''}
  <path d="M${c - 8},62 q8,8 16,0" fill="none" stroke="#7b3b20" stroke-width="2.6" stroke-linecap="round"/><circle cx="${c - 19}" cy="60" r="4" fill="#f08a6a88"/><circle cx="${c + 19}" cy="60" r="4" fill="#f08a6a88"/>
  ${gear > 3 ? `<g><circle cx="15" cy="131" r="13" fill="#ef6c12"/><path d="M2,131 h26 M15,118 v26 M6,122 q8,9 0,18 M24,122 q-8,9 0,18" fill="none" stroke="#5b2500" stroke-width="1.6"/></g>` : ''}
  ${gear > 5 ? `<path d="M${c - 18},17 l-3,-16 l10,8 l11,-12 l11,12 l10,-8 l-3,16Z" fill="#ffcf3f" stroke="#c98a00" stroke-width="1.5"/>` : ''}`;
  return inner ? body : `<svg class="av" viewBox="0 -5 120 153" role="img" aria-label="Your character">${body}</svg>`;
};
/* Board themes. Each has a ground, a start scene (bottom 58 px), a finish scene (top 90 px) and three things to scatter between rows, drawn around 0,0. */
const ball = r => `<circle r="${r}" fill="#ef6c12"/><path d="M${-r},0 h${2 * r} M0,${-r} v${2 * r} M${-r * .7},${-r * .7} q${r * .6},${r * .7} 0,${r * 1.4} M${r * .7},${-r * .7} q${-r * .6},${r * .7} 0,${r * 1.4}" fill="none" stroke="#5b2500" stroke-width="1.6"/>`;
const palm = `<g transform="translate(0,14) scale(.8)"><path d="M0,0 Q7,-20 3,-40" fill="none" stroke="#8a5a34" stroke-width="6" stroke-linecap="round"/><path d="M3,-40 Q-14,-54 -24,-36 Q-12,-42 3,-40 Q-8,-28 -12,-22 Q4,-28 3,-40 Q22,-56 28,-36 Q16,-42 3,-40 Q16,-30 16,-20 Q2,-28 3,-40" fill="#1f8f63"/></g>`;
const umbrella = `<path d="M-15,-2 A15,15 0 0 1 15,-2Z" fill="#e8503a"/><path d="M-5,-2 A5,15 0 0 1 5,-2Z" fill="#fff"/><path d="M0,-2 v13" stroke="#8a5a34" stroke-width="3"/>`;
const surfboard = `<g transform="rotate(68)"><ellipse rx="6" ry="21" fill="#17a2a8"/><path d="M0,-20 V20" stroke="#fff" stroke-width="2"/></g>`;
const tree = (c, d) => `<path d="M0,2 v14" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><circle cy="-8" r="13" fill="${c}"/><circle cx="-8" cy="-1" r="8" fill="${c}"/><circle cx="8" cy="-1" r="8" fill="${d}"/>`;
const pine = `<path d="M0,10 v8" stroke="#7a5230" stroke-width="5"/><path d="M0,-24 L13,-4 H-13Z" fill="#2c7a54"/><path d="M0,-12 L16,12 H-16Z" fill="#23664a"/>`;
const dumbbell = `<g transform="rotate(-18)"><path d="M-12,0 h24" stroke="#dfe6ea" stroke-width="5"/><rect x="-20" y="-11" width="9" height="22" rx="3" fill="#1f2a33"/><rect x="11" y="-11" width="9" height="22" rx="3" fill="#1f2a33"/></g>`;
const kettlebell = `<path d="M-8,-4 q-2,-15 8,-15 q10,0 8,15" fill="none" stroke="#1f2a33" stroke-width="5"/><circle cy="5" r="12" fill="#d6402f"/><circle cy="5" r="5" fill="#fff"/>`;
const plates = `<ellipse cy="10" rx="19" ry="6" fill="#1f2a33"/><ellipse cy="5" rx="19" ry="6" fill="#2f6fb5"/><ellipse cy="0" rx="15" ry="5" fill="#1f2a33"/><ellipse cy="-4" rx="15" ry="5" fill="#ffcf3f"/><ellipse cy="-4" rx="4" ry="1.6" fill="#1f2a33"/>`;
const lotus = `<path d="M0,8 Q-22,6 -20,-6 Q-8,-4 0,8 Q22,6 20,-6 Q8,-4 0,8" fill="#e98bb0"/><path d="M0,8 Q-13,-4 -9,-15 Q0,-9 0,8 Q13,-4 9,-15 Q0,-9 0,8" fill="#f6b3cc"/><path d="M0,8 Q-7,-8 0,-19 Q7,-8 0,8" fill="#fbd5e2"/>`;
const stones = `<ellipse cy="9" rx="17" ry="6" fill="#6d7480"/><ellipse cy="0" rx="12" ry="5" fill="#8b929d"/><ellipse cy="-8" rx="8" ry="4" fill="#a9afb8"/>`;
const mat = c => `<rect x="-20" y="-4" width="34" height="14" rx="3" fill="${c}"/><circle cx="14" cy="3" r="8" fill="${c}" stroke="#fff" stroke-width="2"/><circle cx="14" cy="3" r="3" fill="none" stroke="#fff" stroke-width="2"/>`;
const pot = `<path d="M0,0 Q-16,-8 -14,-22 Q-2,-18 0,0 Q2,-24 12,-24 Q16,-10 0,0" fill="#2c8a5f"/><path d="M-10,0 h20 l-3,14 h-14Z" fill="#c4662f"/>`;
const flag = c => `<path d="M0,14 v-34" stroke="#5a4630" stroke-width="3" stroke-linecap="round"/><path d="M1,-20 l18,6 l-18,7Z" fill="${c}"/>`;
const wave = (y, o) => `<path d="M-20,${y} ${Array.from({ length: 11 }, () => 'q9,-9 18,0 t18,0').join(' ')}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width="3" stroke-linecap="round"/>`;
const swell = (y, c) => `<path d="M0,${y} Q60,${y - 12} 120,${y} T240,${y} T360,${y} v80 H0Z" fill="${c}"/>`;
const water = (H, a) => swell(H - 58, '#fff') + swell(H - 51, a) + wave(H - 26, .55) + wave(H - 10, .35);
const sun = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const hoop = `<path d="M180,60 V30" stroke="#33484c" stroke-width="6"/><rect x="146" y="4" width="68" height="40" rx="4" fill="#fff" stroke="#33484c" stroke-width="3"/><rect x="167" y="16" width="26" height="18" fill="none" stroke="#e8503a" stroke-width="3"/><path d="M166,40 h28" stroke="#ff4f00" stroke-width="5" stroke-linecap="round"/><path d="M168,42 l5,18 h14 l5,-18 M174,42 l8,18 M186,42 l-8,18" fill="none" stroke="#fff" stroke-width="2"/>`;
const THEMES = WT.THEMES = {
  surf: { name: 'Surf beach', ground: ['#f0c97e', '#f8e0ac'], ring: '#d8a955', deco: [palm, umbrella, surfboard],
    end: `<rect width="360" height="90" fill="#ffb27a"/><rect width="360" height="30" fill="#ff9468"/>${sun(262, 50, 24, '#fff0b8')}<path d="M0,54 H360 V90 H0Z" fill="#128a9c"/><path d="M0,90 V58 Q40,4 104,20 Q140,32 130,56 Q112,36 90,50 Q80,72 122,90Z" fill="#2bb3bd"/><path d="M104,20 Q140,32 130,56 Q112,36 90,50" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M150,72 h60 M230,64 h50 M290,78 h44" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><path d="M0,86 Q90,78 180,86 T360,86 V96 H0Z" fill="#fff"/>`, start: H => water(H, 'url(#start)'), water: ['#2bb3bd', '#0b7285'] },
  basketball: { name: 'Basketball court', ground: ['#dd9c5a', '#ecba80'], ring: '#a65e22', planks: '#c98444', deco: [ball(13), `<path d="M-13,12 h26 M0,-18 L-9,10 h18Z" fill="#ff5a1f" stroke="#ff5a1f" stroke-width="4" stroke-linejoin="round"/><path d="M-5,-2 h10" stroke="#fff" stroke-width="4"/>`, `<rect x="-6" y="-8" width="12" height="22" rx="4" fill="#2f6fb5"/><rect x="-3" y="-15" width="6" height="7" rx="2" fill="#fff"/>`],
    end: `<rect width="360" height="90" fill="#c4662f"/><path d="M110,90 V44 H250 V90" fill="#a94f1f" stroke="#fff" stroke-width="3"/><path d="M0,90 H360" stroke="#fff" stroke-width="4"/>${hoop}`, start: H => `<rect y="${H - 58}" width="360" height="58" fill="#3f4a55"/><path d="M0,${H - 58} H360" stroke="#fff" stroke-width="5"/><path d="M96,${H - 26} h250" stroke="#ffcf3f" stroke-width="4" stroke-dasharray="22 16"/>` },
  running: { name: 'Park run', ground: ['#a5d487', '#cbe8a4'], ring: '#5f9c46', deco: [tree('#2f9159', '#247a49'), `<path d="M-18,6 q2,-12 10,-12 q5,8 16,8 q10,1 10,8 h-36Z" fill="#ff5a3c"/><path d="M-19,12 h38" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-5,-2 l6,-3 M0,1 l6,-3" stroke="#fff" stroke-width="2"/>`, flag('#ff7a1a')],
    end: `<rect width="360" height="90" fill="#8fd3f0"/><circle cx="60" cy="26" r="13" fill="#fff"/><circle cx="78" cy="22" r="17" fill="#fff"/><circle cx="97" cy="28" r="12" fill="#fff"/><path d="M0,90 V66 Q90,40 180,62 T360,56 V90Z" fill="#6fb55d"/><path d="M118,90 V20 M242,90 V20" stroke="#33484c" stroke-width="7"/><rect x="112" y="10" width="136" height="30" rx="4" fill="#fff"/>${Array.from({ length: 28 }, (_, i) => (i + (i / 14 | 0)) % 2 ? '' : `<rect x="${117 + (i % 14) * 9}" y="${16 + (i / 14 | 0) * 9}" width="9" height="9" fill="#1f2a33"/>`).join('')}`, start: H => `<rect y="${H - 58}" width="360" height="58" fill="#cf5238"/>${[0, 19, 38].map(y => `<path d="M0,${H - 57 + y} H360" stroke="#fff" stroke-width="3"/>`).join('')}` },
  yoga: { name: 'Lotus garden', ground: ['#dcc6ea', '#f3e2f0'], ring: '#a883c4', deco: [lotus, stones, mat('#7c5bb0')],
    end: `<rect width="360" height="90" fill="#ffc9b8"/><rect width="360" height="34" fill="#f7a8b8"/>${sun(180, 62, 34, '#fff1c4')}<path d="M0,90 V60 Q60,26 130,66 Q190,90 360,90Z" fill="#8d6cb8"/><path d="M360,90 V50 Q290,30 230,70 Q200,88 120,90Z" fill="#a98ad0"/>`, start: H => swell(H - 58, '#fff') + swell(H - 51, 'url(#start)') + [[150, 22], [232, 34], [310, 20]].map(([x, y]) => `<ellipse cx="${x}" cy="${H - y}" rx="17" ry="6" fill="#3d9c78"/><g transform="translate(${x},${H - y - 6}) scale(.55)">${lotus}</g>`).join(''), water: ['#7cc6cf', '#4b98b3'] },
  flexibility: { name: 'Stretch studio', ground: ['#fbc9ae', '#fde3d3'], ring: '#e08a5f', deco: [pot, `<circle r="17" fill="#17a2a8"/><path d="M-12,-8 q12,-9 24,0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>`, mat('#e8503a')],
    end: `<rect width="360" height="90" fill="#fff3ea"/><rect x="40" y="8" width="280" height="72" rx="6" fill="#a8dcea"/>${sun(262, 34, 14, '#fff3b0')}<path d="M40,80 V60 Q110,36 180,58 T320,52 V80Z" fill="#74bb84"/><path d="M133,8 v72 M227,8 v72 M40,44 h280" stroke="#fff" stroke-width="6"/><rect x="40" y="8" width="280" height="72" rx="6" fill="none" stroke="#c98856" stroke-width="6"/><path d="M0,90 H360" stroke="#c98856" stroke-width="6"/>`, start: H => `<rect y="${H - 58}" width="360" height="58" fill="#c98856"/><path d="M0,${H - 57} H360" stroke="#fff" stroke-width="4"/><path d="M0,${H - 38} H360 M0,${H - 19} H360 M70,${H - 57} v19 M190,${H - 57} v19 M300,${H - 57} v19 M130,${H - 38} v19 M250,${H - 38} v19 M90,${H - 19} v19 M210,${H - 19} v19 M320,${H - 19} v19" stroke="#a96c3f" stroke-width="2"/>` },
  muscle: { name: 'Gym floor', ground: ['#94a3b0', '#bcc7d0'], ring: '#5c6d7b', deco: [dumbbell, kettlebell, plates],
    end: `<rect width="360" height="90" fill="#8c3b2e"/>${Array.from({ length: 5 }, (_, i) => `<path d="M0,${i * 18 + 17} H360" stroke="#a9574a" stroke-width="2"/>${Array.from({ length: 10 }, (_, k) => `<path d="M${k * 40 + (i % 2) * 20},${i * 18 - 1} v18" stroke="#a9574a" stroke-width="2"/>`).join('')}`).join('')}<path d="M120,90 V8 H240 V90" fill="none" stroke="#1f2a33" stroke-width="8"/><path d="M76,44 H284" stroke="#dfe6ea" stroke-width="6" stroke-linecap="round"/><rect x="86" y="18" width="11" height="52" rx="4" fill="#2f6fb5"/><rect x="99" y="26" width="9" height="36" rx="4" fill="#ffcf3f"/><rect x="263" y="18" width="11" height="52" rx="4" fill="#2f6fb5"/><rect x="252" y="26" width="9" height="36" rx="4" fill="#ffcf3f"/><path d="M0,90 H360" stroke="#1f2a33" stroke-width="6"/>`, start: H => `<rect y="${H - 58}" width="360" height="58" fill="#3f9460"/><path d="M0,${H - 57} H360 M0,${H - 6} H360" stroke="#fff" stroke-width="4"/>${[110, 170, 230, 290].map(x => `<path d="M${x},${H - 50} v36" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>`).join('')}` },
  lean: { name: 'Mountain trail', ground: ['#e6eef2', '#9fce92'], ring: '#5d9a86', deco: [pine, `<path d="M-22,12 L0,-16 L22,12Z" fill="#ff7a1a"/><path d="M-6,12 L0,-8 L6,12Z" fill="#7a2f08"/>`, `<path d="M-20,12 Q-20,-6 -4,-9 Q14,-12 20,12Z" fill="#7e8b96"/><path d="M-12,2 Q-8,-5 0,-5" fill="none" stroke="#b4bfc7" stroke-width="3" stroke-linecap="round"/>`],
    end: `<rect width="360" height="90" fill="#7fc4ea"/><path d="M-10,90 L70,28 L150,90Z" fill="#6c86a0"/><path d="M70,28 L48,45 L62,50 L72,44 L82,52 L93,46Z" fill="#fff"/><path d="M210,90 L300,34 L380,90Z" fill="#6c86a0"/><path d="M300,34 L279,47 L292,52 L303,46 L312,53 L321,48Z" fill="#fff"/><path d="M80,90 L180,14 L280,90Z" fill="#4f6a86"/><path d="M180,14 L146,40 L164,48 L178,40 L192,50 L213,39Z" fill="#fff"/><path d="M180,16 V-2" stroke="#33484c" stroke-width="3"/><path d="M181,-1 l17,5 l-17,6Z" fill="#e8503a"/><path d="M0,90 H360" stroke="#fff" stroke-width="6"/>`, start: H => water(H, 'url(#start)'), water: ['#5fb6d6', '#2c7fa6'] },
};
THEMES.bigger = THEMES.arms = THEMES.muscle;
/* Rows are as long as the reward interval, so every reward sits at a turn in the path. Start is the sea at the bottom, finish is the court at the top. */
WT.board = (goal, n, fit, gear, crop, theme, look) => {
  const T = { ...(THEMES[theme] || THEMES.surf), key: THEMES[theme] ? theme : "surf" };
  const per = goal.every, rows = Math.ceil(goal.total / per), rh = 82, topH = 96, W = 360, H = topH + rows * rh + 62, x0 = 46, dx = (W - 2 * x0) / Math.max(1, per - 1);
  const pos = i => { if (i <= 0) return [x0 - 4, H - 24]; const k = i - 1, r = Math.floor(k / per), c = k % per; return [per === 1 ? W / 2 : r % 2 ? W - x0 - c * dx : x0 + c * dx, H - 88 - r * rh]; };
  const pts = Array.from({ length: goal.total + 1 }, (_, i) => pos(i));
  const path = a => a.map((p, i) => { if (!i) return `M${p}`; const q = a[i - 1]; if (q[1] === p[1]) return `L${p}`; const o = Math.abs(q[0] - p[0]) < 30 ? (p[0] > W / 2 ? 30 : -30) : 0; return `C${q[0] + o},${q[1] - rh * .3} ${p[0] + o},${p[1] + rh * .3} ${p}`; }).join(' ');
  const me = pts[n], s = .56;
  const deco = Array.from({ length: rows }, (_, r) => `<g transform="translate(${[r % 2 ? 250 : 110, r % 2 ? 206 : 150, 180][r % 3]},${H - 92 - r * rh - rh / 2 + 12})">${T.deco[r % 3]}</g>`).join('');
  const spots = pts.slice(1).map(([x, y], k) => {
    const i = k + 1, rew = i % per === 0 || i === goal.total, past = i <= n;
    if (i === goal.total) return `<g><circle cx="${x}" cy="${y}" r="21" fill="#ffcf3f" stroke="#fff" stroke-width="4"/><path d="M${x - 8},${y - 10} h16 v6 q0,9 -8,9 q-8,0 -8,-9Z M${x - 2},${y + 4} h4 v4 h5 v3 h-14 v-3 h5Z" fill="#8a4b00"/></g>`;
    if (rew) return `<g><circle cx="${x}" cy="${y}" r="18" fill="${past ? '#0c7a56' : '#ff7a1a'}" stroke="#fff" stroke-width="4"/>${past ? `<path d="M${x - 7},${y} l5,6 l9,-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${x - 9},${y - 4} h18 v4 h-18Z M${x - 7},${y + 1.5} h14 v7 h-14Z M${x},${y - 4} q-9,-8 -6,-1 M${x},${y - 4} q9,-8 6,-1" fill="#fff" stroke="#fff" stroke-width="1"/>`}</g>`;
    return `<circle cx="${x}" cy="${y}" r="12.5" fill="${past ? '#0c7a56' : '#fff'}" stroke="${past ? '#fff' : T.ring}" stroke-width="3"/><text x="${x}" y="${y + 4.6}" text-anchor="middle" font-size="13" fill="${past ? '#fff' : '#6b4a14'}">${i}</text>`;
  }).join('');
  const ch = Math.min(H, 300), top = crop ? Math.max(0, Math.min(H - ch, me[1] - 190)) : 0;
  return `<svg class="board" viewBox="0 ${top} ${W} ${crop ? ch : H}" role="img" aria-label="Game board: space ${n} of ${goal.total}">
  <defs><linearGradient id="start-${T.key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.water?.[0] || '#fff'}"/><stop offset="1" stop-color="${T.water?.[1] || '#fff'}"/></linearGradient><linearGradient id="ground-${T.key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.ground[0]}"/><stop offset="1" stop-color="${T.ground[1]}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#ground-${T.key})"/>${T.planks ? `<path d="${Array.from({ length: 9 }, (_, i) => `M${i * 40 + 20},90 V${H - 58}`).join(' ')}" stroke="${T.planks}" stroke-width="2" stroke-opacity=".5"/>` : ''}<svg y="0" width="${W}" height="96" viewBox="0 0 ${W} 96">${T.end}</svg>${T.start(H).replace("url(#start)", `url(#start-${T.key})`)}
  ${deco}
  <path d="${path(pts)}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path d="${path(pts.slice(0, n + 1))}" fill="none" stroke="#0c7a56" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  ${spots}
  <g id="me" transform="translate(${me[0] - 60 * s},${me[1] - 139 * s}) scale(${s})"><g class="bob">${WT.avatar(fit, gear, true, look)}</g></g></svg>`;
};
}
