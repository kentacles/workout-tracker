/* Exercise diagrams: jointed side-view figures drawn from angles, so limbs always keep their length.
   Angles: 0 = down, 90 = forward (right), 180 = up, -90 = back. t = torso lean (0 upright, 90 face down, -90 on back). */
var WT = globalThis.WT = globalThis.WT || {};
{
const L = { torso: 38, thigh: 27, shin: 27, foot: 10, upper: 19, fore: 18, neck: 14, head: 8.5 };
const FLOOR = 120;
const go = ([x, y], a, l) => [x + Math.sin(a * Math.PI / 180) * l, y + Math.cos(a * Math.PI / 180) * l];
const POSES = {
  // ---- legs
  squat: [{ t: 4, n: [6, -4], an: [20, 150] }, { t: 28, n: [88, -28], an: [30, 140] }, 'db1'],
  frontsquat: [{ t: 2, n: [5, -3], an: [70, 200] }, { t: 18, n: [88, -30], an: [80, 200] }, 'bb'],
  backsquat: [{ t: 6, n: [6, -4], an: [10, 165] }, { t: 36, n: [86, -26], an: [20, 170] }, 'bbback'],
  boxsquat: [{ t: 4, n: [6, -4], an: [20, 150], p: [['box', 22, 30, 28]] }, { t: 28, n: [86, -8], an: [30, 140], p: [['box', 22, 30, 28]] }, 'db1'],
  wallsit: [{ t: 0, n: [20, 5], an: [0, 0], p: [['wall', 34]], at: ['hip', 44, 68] }, { t: 0, n: [66, 2], an: [0, 10], p: [['wall', 34]], at: ['hip', 44, 76] }],
  spanish: [{ t: 0, n: [4, 0], an: [70, 90], p: [['bandknee', 140]] }, { t: 4, n: [84, 2], an: [80, 90], p: [['bandknee', 140]] }],
  split: [{ t: 2, n: [28, 4], f: [-22, -30], an: [0, 0], ff: 60 }, { t: 4, n: [84, -12], f: [-8, -84], an: [0, 0], ff: 40, at: ['footN', 88, 114] }, 'db2'],
  atgsplit: [{ t: 0, n: [40, 6], f: [-26, -36], an: [0, 0], ff: 55, p: [['box', 80, 34, 14]], at: ['footN', 92, 100] }, { t: 0, n: [104, -38], f: [-52, -72], an: [0, 0], ff: 45, p: [['box', 80, 34, 14]], at: ['footN', 92, 100] }],
  bulgarian: [{ t: 4, n: [14, -2], f: [-24, -72], an: [0, 0], ff: -60, p: [['bench', 8, 30, 84]], at: ['footN', 82, 114] }, { t: 16, n: [84, -14], f: [4, -98], an: [0, 0], ff: -80, p: [['bench', 8, 30, 84]], at: ['footN', 90, 114] }, 'db2'],
  lunge: [{ t: 0, n: [3, 0], f: [-3, 0], an: [0, 0] }, { t: 4, n: [84, -8], f: [-8, -84], an: [0, 0], ff: 40, at: ['footN', 100, 114] }, 'db2'],
  sidelunge: [{ front: 1, legs: [[-12, -6], [12, 6]], arms: [[-15, 60], [15, -60]] }, { front: 1, legs: [[-68, 12], [48, 48]], arms: [[-10, 70], [10, -70]], hipx: 62 }],
  stepup: [{ t: 12, n: [72, -8], f: [-10, -10], an: [0, 0], p: [['box', 76, 44, 28]], at: ['footF', 48, 114] }, { t: 0, n: [2, 0], f: [16, -40], an: [0, 0], p: [['box', 76, 44, 28]], at: ['footN', 92, 86] }, 'db2'],
  stepdown: [{ t: 0, n: [0, 0], f: [22, 16], an: [30, 60], p: [['box', 40, 38, 20]], at: ['footN', 62, 94] }, { t: 16, n: [58, -28], f: [38, 8], an: [60, 80], p: [['box', 40, 38, 20]], at: ['footN', 62, 94] }],
  rdl: [{ t: 0, n: [4, -4], an: [6, 4] }, { t: 74, n: [-14, -4], an: [4, 0] }, 'hinge'],
  slrdl: [{ t: 0, n: [4, -2], f: [-6, -10], an: [6, 4] }, { t: 76, n: [-6, 2], f: [-88, -92], an: [2, 0], ff: 0 }, 'hinge'],
  deadlift: [{ t: 58, n: [62, -16], an: [2, 0] }, { t: 0, n: [2, 0], an: [4, 4] }, 'bb'],
  hipthrust: [{ t: -42, n: [112, 6], an: [70, 80], p: [['bench', 8, 32, 86]], at: ['footN', 98, 114] }, { t: -88, n: [88, 0], an: [60, 80], p: [['bench', 8, 32, 86]], at: ['footN', 98, 114] }, 'hiploaded'],
  bridge: [{ t: -90, n: [136, 10], an: [90, 90], at: ['hip', 66, 111] }, { t: -62, n: [112, 2], an: [70, 80], at: ['hip', 70, 94] }],
  nordic: [{ t: 0, n: [0, -88], an: [30, 130], ff: -90, fn: -90, p: [['pad', 22, 20]], at: ['kneeN', 52, 114] }, { t: 56, n: [-56, -88], an: [60, 120], fn: -90, p: [['pad', 22, 20]], at: ['kneeN', 52, 114] }],
  revnordic: [{ t: 0, n: [0, -88], an: [30, 130], fn: -90, at: ['kneeN', 84, 114] }, { t: -42, n: [42, -88], an: [0, 110], fn: -90, at: ['kneeN', 84, 114] }],
  legcurl: [{ t: 90, n: [-90, -90], an: [60, 100], fn: 0, p: [['bench', 40, 92, 92]], at: ['hip', 74, 85] }, { t: 90, n: [-90, -178], an: [60, 100], fn: -90, p: [['bench', 40, 92, 92]], at: ['hip', 74, 85] }, 'legpad'],
  legext: [{ t: -10, n: [90, -4], an: [-6, 20], p: [['seat', 30, 44, 88]], at: ['hip', 46, 81] }, { t: -10, n: [90, 82], fn: 170, an: [-6, 20], p: [['seat', 30, 44, 88]], at: ['hip', 46, 81] }, 'legpad'],
  legpress: [{ t: -46, n: [122, 112], fn: 202, an: [0, 20], p: [['incline', 20, 60, 100]], at: ['hip', 58, 98] }, { t: -46, n: [152, 68], fn: 158, an: [0, 20], p: [['incline', 20, 60, 100]], at: ['hip', 58, 98] }, 'platform'],
  calf: [{ t: 0, n: [0, 0], an: [0, 0] }, { t: 0, n: [0, 0], fn: 35, an: [0, 0], at: ['footN', 70, 108] }, 'db2'],
  seatedcalf: [{ t: 0, n: [88, 0], an: [50, 60], p: [['bench', 26, 34, 92]], at: ['hip', 44, 85] }, { t: 0, n: [96, 0], fn: 40, an: [50, 60], p: [['bench', 26, 34, 92]], at: ['hip', 44, 85] }, 'kneeloaded'],
  tib: [{ t: -8, n: [18, 18], an: [0, 0], p: [['wall', 34]], at: ['footN', 78, 114] }, { t: -8, n: [18, 18], fn: 140, an: [0, 0], p: [['wall', 34]], at: ['footN', 78, 114] }],
  backsled: [{ t: -16, n: [44, 4], f: [6, -34], an: [80, 88], ff: 60, p: [['sled', 122]], at: ['footN', 70, 114] }, { t: -16, n: [6, -34], f: [48, 6], an: [80, 88], fn: 60, p: [['sled', 122]], at: ['footF', 70, 114] }, 'strap'],
  sledpush: [{ t: 52, n: [70, -30], f: [-40, -46], an: [84, 88], ff: 40, p: [['sled', 122]], at: ['footF', 22, 112] }, { t: 52, n: [-40, -46], f: [70, -30], an: [84, 88], fn: 40, p: [['sled', 122]], at: ['footN', 22, 112] }],
  abduct: [{ front: 1, legs: [[-6, -4], [6, 4]], arms: [[-25, 40], [25, -40]] }, { front: 1, legs: [[-6, -4], [38, 38]], arms: [[-25, 40], [25, -40]] }],
  // ---- jumps
  boxjump: [{ t: 40, n: [72, -30], an: [-50, -40], p: [['box', 96, 40, 34]], at: ['footN', 46, 114] }, { t: 18, n: [56, -22], an: [70, 90], p: [['box', 96, 40, 34]], at: ['footN', 114, 80] }],
  vertjump: [{ t: 40, n: [72, -30], an: [-50, -40] }, { t: 0, n: [0, 0], fn: 30, an: [168, 176], at: ['footN', 70, 100] }],
  bound: [{ front: 1, legs: [[-34, 10], [-4, -50]], arms: [[-40, 20], [30, 60]], hipx: 50 }, { front: 1, legs: [[4, 50], [34, -10]], arms: [[-30, -60], [40, -20]], hipx: 96 }],
  pogo: [{ t: 0, n: [10, -8], an: [-10, 60] }, { t: 0, n: [0, 0], fn: 30, an: [0, 70], at: ['footN', 70, 102] }],
  balance: [{ t: 0, n: [0, 0], f: [6, 0], an: [0, 0] }, { t: 8, n: [12, -10], f: [60, -30], an: [80, 90] }],
  land: [{ t: 0, n: [0, 0], fn: 40, an: [120, 140], at: ['footN', 70, 98] }, { t: 30, n: [66, -26], an: [-30, 0] }],
  // ---- push
  bench: [{ t: -90, n: [70, -8], an: [180, 180], p: [['bench', 22, 66, 92]], at: ['hip', 78, 85] }, { t: -90, n: [70, -8], an: [40, 180], p: [['bench', 22, 66, 92]], at: ['hip', 78, 85] }, 'press'],
  incline: [{ t: -48, n: [84, -4], an: [178, 180], p: [['incline', 26, 68, 100]], at: ['hip', 66, 94] }, { t: -48, n: [84, -4], an: [26, 180], p: [['incline', 26, 68, 100]], at: ['hip', 66, 94] }, 'press'],
  pushup: [{ t: 70, n: [-70, -70], an: [4, 0], fn: 20, at: ['footN', 24, 110] }, { t: 84, n: [-84, -84], an: [-66, 10], fn: 20, at: ['footN', 24, 111] }],
  ohp: [{ t: 0, n: [0, 0], an: [30, 172] }, { t: 0, n: [0, 0], an: [176, 180] }, 'press'],
  seatedohp: [{ t: 0, n: [88, 0], an: [30, 172], p: [['seat', 28, 38, 92]], at: ['hip', 46, 85] }, { t: 0, n: [88, 0], an: [176, 180], p: [['seat', 28, 38, 92]], at: ['hip', 46, 85] }, 'press'],
  landmine: [{ t: 4, n: [84, 0], f: [-4, -88], fn: 90, ff: -90, an: [20, 150], at: ['footN', 84, 114] }, { t: 10, n: [84, 0], f: [-4, -88], ff: -90, an: [128, 134], at: ['footN', 84, 114] }, 'landmine'],
  dip: [{ t: 10, n: [-10, -70], an: [-4, 0], p: [['bars', 72]], at: ['handN', 70, 68] }, { t: 28, n: [-10, -70], an: [-74, 10], p: [['bars', 72]], at: ['handN', 70, 68] }],
  lateral: [{ front: 1, legs: [[-6, -3], [6, 3]], arms: [[-8, -4], [8, 4]] }, { front: 1, legs: [[-6, -3], [6, 3]], arms: [[-84, -88], [84, 88]] }, 'db2'],
  // ---- pull
  pullup: [{ t: 0, n: [6, -84], an: [172, 178], p: [['pullbar', 4]], at: ['handN', 72, 4] }, { t: -6, n: [6, -84], an: [30, 172], p: [['pullbar', 4]], at: ['handN', 72, 4] }],
  hang: [{ t: 0, n: [0, 0], an: [178, 180], fn: 40, p: [['pullbar', -14]], at: ['handN', 72, -14] }, { t: 0, n: [0, 0], an: [172, 178], fn: 40, p: [['pullbar', -14]], at: ['handN', 72, -14] }],
  kneeraise: [{ t: 0, n: [0, 0], an: [178, 180], fn: 40, p: [['pullbar', -14]], at: ['handN', 72, -14] }, { t: -12, n: [100, 0], an: [172, 178], p: [['pullbar', -14]], at: ['handN', 72, -14] }],
  pulldown: [{ t: -6, n: [88, 0], an: [160, 172], p: [['seat0', 28, 36, 92], ['cable', 62, -22]], at: ['hip', 44, 85] }, { t: -14, n: [88, 0], an: [26, 160], p: [['seat0', 28, 36, 92], ['cable', 62, -22]], at: ['hip', 44, 85] }],
  row: [{ t: 66, n: [30, -14], an: [2, 0] }, { t: 66, n: [30, -14], an: [-72, 6] }, 'hinge'],
  onearmrow: [{ t: 78, n: [6, -6], f: [30, -80], ff: -90, an: [0, 0], af: [8, 8], p: [['bench', 60, 70, 88]], at: ['footN', 44, 114] }, { t: 78, n: [6, -6], f: [30, -80], ff: -90, an: [-88, 0], af: [8, 8], p: [['bench', 60, 70, 88]], at: ['footN', 44, 114] }, 'db1'],
  cablerow: [{ t: 10, n: [92, 66], an: [78, 84], p: [['seat0', 20, 34, 98], ['cable', 142, 62]], at: ['hip', 36, 91] }, { t: -6, n: [92, 66], an: [-30, 84], p: [['seat0', 20, 34, 98], ['cable', 142, 62]], at: ['hip', 36, 91] }],
  chestrow: [{ t: 50, n: [-20, -10], an: [2, 0], p: [['incline2', 58, 100]], at: ['footN', 36, 114] }, { t: 50, n: [-20, -10], an: [-80, 4], p: [['incline2', 58, 100]], at: ['footN', 36, 114] }, 'db2'],
  facepull: [{ t: 0, n: [6, -6], an: [98, 94], p: [['cable', 142, 14]], at: ['footN', 50, 114] }, { t: -4, n: [6, -6], an: [80, 210], p: [['cable', 142, 14]], at: ['footN', 50, 114] }],
  yraise: [{ t: 90, n: [-90, -90], an: [100, 95], fn: -90, at: ['hip', 62, 111] }, { t: 80, n: [-90, -90], an: [122, 122], fn: -90, at: ['hip', 62, 111] }],
  superman: [{ t: 90, n: [-90, -90], an: [94, 92], fn: -90, at: ['hip', 66, 111] }, { t: 72, n: [-104, -106], an: [110, 110], fn: -100, at: ['hip', 66, 111] }],
  paddle: [{ t: 78, n: [-90, -92], an: [98, 98], af: [-50, -80], fn: -90, at: ['hip', 62, 111] }, { t: 78, n: [-90, -92], an: [-50, -80], af: [98, 98], fn: -90, at: ['hip', 62, 111] }],
  cablepaddle: [{ t: 58, n: [30, -14], an: [128, 124], p: [['cable', 144, 6]], at: ['footN', 44, 114] }, { t: 58, n: [30, -14], an: [-30, -24], p: [['cable', 144, 6]], at: ['footN', 44, 114] }],
  pullover: [{ t: -90, n: [70, -8], an: [180, 180], p: [['bench', 22, 66, 92]], at: ['hip', 78, 85] }, { t: -90, n: [70, -8], an: [240, 250], p: [['bench', 22, 66, 92]], at: ['hip', 78, 85] }, 'db1'],
  // ---- arms
  curl: [{ t: 0, n: [0, 0], an: [4, 8] }, { t: 0, n: [0, 0], an: [8, 142] }, 'db2'],
  inclinecurl: [{ t: -36, n: [84, -4], an: [0, 4], p: [['incline', 26, 68, 100]], at: ['hip', 62, 94] }, { t: -36, n: [84, -4], an: [4, 146], p: [['incline', 26, 68, 100]], at: ['hip', 62, 94] }, 'db2'],
  pushdown: [{ t: 8, n: [6, -6], an: [6, 122], p: [['cable', 104, -20]] }, { t: 8, n: [6, -6], an: [4, 8], p: [['cable', 104, -20]] }],
  ohext: [{ t: 0, n: [0, 0], an: [168, 330] }, { t: 0, n: [0, 0], an: [174, 180] }, 'db1'],
  skull: [{ t: -90, n: [70, -8], an: [180, 180], p: [['bench', 22, 66, 92]], at: ['hip', 78, 85] }, { t: -90, n: [70, -8], an: [186, 282], p: [['bench', 22, 66, 92]], at: ['hip', 78, 85] }, 'db2'],
  carry: [{ t: 0, n: [20, 6], f: [-16, -26], ff: 60, an: [0, 0] }, { t: 0, n: [-16, -26], f: [20, 6], fn: 60, an: [0, 0], at: ['footF', 84, 114] }, 'db2'],
  // ---- core
  plank: [{ t: 80, n: [-80, -80], an: [0, 90], fn: 20, at: ['footN', 24, 110] }, { t: 80, n: [-80, -80], an: [0, 90], fn: 20, at: ['footN', 24, 110] }],
  sideplank: [{ t: 80, n: [-64, -90], an: [0, 80], fn: -90, at: ['kneeN', 44, 114] }, { t: 74, n: [-76, -76], an: [0, 80], af: [180, 180], fn: 20, at: ['footN', 24, 111] }],
  deadbug: [{ t: -90, n: [180, 90], an: [180, 180], fn: 180, at: ['hip', 72, 111] }, { t: -90, n: [98, 96], f: [180, 90], an: [180, 180], af: [250, 256], fn: 180, ff: 180, at: ['hip', 72, 111] }],
  birddog: [{ t: 84, n: [0, -88], an: [0, 0], fn: -90, at: ['kneeN', 62, 114] }, { t: 84, n: [0, -88], f: [-94, -94], an: [0, 0], af: [96, 96], fn: -90, ff: 0, at: ['kneeN', 62, 114] }],
  pallof: [{ t: 0, n: [14, -10], an: [10, 110], p: [['cableside']] }, { t: 0, n: [14, -10], an: [86, 90], p: [['cableside']] }],
  chop: [{ t: 0, n: [14, -10], an: [140, 146], p: [['cable', 142, -20]], at: ['footN', 60, 114] }, { t: 30, n: [36, -18], an: [10, 4], p: [['cable', 142, -20]], at: ['footN', 60, 114] }],
  slam: [{ t: -4, n: [0, 0], an: [172, 184] }, { t: 48, n: [56, -24], an: [22, 12] }, 'ball'],
  rotthrow: [{ t: 10, n: [30, -16], an: [-20, 40], p: [['wall', 146]], at: ['footN', 54, 114] }, { t: 4, n: [10, -10], an: [84, 90], p: [['wall', 146]], at: ['footN', 54, 114] }, 'ball'],
  popup: [{ t: 84, n: [-90, -90], an: [-60, 14], fn: -90, at: ['hip', 58, 110] }, { t: 58, n: [-62, -62], an: [6, 0], fn: 20, at: ['footN', 24, 110] }, { t: 28, n: [76, -8], f: [-10, -58], ff: 50, an: [70, 80], af: [-50, -60], at: ['footN', 96, 114] }],
  kbswing: [{ t: 60, n: [34, -16], an: [-20, -30] }, { t: 0, n: [0, 0], an: [84, 88] }, 'db1'],
  // ---- mobility
  ankle: [{ t: 0, n: [84, 0], f: [-4, -88], ff: -90, an: [50, 60], at: ['footN', 88, 114] }, { t: 8, n: [96, -32], f: [-30, -88], ff: -90, an: [50, 60], at: ['footN', 88, 114] }],
  couch: [{ t: 30, n: [84, 0], f: [-6, -160], ff: 170, an: [40, 20], p: [['wall', 28]], at: ['kneeF', 48, 114] }, { t: 0, n: [88, 0], f: [-6, -160], ff: 170, an: [40, 20], p: [['wall', 28]], at: ['kneeF', 48, 114] }],
  hipflexor: [{ t: 4, n: [80, 0], f: [-4, -88], ff: -90, an: [50, 60], at: ['footN', 88, 114] }, { t: -4, n: [92, -14], f: [-34, -88], ff: -90, an: [150, 170], at: ['footN', 92, 114] }],
  ninety: [{ t: 0, n: [78, -78], f: [-78, -80], fn: -90, ff: -90, an: [30, 20], at: ['hip', 70, 106] }, { t: 40, n: [78, -78], f: [-78, -80], fn: -90, ff: -90, an: [60, 70], at: ['hip', 70, 106] }],
  deepsquat: [{ t: 0, n: [4, 0], an: [70, 90] }, { t: 22, n: [118, -34], an: [70, 110] }],
  worldsgreat: [{ t: 52, n: [92, -4], f: [-56, -62], ff: 30, an: [2, 0], at: ['footN', 100, 114] }, { t: 52, n: [92, -4], f: [-56, -62], ff: 30, an: [2, 0], af: [176, 180], at: ['footN', 100, 114] }],
  catcow: [{ t: 84, n: [0, -88], an: [0, 0], fn: -90, bow: 7, at: ['kneeN', 54, 114] }, { t: 84, n: [0, -88], an: [0, 0], fn: -90, bow: -9, at: ['kneeN', 54, 114] }],
  openbook: [{ t: 84, n: [0, -88], an: [0, 0], af: [-60, 60], fn: -90, at: ['kneeN', 54, 114] }, { t: 84, n: [0, -88], an: [0, 0], af: [150, 170], fn: -90, at: ['kneeN', 54, 114] }],
  legswing: [{ t: 0, n: [0, 0], f: [-40, -52], an: [60, 80], p: [['wall', 108]], at: ['footN', 72, 114] }, { t: 0, n: [0, 0], f: [52, 48], an: [60, 80], p: [['wall', 108]], at: ['footN', 72, 114] }],
  bike: [{ t: 28, n: [96, 0], f: [40, -20], an: [70, 76], p: [['bike']], at: ['hip', 52, 62] }, { t: 28, n: [40, -20], f: [96, 0], an: [70, 76], p: [['bike']], at: ['hip', 52, 62] }],
  hamstretch: [{ t: 0, n: [30, 28], f: [0, 0], an: [0, 0], at: ['footF', 60, 114] }, { t: 48, n: [36, 34], f: [-6, -4], an: [20, 20], at: ['footF', 60, 114] }],
  calfstretch: [{ t: 14, n: [30, 0], f: [-20, -24], an: [84, 88], p: [['wall', 122]], at: ['footN', 84, 114] }, { t: 20, n: [50, -14], f: [-26, -34], an: [70, 100], p: [['wall', 122]], at: ['footN', 84, 114] }],
  // ---- program specific
  wallankle: [{ t: 8, n: [16, 4], f: [-22, -26], an: [66, 82], p: [['wall', 112]], at: ['footN', 82, 114] }, { t: 10, n: [58, -28], f: [-16, -44], ff: 60, an: [50, 90], p: [['wall', 112]], at: ['footN', 82, 114] }],
  floorpress: [{ t: -90, n: [132, 12], an: [82, 180], at: ['hip', 72, 111] }, { t: -90, n: [132, 12], an: [178, 180], at: ['hip', 72, 111] }, 'press'],
  dbbench: [{ t: -90, n: [70, -8], an: [40, 180], p: [['bench', 22, 66, 92]], at: ['hip', 78, 85] }, { t: -90, n: [70, -8], an: [180, 180], p: [['bench', 22, 66, 92]], at: ['hip', 78, 85] }, 'press'],
  inclinepush: [{ t: 58, n: [-58, -58], an: [-50, 24], fn: 30, p: [['bench', 82, 40, 84]], at: ['footN', 22, 111] }, { t: 48, n: [-48, -48], an: [16, 10], fn: 35, p: [['bench', 82, 40, 84]], at: ['footN', 22, 111] }],
  plyopush: [{ t: 84, n: [-84, -84], an: [-66, 10], fn: 20, at: ['footN', 24, 111] }, { t: 64, n: [-64, -66], an: [14, 10], fn: 20, at: ['footN', 24, 110] }],
  extrot: [{ t: -90, n: [98, 60], an: [92, 20], fn: 120, at: ['hip', 72, 110] }, { t: -90, n: [98, 60], an: [92, 172], fn: 120, at: ['hip', 72, 110] }, 'db1'],
  wedgesquat: [{ t: 2, n: [6, -4], fn: 66, an: [20, 150], p: [['box', 58, 12, 5]], at: ['footN', 66, 110] }, { t: 12, n: [104, -38], fn: 66, an: [30, 140], p: [['box', 58, 12, 5]], at: ['footN', 66, 110] }, 'db1'],
  bandwalk: [{ front: 1, legs: [[-14, -2], [14, 2]], arms: [[-25, 40], [25, -40]], band: 1 }, { front: 1, legs: [[-22, -4], [40, 14]], arms: [[-25, 40], [25, -40]], band: 1 }],
  splithold: [{ t: 0, n: [28, 4], f: [-24, -32], an: [-20, 60], ff: 60, at: ['footN', 92, 114] }, { t: 0, n: [66, -4], f: [-26, -66], an: [-20, 60], ff: 45, at: ['footN', 92, 114] }],
  deepsplit: [{ t: 0, n: [36, 6], f: [-30, -38], an: [0, 0], ff: 55, at: ['footN', 92, 114] }, { t: 0, n: [106, -40], f: [-66, -74], an: [0, 0], ff: 40, at: ['footN', 92, 114] }],
  heelstep: [{ t: 0, n: [2, 0], f: [14, 10], fn: 62, an: [0, 0], p: [['box', 40, 38, 20]], at: ['footN', 58, 90] }, { t: 6, n: [58, -34], f: [36, 6], fn: 62, an: [0, 0], p: [['box', 40, 38, 20]], at: ['footN', 58, 90] }],
  stepcalf: [{ t: 0, n: [0, 0], fn: 118, an: [0, 0], p: [['box', 74, 40, 16]], at: ['footN', 68, 102] }, { t: 0, n: [0, 0], fn: 42, an: [0, 0], p: [['box', 74, 40, 16]], at: ['footN', 70, 92] }, 'db2'],
  backwalk: [{ t: 0, n: [2, 0], f: [-2, -2], an: [0, 20] }, { t: 2, n: [16, 4], f: [-26, -28], ff: 60, an: [24, 40], af: [-20, 0] }],
  hipswitch: [{ t: -24, n: [132, 28], an: [-24, -6], at: ['hip', 60, 110] }, { t: -14, n: [98, 72], f: [64, 100], fn: 80, ff: 80, an: [-34, -6], at: ['hip', 60, 109] }],
  slbridge: [{ t: -90, n: [136, 10], f: [136, 136], ff: 200, an: [90, 90], at: ['footN', 92, 114] }, { t: -112, hd: -84, n: [112, 2], f: [116, 116], ff: 200, an: [88, 90], at: ['footN', 92, 114] }],
  ohext2: [{ t: 0, n: [0, 0], an: [174, 180] }, { t: 0, n: [0, 0], an: [168, 330] }, 'db1'],
  // ---- flexibility. top: seen from above, on a mat. hd: head angle when it differs from the torso.
  catcow2: [{ t: 84, hd: 135, n: [0, -88], an: [0, 0], fn: -90, bow: -9, at: ['kneeN', 54, 114] }, { t: 84, hd: 55, n: [0, -88], an: [0, 0], fn: -90, bow: 8, at: ['kneeN', 54, 114] }],
  openbook2: [{ top: 1, t: -90, n: [0, 90], fn: 0, an: [0, 0], at: ['hip', 84, 52] }, { top: 1, t: -90, n: [0, 90], fn: 0, an: [180, 180], af: [0, 0], at: ['hip', 84, 52] }],
  straphams: [{ t: -90, n: [90, 90], fn: 180, an: [84, 84], at: ['hip', 62, 111] }, { t: -90, n: [168, 172], f: [90, 90], fn: 245, ff: 180, an: [140, 128], p: [['strapfoot']], at: ['hip', 66, 111] }],
  halfsplit: [{ t: 70, n: [100, 0], f: [-34, -88], ff: -90, an: [4, 0], at: ['kneeF', 44, 114] }, { t: 74, n: [62, 62], f: [0, -88], fn: 150, ff: -90, an: [14, 4], at: ['kneeF', 48, 114] }],
  hipflex: [{ t: 0, n: [84, 0], f: [0, -88], ff: -90, an: [36, 60], at: ['kneeF', 58, 114] }, { t: -4, n: [84, -22], f: [-32, -88], ff: -90, an: [30, 60], at: ['kneeF', 50, 114] }],
  sidequad: [{ top: 1, t: -90, n: [90, 90], fn: 0, an: [60, 80], at: ['hip', 80, 58] }, { top: 1, t: -90, n: [92, 256], f: [90, 90], fn: 180, ff: 0, an: [100, 106], af: [235, 250], at: ['hip', 80, 58] }],
  figfour: [{ t: -90, n: [138, 10], f: [200, 82], ff: 20, an: [84, 84], at: ['footN', 98, 114] }, { t: -90, n: [166, 62], f: [226, 104], ff: 20, fn: 150, an: [116, 136], at: ['hip', 74, 111] }],
  pigeon: [{ t: 84, n: [0, -88], an: [0, 0], fn: -90, at: ['kneeN', 54, 114] }, { t: 22, n: [86, -76], f: [-78, -88], fn: -90, ff: -90, an: [16, 8], at: ['hip', 62, 107] }],
  butterfly: [{ front: 1, legs: [[-112, 58], [112, -58]], arms: [[-10, 22], [10, -22]] }, { front: 1, legs: [[-78, 72], [78, -72]], arms: [[-10, 22], [10, -22]] }],
  wallcalf2: [{ t: 10, n: [2, 0], an: [84, 88], p: [['wall', 122]], at: ['footN', 78, 114] }, { t: 20, n: [50, -14], f: [-26, -34], an: [78, 98], p: [['wall', 122]], at: ['footN', 84, 114] }],
  childs: [{ t: 84, n: [0, -88], an: [0, 0], fn: -90, at: ['kneeN', 54, 114] }, { t: 97, hd: 108, n: [60, -88], an: [84, 80], fn: -90, at: ['kneeN', 62, 114] }],
  wallchest: [{ front: 1, legs: [[-6, -3], [6, 3]], arms: [[-90, 180], [8, 4]], p: [['wall', 44]] }, { t: 0, n: [6, -2], f: [-8, -10], an: [-88, 180], af: [4, 8], p: [['wall', 48]], at: ['footN', 72, 114] }],
  sphinx: [{ t: 90, n: [-90, -90], an: [98, 94], fn: -90, at: ['hip', 58, 111] }, { t: 56, hd: 20, n: [-90, -90], an: [2, 88], fn: -90, at: ['hip', 58, 111] }],
  squathold: [{ t: 0, n: [4, 0], an: [76, 88], p: [['pole', 104]] }, { t: 20, n: [118, -34], an: [72, 110], p: [['pole', 104]] }],
  towelpass: [{ front: 1, legs: [[-6, -3], [6, 3]], arms: [[-26, -24], [26, 24]], towel: 1 }, { front: 1, legs: [[-6, -3], [6, 3]], arms: [[-152, -154], [152, 154]], towel: 1 }],
  // ---- muscle, running and yoga
  inclinepress: [{ t: -48, n: [84, -4], an: [26, 180], p: [['incline', 26, 68, 100]], at: ['hip', 66, 94] }, { t: -48, n: [84, -4], an: [178, 180], p: [['incline', 26, 68, 100]], at: ['hip', 66, 94] }, 'press'],
  seatcurl: [{ t: -10, n: [90, 84], fn: 170, an: [-6, 20], p: [['seat', 30, 44, 88]], at: ['hip', 46, 81] }, { t: -10, n: [90, -24], fn: 60, an: [-6, 20], p: [['seat', 30, 44, 88]], at: ['hip', 46, 81] }, 'legpad'],
  bentcalf: [{ t: 6, n: [30, -26], an: [0, 0] }, { t: 6, n: [30, -26], fn: 35, an: [0, 0], at: ['footN', 68, 106] }, 'db2'],
  plank2: [{ t: 80, n: [-64, -90], an: [0, 90], fn: -90, at: ['kneeN', 44, 114] }, { t: 80, n: [-80, -80], an: [0, 90], fn: 20, at: ['footN', 24, 110] }],
  downdog: [{ t: 84, n: [0, -88], an: [0, 0], fn: -90, at: ['kneeN', 54, 114] }, { t: 130, n: [-26, -26], an: [50, 50], at: ['hip', 62, 65] }],
  fold: [{ t: 0, n: [4, -4], an: [6, 10] }, { t: 130, hd: 160, n: [2, -6], an: [-34, 20], at: ['footN', 58, 114] }],
  warrior1: [{ t: 0, n: [4, -4], an: [6, 10] }, { t: 0, n: [70, 0], f: [-47, -49], ff: 60, an: [176, 180], at: ['footN', 102, 114] }],
  warrior2: [{ t: 0, n: [32, 32], f: [-32, -32], ff: 60, an: [90, 90], af: [-90, -90], at: ['footN', 104, 114] }, { t: 0, n: [76, 0], f: [-50, -53], ff: 60, an: [90, 90], af: [-90, -90], at: ['footN', 102, 114] }],
  triangle: [{ t: 0, n: [32, 32], f: [-32, -32], ff: 60, an: [90, 90], af: [-90, -90], at: ['footN', 104, 114] }, { t: 72, n: [32, 32], f: [-32, -32], ff: 60, an: [0, 0], af: [180, 180], at: ['footN', 98, 114] }],
  tree: [{ front: 1, legs: [[-4, -2], [4, 2]], arms: [[-10, -4], [10, 4]] }, { front: 1, legs: [[3, 1], [45, -63]], toes: [-70, -30], arms: [[-25, 105], [25, -105]] }],
  chair: [{ t: 0, n: [4, -4], an: [6, 10] }, { t: 30, n: [66, -30], an: [152, 154] }],
  bridgepose: [{ t: -90, n: [136, 10], an: [90, 90], at: ['footN', 92, 114] }, { t: -112, hd: -84, n: [112, 2], an: [88, 90], at: ['footN', 92, 114] }],
  twist: [{ t: 0, n: [128, 14], f: [86, 90], ff: 180, an: [50, 120], at: ['hip', 58, 106] }, { t: 0, hd: -14, n: [128, 14], f: [86, 90], ff: 180, an: [62, 60], af: [-40, -14], at: ['hip', 58, 106] }],
  cobra: [{ t: 90, n: [-90, -90], an: [-120, 30], fn: -90, at: ['hip', 72, 111] }, { t: 58, hd: 30, n: [-90, -90], an: [-60, 30], fn: -90, at: ['hip', 72, 111] }],
  restpose: [{ t: -90, n: [136, 10], an: [90, 90], at: ['hip', 66, 111] }, { t: -90, n: [90, 90], fn: 150, an: [86, 92], at: ['hip', 66, 111] }],
  run: [{ t: 8, n: [30, -10], f: [-24, -62], ff: 10, an: [-40, 40], af: [30, 120], at: ['footN', 78, 114] }, { t: 10, n: [2, -28], f: [58, -22], ff: 80, fn: 45, an: [30, 120], af: [-46, 34], at: ['footN', 64, 110] }],
  walk: [{ t: 0, n: [2, 0], f: [-2, -2], an: [0, 10] }, { t: 4, n: [24, 8], f: [-16, -28], ff: 60, an: [-26, -6], af: [24, 50], at: ['footN', 88, 114] }],
  generic: [{ t: 0, n: [4, -4], an: [6, 10] }, { t: 0, n: [4, -4], an: [6, 10] }],
};
function joints(p) {
  if (p.front) {
    const hip = [p.hipx || 75, 62], sh = [hip[0], hip[1] - L.torso], J = { hip, sh, front: 1 };
    J.head = [sh[0], sh[1] - L.neck];
    ['F', 'N'].forEach((k, i) => {
      const s = i ? 1 : -1, h = [hip[0] + s * 5, hip[1]], a = [sh[0] + s * 10, sh[1] + 3];
      J['h' + k] = h; J['s' + k] = a;
      J['knee' + k] = go(h, p.legs[i][0], L.thigh); J['foot' + k] = go(J['knee' + k], p.legs[i][1], L.shin);
      J['toe' + k] = go(J['foot' + k], p.toes?.[i] ?? s * 70, 7);
      J['elbow' + k] = go(a, p.arms[i][0], L.upper); J['hand' + k] = go(J['elbow' + k], p.arms[i][1], L.fore);
    });
    const dy = 114 - Math.max(J.footN[1], J.footF[1]);
    for (const k in J) if (Array.isArray(J[k])) J[k][1] += dy;
    return J;
  }
  const hip = [0, 0], sh = go(hip, 180 - p.t, L.torso), J = { hip, sh, head: go(sh, 180 - (p.hd ?? p.t), L.neck) };
  for (const k of ['N', 'F']) {
    const leg = k === 'N' ? p.n : p.f || p.n, arm = k === 'N' ? p.an : p.af || p.an, ft = (k === 'N' ? p.fn : p.ff ?? (p.f ? undefined : p.fn)) ?? 90;
    J['knee' + k] = go(hip, leg[0], L.thigh); J['foot' + k] = go(J['knee' + k], leg[1], L.shin); J['toe' + k] = go(J['foot' + k], ft, L.foot);
    J['elbow' + k] = go(sh, arm[0], L.upper); J['hand' + k] = go(J['elbow' + k], arm[1], L.fore);
  }
  const [j, x, y] = p.at || ['footN', 68, 114], dx = x - J[j][0], dy = y - J[j][1];
  for (const k in J) J[k] = [J[k][0] + dx, J[k][1] + dy];
  J.bow = p.bow;
  return J;
}
const f1 = n => Math.round(n * 10) / 10;
const line = (c, ...pts) => `<polyline class="${c}" points="${pts.map(q => q.map(f1).join()).join(' ')}"/>`;
const rect = (x, y, w, h, c = 'pr', r = 3) => `<rect class="${c}" x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" rx="${r}"/>`;
const PROP = {
  bench: (J, x, w, y) => rect(x, y, w, 7) + rect(x + 5, y + 7, 4, FLOOR - y - 7, 'pr2', 0) + rect(x + w - 9, y + 7, 4, FLOOR - y - 7, 'pr2', 0),
  seat: (J, x, w, y) => PROP.bench(J, x, w, y) + rect(x, y - 46, 6, 48),
  seat0: (J, x, w, y) => PROP.bench(J, x, w, y),
  incline: (J, x, x2, y) => { const b = J.hip, a = J.sh; const d = [a[0] - b[0], a[1] - b[1]], l = Math.hypot(...d), n = [d[1] / l * 9, -d[0] / l * 9]; const s = n[1] < 0 ? -1 : 1; const o = q => [q[0] + n[0] * s, q[1] + n[1] * s]; return line('prl', o([b[0] - d[0] * .1, b[1] - d[1] * .1]), o([a[0] + d[0] * .35, a[1] + d[1] * .35])) + rect(b[0] - 8, y + 2, 26, 6) + rect(b[0], y + 8, 5, FLOOR - y - 8, 'pr2', 0); },
  incline2: (J, x, y) => { const b = J.hip, a = J.sh, o = q => [q[0] + 7, q[1] + 8]; return line('prl', o(b), o(a)) + line('prl2', [b[0] + 22, b[1] - 6], [b[0] + 22, FLOOR]); },
  box: (J, x, w, h) => rect(x, FLOOR - h, w, h),
  wall: (J, x) => rect(x - (x > 75 ? 0 : 6), -14, 6, FLOOR + 14, 'pr', 0),
  pad: (J, x, w) => rect(x - 8, 100, 8, 10) + rect(x - 14, 96, 6, 24, 'pr2'),
  pullbar: (J, y) => `<circle class="pr2" cx="72" cy="${y}" r="4"/>` + line('prl2', [40, y - 7], [104, y - 7]),
  bars: (J, y) => line('prl', [34, y], [110, y]) + line('prl2', [40, y], [40, FLOOR]) + line('prl2', [104, y], [104, FLOOR]),
  cable: (J, x, y) => line('wire', [x, y], J.handN) + rect(x - (x < 80 ? 14 : -1), -24, 7, FLOOR + 24, 'pr') + `<circle class="pr2" cx="${x}" cy="${y}" r="4"/>`,
  cableside: J => `<circle class="wirec" cx="${J.handN[0]}" cy="${J.handN[1]}" r="7"/>`,
  bandknee: (J, x) => line('wire', [x, J.kneeN[1] + 4], [J.kneeN[0] - 5, J.kneeN[1] + 4]) + rect(x, 40, 6, FLOOR - 40),
  sled: (J, x) => rect(x - 6, 104, 30, 12) + rect(x + 4, 82, 8, 24, 'pr2') + line('prl2', [x - 4, 104], [x - 4, 62]),
  strapfoot: J => line('wire', J.handN, J.footN),
  pole: (J, x) => line('prl2', [x, 40], [x, FLOOR]),
  bike: J => line('prl2', [52, 74], [66, 108], [104, 108], [96, 50]) + `<circle class="wirec" cx="66" cy="108" r="9"/><circle class="wirec" cx="104" cy="104" r="15"/>` + rect(42, 70, 20, 5),
};
const db = ([x, y]) => rect(x - 7, y - 5, 14, 10, 'wt', 3);
const plate = ([x, y]) => `<circle class="wt" cx="${f1(x)}" cy="${f1(y)}" r="13"/><circle class="hole" cx="${f1(x)}" cy="${f1(y)}" r="3"/>`;
const LOAD = {
  db1: (J) => db(J.handN), db2: (J, e, far) => J.front ? db(J.handN) + db(J.handF) : db(J.handN),
  bb: J => plate(J.handN), bbback: J => plate([J.sh[0] - 5, J.sh[1] + 1]),
  hinge: (J, e) => /barbell/.test(e) ? plate(J.handN) : db(J.handN), press: (J, e) => /barbell/.test(e) ? plate(J.handN) : /machine/.test(e) ? '' : db(J.handN),
  hiploaded: (J, e) => /barbell/.test(e) ? plate([J.hip[0], J.hip[1] - 9]) : db([J.hip[0], J.hip[1] - 11]),
  legpad: J => `<circle class="wt" cx="${f1(J.footN[0])}" cy="${f1(J.footN[1])}" r="6"/>`,
  kneeloaded: J => db([J.kneeN[0] - 4, J.kneeN[1] - 10]), ball: J => `<circle class="wt" cx="${f1(J.handN[0] + 5)}" cy="${f1(J.handN[1])}" r="9"/>`,
  platform: J => line('prl', [J.toeN[0] + 6, J.toeN[1] - 8], [J.footN[0] + 7, J.footN[1] + 12]),
  strap: J => line('wire', J.handN, [118, 100]), landmine: J => line('prl2', J.handN, [146, 118]) + plate([J.handN[0] + 6, J.handN[1] + 7]),
};
const HOT = [['thigh', /quad|glute|ham|hip|adduct|abduct|knee|leg/i], ['shin', /cal[fv]|tib|ankle|shin|soleus/i], ['torso', /chest|pec|back|lat|core|ab|oblique|trap|spine|trunk|rhomb/i], ['upper', /bicep|tricep|arm|delt|shoulder|cuff/i], ['fore', /forearm|grip/i]];
function figure(p, load, eq, hot, name) {
  const J = joints(p), h = k => hot.has(k) ? ' hot' : '';
  const leg = (k, c) => line(`lm ${c}${h('thigh')}`, J['h' + k] || J.hip, J['knee' + k]) + line(`ls ${c}${h('shin')}`, J['knee' + k], J['foot' + k]) + line(`lf ${c}`, J['foot' + k], J['toe' + k]);
  const arm = (k, c) => line(`la ${c}${h('upper')}`, J['s' + k] || J.sh, J['elbow' + k]) + line(`lr ${c}${h('fore')}`, J['elbow' + k], J['hand' + k]);
  let props = '', loadS = load && LOAD[load] ? LOAD[load](J, eq) : '';
  for (const [k, ...a] of p.p || []) props += PROP[k](J, ...a);
  const m = [(J.hip[0] + J.sh[0]) / 2, (J.hip[1] + J.sh[1]) / 2 + (J.bow || 0)];
  const torso = J.bow ? `<path class="lt${h('torso')}" d="M${J.hip.map(f1)} Q${f1(m[0])},${f1(m[1] + J.bow)} ${J.sh.map(f1)}"/>` : line(`lt${J.front ? ' wide' : ''}${h('torso')}`, J.hip, J.sh);
  const c = J.front ? '' : 'far', band = p.towel ? line('band', J.handF, J.handN) : p.band ? line('band', [J.kneeF[0], J.kneeF[1] - 5], [J.kneeN[0], J.kneeN[1] - 5]) : '';
  return `<svg class="fig" viewBox="0 -30 152 156" role="img" aria-label="${name}">${p.top ? '<rect class="mat" x="6" y="8" width="140" height="92" rx="8"/><text class="cap" x="76" y="117" text-anchor="middle">Seen from above</text>' : '<line class="fl" x1="4" x2="148" y1="121.5" y2="121.5"/>'}${props}${leg('F', c)}${arm('F', c)}${torso}<circle class="hd" cx="${f1(J.head[0])}" cy="${f1(J.head[1])}" r="${L.head}"/>${leg('N', '')}${loadS}${arm('N', '')}${band}</svg>`;
}
const FIG = { run: 'run', cardio: 'walk', 'goblet-squat': 'squat', 'back-squat': 'backsquat', 'bench-press': 'dbbench', 'incline-dumbbell-press': 'inclinepress', 'leg-curl': 'seatcurl', 'reverse-lunge': 'lunge', 'push-up': 'pushup', plank: 'plank2', 'side-plank': 'sideplank', 'bird-dog': 'birddog', 'bent-knee-calf-raise': 'bentcalf', 'downward-dog': 'downdog', 'standing-forward-fold': 'fold', 'warrior-one': 'warrior1', 'warrior-two': 'warrior2', 'triangle-pose': 'triangle', 'tree-pose': 'tree', 'chair-pose': 'chair', 'bridge-pose': 'bridgepose', 'seated-twist': 'twist', cobra: 'cobra', 'rest-pose': 'restpose', 'cat-cow': 'catcow2', 'open-book': 'openbook2', 'strap-hamstring-stretch': 'straphams', 'half-split': 'halfsplit', 'half-kneeling-hip-flexor': 'hipflex', 'side-lying-quad-stretch': 'sidequad', 'figure-four': 'figfour', pigeon: 'pigeon', butterfly: 'butterfly', 'wall-calf-stretch': 'wallcalf2', 'childs-pose': 'childs', 'wall-chest-stretch': 'wallchest', sphinx: 'sphinx', 'deep-squat-hold': 'squathold', 'towel-shoulder-pass': 'towelpass', 'lunge-rotation': 'worldsgreat', 'backward-walk': 'backwalk', 'wall-ankle-rock': 'wallankle', 'hip-90-90': 'hipswitch', 'couch-stretch': 'couch', 'lat-pulldown': 'pulldown', 'pull-up': 'pullup', 'weighted-pull-up': 'pullup', 'cable-row': 'cablerow', 'chest-supported-row': 'chestrow', 'one-arm-row': 'onearmrow', 'dumbbell-bench-press': 'dbbench', 'dumbbell-floor-press': 'floorpress', 'incline-push-up': 'inclinepush', 'explosive-push-up': 'plyopush', dip: 'dip', 'assisted-dip': 'dip', 'dumbbell-shoulder-press': 'seatedohp', 'lateral-raise': 'lateral', 'dumbbell-curl': 'curl', 'hammer-curl': 'curl', 'incline-curl': 'inclinecurl', 'triceps-pushdown': 'pushdown', 'overhead-triceps-extension': 'ohext2', 'external-rotation': 'extrot', 'romanian-deadlift': 'rdl', 'dumbbell-rdl': 'rdl', 'single-leg-rdl': 'slrdl', 'hip-thrust': 'hipthrust', 'single-leg-glute-bridge': 'slbridge', 'wall-sit': 'wallsit', 'leg-press': 'legpress', 'heels-up-goblet-squat': 'wedgesquat', 'lateral-band-walk': 'bandwalk', 'step-down': 'stepdown', 'heel-raised-step-up': 'heelstep', 'split-squat-hold': 'splithold', 'raised-split-squat': 'atgsplit', 'deep-split-squat': 'deepsplit', 'tibialis-raise': 'tib', 'standing-calf-raise': 'stepcalf', 'medball-rotation-throw': 'rotthrow', 'dead-bug': 'deadbug', 'pogo-hop': 'pogo', 'box-jump': 'boxjump' };
WT.FIG = FIG; WT.POSES = POSES;
WT.diagram = (ex) => {
  const key = POSES[ex.fig || FIG[ex.id]] ? ex.fig || FIG[ex.id] : 'generic', raw = POSES[key];
  const load = typeof raw.at(-1) === 'string' ? raw.at(-1) : null, frames = raw.filter(x => typeof x !== 'string');
  const noLoad = ex.type !== 'weight' && !/dumbbell|barbell|medball/.test((ex.equipment || []).join());
  const hot = new Set(HOT.filter(([, re]) => (ex.muscles || []).some(m => re.test(m))).map(x => x[0]));
  const lab = frames.length > 2 ? ['Start', 'Middle', 'Finish'] : ex.type === 'run' ? ['Start', 'Moving'] : ex.type === 'time' && key.match(/plank|hang/) ? ['Set up', 'Hold'] : ex.type === 'time' && ex.focus?.includes('yoga') ? ['Set up', 'Hold'] : ex.type === 'time' && ex.focus?.includes('flexibility') ? ['Set up', 'Stretch'] : ['Start', 'Finish'];
  const keep = load && ['legpad', 'platform', 'strap', 'landmine', 'ball'].includes(load);
  return `<div class="dia n${frames.length}">${frames.map((f, i) => `<figure>${figure(f, noLoad && !keep ? null : load, (ex.equipment || []).join(), hot, `${ex.name.replace(/[<>"&]/g, '')}, ${lab[i].toLowerCase()} position`)}<figcaption>${lab[i]}</figcaption></figure>`).join('')}</div>`;
};
}
