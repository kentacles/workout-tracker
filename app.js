/* Screens and storage. Everything the user enters stays in this browser's localStorage. */
{
const KEY = 'workout-tracker.v1', $ = (s, r = document) => r.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const blank = () => ({ v: 1, ready: false, profile: { name: '', age: '', ft: '', inch: '', weight: '', exp: 'some', sports: {}, bigger: false, arms: false, knee: false, flexibility: false, muscle: false, lean: false, mainTrack: null, pains: [], days: 3, minutes: 60, gym: true, dumbbells: true }, goal: { total: 30, every: 5, from: 0, rewards: {}, claimed: [] }, reached: 0, knee: { stage: 1, since: new Date().toISOString() }, run: null, log: [], active: null, addon: null });
let P, PD, S, step = 0, edit = null, wantEdit = null, by = {}, memoryOnly = false;
const valid = d => d && d.v === 1 && d.profile && d.profile.sports && d.goal && d.goal.total > 0 && d.goal.every > 0 && Array.isArray(d.log) && d.log.every(l => l && l.date && Array.isArray(l.items));
function load() { const b = blank(); try { const d = JSON.parse(localStorage.getItem(KEY)); if (valid(d)) return { ...b, ...d, profile: { ...b.profile, ...d.profile }, goal: { ...b.goal, ...d.goal } }; } catch { } return b; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { if (!memoryOnly) toast('This browser is not saving data. Back up from Profile.'); memoryOnly = true; } }
const DEF = ['Dessert', 'Game night', 'Movie night', 'Favorite takeout', 'New gear', 'Something big'];
const rewardAt = i => S.goal.rewards[i] || DEF[WT.rewardSpots(S.goal).indexOf(i) % DEF.length] || 'A treat';
const unit = () => S.log.some(l => l.kind === 'sport' && l.counts) ? 'sessions' : 'workouts';
const gear = () => Math.min(WT.GEAR.length, S.reached);
const avatar = () => WT.avatar(gear(), false, S.profile.look);
const day = (d, o = { weekday: 'short', month: 'short', day: 'numeric' }) => new Date(d).toLocaleDateString(undefined, o);
const ic = { home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', plan: '<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>', log: '<path d="M4 20V4M4 20h16M8 15l4-4 3 2 5-6"/>', me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>' };
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
const TABS = [['home', 'Home'], ['plan', 'Plan'], ['log', 'History'], ['me', 'Profile']];
let view = 'home', cur = 0, timer = null, tick = null, wake = null, trend = null, whole = false;
function toast(t) { $('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.role = 'status'; e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 3200); }
function dialog(html, cls = '') { $('dialog')?.remove(); const d = document.createElement('dialog'); d.className = cls; d.innerHTML = html; document.body.append(d); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.showModal(); return d; }
const go = v => { if (location.hash.slice(1) === v) { view = v; render(); } else location.hash = v; };
const fitPlan = w => WT.planFor(w, P, S.profile, { knee: S.knee, run: S.run, log: S.log, pd: PD });
const an = a => esc(WT.areaName(PD, a)), cap = t => t[0].toUpperCase() + t.slice(1);
const nextW = () => WT.nextWorkout(P, S.log, S.profile);
const mainT = () => WT.tracksFor(P, S.profile).main, rc = () => mainT().levels ? WT.runCheck(P, S.run, S.profile, S.log, PD) : null;
const kc = () => WT.kneeCheck(P, S.knee, S.log);

// ---------- home
function home() {
  const g = WT.progress(S.goal, S.log), w = nextW(), a = S.active, ask = pendingMorning(), wk = WT.streakWeeks(S.log);
  const wn = WT.thisWeek(WT.counted(S.log).filter(l => l.kind !== 'sport')), pause = WT.pausing(S.profile, PD), checks = S.profile.pains.filter(p => p.flags?.length);
  return `<section class="hero"><button data-a="char" aria-label="About your character" style="padding:0">${avatar()}</button><div class="info"><h1>${g.done ? 'Goal reached!' : `${g.n} of ${g.total} ${unit()}`}</h1><div class="bar"><i style="width:${g.n / g.total * 100}%"></i></div><p>${g.done ? 'Time for a new board.' : `${g.toReward} to go until <b>${esc(rewardAt(g.next))}</b>`}</p><p class="sm">${wn} of ${S.profile.days} workouts this week${wk > 1 ? `, ${wk} weeks in a row` : ''}</p></div></section>
  <section class="next pad stackv">${ask ? `<div class="note stackv"><b>How was your ${an(ask.area)} the morning after ${day(ask.log.date, { weekday: 'long' })}'s workout?</b><div class="pills"><button class="pill" style="background:var(--bg)" data-a="morning" data-area="${ask.area}" data-v="normal">Normal</button><button class="pill" style="background:var(--bg)" data-a="morning" data-area="${ask.area}" data-v="sore">Still sore</button><button class="pill" style="background:var(--bg)" data-a="morning" data-area="${ask.area}" data-v="worse">Worse than before</button></div></div>` : ''}
  ${pause.length ? `<div class="note"><b>${pause.map(w => esc(w.advice)).join(' ')}</b><p>Workouts are paused until you've been checked.</p></div>` : ''}${backupDue() ? `<div class="note"><b>Time for a monthly backup.</b> Save a copy to Google Drive or email it to yourself. <button class="text" data-a="backup">Back up</button></div>` : ''}
  ${strength() && !S.profile.lifts && WT.counted(S.log).length < 5 ? '<div class="note"><b>Know your current lifts?</b> Add them to get closer starting weights. <button class="text" data-a="addlifts">Add</button> <button class="text" data-a="nolifts">Not now</button></div>' : ''}
  ${checks.map(p => `<div class="note"><b>Get your ${an(p.area)} checked.</b> Exercises that load it are out of your plan until then. <button class="text" data-a="cleared" data-area="${p.area}">I've had it checked</button></div>`).join('')}
  ${g.done ? `<button class="primary" data-a="newgoal">Start a new goal</button>` : ''}
  <div>${a ? `<h2>${esc(a.name)}</h2><p class="soft">In progress, ${count(a)}</p><button class="primary" data-a="resume">Continue workout</button>` : `<h2>${esc(w.name)}</h2><p class="soft">${esc(w.summary)}</p>${pause.length ? '' : `<button class="primary" data-a="preview" data-id="${w.id}">Start workout</button>`}<button class="text" data-a="plan">Choose a different one</button>`}</div>${pause.length ? '' : addonCards()}${sportCard()}</section>
  <section class="boardwrap">${WT.board(S.goal, g.n, gear(), !whole, WT.boardTheme(P, S.profile), S.profile.look)}<button class="second" style="width:100%;border-radius:0;min-height:52px" data-a="whole">${whole ? 'Show less' : 'See the whole board'}</button></section>`;
}
const backupDue = () => S.log.length > 0 && Date.now() - new Date(S.lastBackup || Math.min(...S.log.map(l => +l.id || +new Date(l.date)))) > 30 * 864e5;
const pendingMorning = () => { const today = new Date().toDateString(); for (const area of WT.painAreas(S.profile)) { const l = [...S.log].reverse().find(x => x.pains?.[area] != null); if (l && !l.morning?.[area] && new Date(l.date).toDateString() !== today) return { area, log: l }; } return null; };
// ---------- plan
const low = t => t[0].toLowerCase() + t.slice(1);
const amount = it => it.seconds ? (it.seconds >= 120 || it.segments ? `${it.seconds / 60} min` : `${it.sets} × ${it.seconds} s`) : `${it.sets} × ${it.reps[0]} to ${it.reps[1]}`;
const wrow = w => `<button class="item" data-a="preview" data-id="${w.id}"><span class="g"><b>${esc(w.name)}</b><br><span class="soft sm">${esc(w.summary)}</span></span><span class="soft sm">${w.items.some(i => i.segments) ? fitPlan(w).minutes : w.minutes} min</span></button>`;
function plan() {
  const k = kc(), rn = rc(), nx = nextW().id, kneeOn = WT.painAreas(S.profile).includes('knee');
  return `<div class="pad stackv"><h1>Your plan</h1><section><h2>${mainT().id === 'strength' && S.profile.gym ? 'Gym days' : esc(WT.tracksFor(P, S.profile).main.name)}</h2><p class="soft sm">Done in turn. Next up: ${esc(P.workouts.find(w => w.id === nx).name)}.</p>${WT.rotation(P, S.profile).map(wrow).join('')}${WT.tracksFor(P, S.profile).main.tips ? `<ul class="sm" style="margin-top:10px">${WT.tracksFor(P, S.profile).main.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</section>
  ${rn ? `<div class="note stackv"><h3>Level ${rn.level} of ${rn.of}: ${esc(rn.cur.name)}</h3>${rn.next ? `<div><b>Before level ${rn.level + 1}, ${esc(low(rn.next.name))}:</b><ul class="sm" style="list-style:none;padding:0;margin-top:6px">${rn.tests.map(t => `<li>${t[1] ? '✓' : '○'} ${esc(t[0])}</li>`).join('')}</ul></div>` : '<p class="sm">This is the last level. Keep it up.</p>'}<p class="sm">${esc(rn.track.longestRunRule || '')}</p><div class="row">${rn.ok ? '<button class="primary" data-a="runlv" data-d="1">Move up</button>' : ''}${rn.level > 1 ? '<button class="text" data-a="runlv" data-d="-1">Go back a level</button>' : ''}</div></div>` : ''}
  ${strength() && S.profile.gym && S.profile.dumbbells ? `<section><h2>When you can't get to the gym</h2>${wrow(P.workouts.find(w => w.id === mainT().homeStandIn))}</section>` : ''}
  ${WT.addons(P, S.profile).filter(w => w.id !== 'knee-care').map(w => `<section class="stackv"><h2>${esc(w.name)}</h2><p class="soft sm">${esc(w.summary)} It doesn't move you along the board.</p>${addonCard(w)}</section>`).join('')}
  ${kneeOn && k.cur ? `<section class="stackv"><h2>Knee training</h2><p class="soft sm">A short add-on. Do it with a workout or on its own. It has its own stages and doesn't move you along the board.</p>${addonCard(P.workouts.find(w => w.id === 'knee-care'))}<div class="note stackv"><h3>Stage ${S.knee.stage} of ${P.kneeStages.length}: ${esc(k.cur.name)}</h3><p class="sm">${k.cur.exercises.map(i => esc(by[i].name)).join(', ')}</p>${k.next ? `<div><b>To reach stage ${S.knee.stage + 1}, ${esc(k.next.name.toLowerCase())}:</b><ul class="sm" style="list-style:none;padding:0;margin-top:6px">${k.tests.map(t => `<li>${t[1] ? '✓' : '○'} ${esc(t[0])}</li>`).join('')}</ul></div>` : '<p class="sm">This is the last stage. Keep it up.</p>'}<div class="row">${k.ok ? '<button class="primary" data-a="stage" data-d="1">Move up</button>' : ''}${S.knee.stage > 1 ? '<button class="text" data-a="stage" data-d="-1">Go back a stage</button>' : ''}</div></div><p class="sm">${esc(P.kneeSharpPain)}</p><p class="sm"><b>${esc(P.kneeUrgent)}</b></p></section>` : ''}
  <section><h2>All exercises</h2>${P.exercises.map(e => `<button class="item" data-a="info" data-id="${e.id}"><span class="g"><b>${esc(e.name)}</b><br><span class="soft sm">${esc(e.muscles.join(', '))}</span></span></button>`).join('')}</section></div>`;
}
const painNotes = () => `<div class="sm stackv" style="gap:8px"><p>${esc(PD.sharp)}</p><p><b>${esc(PD.emergency)}</b></p></div>`;
const warningsFor = a => PD.warnings.filter(w => w.areas === 'all' || w.areas.includes(a));
const LAB = { surf: 'Surfing', basketball: 'Basketball', knee: 'Knees', physique: 'Physique', flexibility: 'Flexibility', running: 'Running', yoga: 'Yoga', lean: 'Staying lean', muscle: 'Building muscle' };
const why = ex => WT.reasons(ex, S.profile).map(([k, t]) => `<p><b>${LAB[k] || k}:</b> ${esc(t)}</p>`).join('');
const about = ex => `<div class="stackv"><div class="stackv" style="gap:8px">${why(ex)}</div><div><h3>How to do it</h3><ol>${ex.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ol></div><p><b>Avoid:</b> ${esc(ex.mistake)}</p></div>`;

// ---------- workout
/* Two sessions can be open at once: the main workout and the knee add-on. Each keeps its own checklist and place. */
const isAddon = w => w.addon || w.id === 'knee-care', strength = () => WT.needsGym(P, S.profile);
const inSession = () => view === 'go' || view === 'knee', slot = () => (view === 'knee' ? 'addon' : 'active'), ses = () => S[slot()];
const openSession = () => { if (inSession()) cur = ses()?.cur || 0; };
/* Saved sessions from older versions: knee sessions move to their own slot, and ones with unknown exercises are dropped. */
function tidy(d) {
  if (d.active?.workoutId === 'knee-care') { d.addon ||= d.active; d.active = null; }
  for (const k of ['active', 'addon']) if (d[k] && !d[k].items?.every(i => by[i.ex])) d[k] = null;
  WT.yogaToSport(d.profile);
  if (d.profile.bigger) d.profile.hadBigger = true; // new people pick "Build muscle" instead
  return d;
}
/* Next to a workout, the add-on leaves out warm-ups that workout already has. */
function sessionPlan(w) { const its = fitPlan(w); return isAddon(w) && S.active ? Object.assign(its.filter(i => i.block !== 'warmup' || !S.active.items.some(x => x.ex === i.exercise)), { changes: its.changes, minutes: its.minutes }) : its; }
const count = a => { const x = a.items.flatMap(i => i.sets); return `${x.filter(s => s.done).length} of ${x.length} sets done`; };
function addonCard(w) {
  const open = S.addon?.workoutId === w.id ? S.addon : null, today = S.log.some(l => l.workoutId === w.id && new Date(l.date).toDateString() === new Date().toDateString()), knee = w.id === 'knee-care', rest = knee ? WT.kneeRest(P, S.knee, S.log) : null;
  return `<div class="note row"><span class="g"><b>${esc(w.name)}</b><br><span class="soft sm">${open ? `In progress, ${count(open)}` : today ? 'Done today' : rest ? rest : `Optional add-on, ${knee ? `stage ${S.knee.stage}, ` : ''}about ${sessionPlan(w).minutes} min`}</span></span><button class="second" style="background:var(--bg)" data-a="${open ? 'kneego' : 'preview'}" data-id="${w.id}">${open ? 'Continue' : today ? 'Do again' : rest ? 'Start anyway' : 'Start'}</button></div>`;
}
const addonCards = () => WT.addons(P, S.profile).map(addonCard).join('');
function makeItem(it) {
  if (it.segments) it = { ...it, seconds: WT.total(it.segments) };
  const ex = by[it.exercise], s = WT.suggest(ex, it, S.profile, S.log, { moveUp: kc().ok, pd: PD, lifts: P.lifts });
  return { ex: ex.id, block: it.block, plan: it, tip: (it.swapped ? `Swapped in because of your ${WT.areaName(PD, it.swapped)}. ` : '') + s.why, ready: s.ready, ease: s.ease, target: { w: s.w, r: s.r }, sets: Array.from({ length: it.sets }, () => ({ w: s.w, r: s.r, done: false })), note: '', felt: null };
}
function start(id) {
  const w = P.workouts.find(x => x.id === id);
  const add = isAddon(w);
  S[add ? 'addon' : 'active'] = { workoutId: id, name: w.name, counts: !add, standsFor: id === mainT().homeStandIn && strength() && S.profile.gym ? nextW().id : undefined, started: new Date().toISOString(), pains: {}, sharp: [], items: sessionPlan(w).map(makeItem) };
  cur = 0; save(); go(add ? 'knee' : 'go');
}
function workout() {
  const a = ses(); if (!a) return '';
  cur = Math.max(0, Math.min(cur, a.items.length - 1)); if (a.cur !== cur) { a.cur = cur; save(); }
  const it = a.items[cur], ex = by[it.ex], timed = !!it.plan.seconds, weighted = ex.type === 'weight', run = ex.type === 'run', long = run || it.plan.seconds >= 120, u = long ? 'min' : timed ? 'sec' : 'reps', past = WT.history(S.log, ex.id)[0], last = cur === a.items.length - 1;
  const perHand = weighted && ex.equipment.includes('dumbbell') && !ex.equipment.includes('machine') && !/goblet|overhead-triceps|weighted-pull|external|one-arm/.test(ex.id);
  const stepper = (k, i, v, l, d) => `<div class="step"><button data-a="bump" data-k="${k}" data-i="${i}" data-d="${-d}" aria-label="Less ${l}, set ${i + 1}">−</button><label>${l}<input id="s-${ex.id}-${i}-${k}" type="number" inputmode="decimal" min="0" step="any" value="${k === 'r' && long ? v / 60 : v}" data-k="${k}" data-i="${i}"></label><button data-a="bump" data-k="${k}" data-i="${i}" data-d="${d}" aria-label="More ${l}, set ${i + 1}">+</button></div>`;
  return `<header class="top"><div class="row"><button data-a="leave" aria-label="Back to home">←</button><b class="g">${esc(a.name)}</b><button data-a="finish" style="font-weight:800">Finish</button></div><div class="dots">${a.items.map((x, i) => `<button data-a="jump" data-i="${i}" class="${x.sets.every(s => s.done) ? 'd' : ''} ${i === cur ? 'c' : ''}" aria-label="${esc(by[x.ex].name)}"><i></i></button>`).join('')}</div></header>
  <div class="pad stackv"><div><h1 style="font-size:28px">${esc(ex.name)}</h1><p class="soft">${ex.perSide ? 'Each side. ' : ''}${long ? '' : it.plan.rest ? `Rest ${it.plan.rest} seconds.` : ''}${perHand ? ' Weight is per dumbbell.' : ''}</p></div>
  ${WT.diagram(ex)}
  <div class="note sm"><b>${weighted ? `${it.target.w} lb × ` : ''}${long ? it.target.r / 60 : it.target.r} ${u}.</b> ${esc(it.tip)}${it.ready ? ` <button class="text" data-a="swap" data-id="${ex.harder}">Try ${esc(by[ex.harder].name)}</button>` : ''}${it.ease && easeTo(ex) ? ` <button class="text" data-a="swap" data-id="${easeTo(ex)}">Switch to ${esc(by[easeTo(ex)].name)}</button>` : ''}</div>
  ${(it.block === 'stretch' || run || ex.focus?.includes('yoga')) && trackOf({ id: a.workoutId })?.stop ? `<p class="sm">${esc(trackOf({ id: a.workoutId }).stop)}</p>` : ''}
  ${run ? guideBox(it) : ''}
  <div class="stackv" style="gap:8px">${it.sets.map((s, i) => `<div class="set ${s.done ? 'done' : ''} ${weighted ? '' : 'nw'}"><b>${i + 1}</b>${weighted ? stepper('w', i, s.w, 'lb', Math.min(5, ex.increment || 5)) : ''}${stepper('r', i, s.r, u, long ? 60 : timed ? 5 : 1)}<button class="chk" data-a="check" data-i="${i}" aria-pressed="${s.done}" aria-label="Set ${i + 1} done">${CHECK}</button></div>`).join('')}</div>
  <div class="row" style="flex-wrap:wrap">${timed && !run ? `<button class="second" data-a="hold">Start timer</button>` : ''}${run ? '' : '<button class="text" data-a="addset">Add a set</button>'}${it.sets.length > 1 ? '<button class="text" data-a="dropset">Remove a set</button>' : ''}<button class="text" data-a="alts">Swap</button><button class="text danger" data-a="hurt">Something hurts</button></div>
  ${past ? `<p class="soft sm">Last time, ${day(past.date)}: ${past.sets.filter(s => s.done).map(s => (weighted ? `${s.w}×` : '') + (long ? s.r / 60 : s.r)).join(', ')} ${weighted ? '' : u}${past.note ? `. “${esc(past.note)}”` : ''}</p>` : ''}
  <div><h3>How did it feel?</h3><div class="pills" style="margin-top:6px">${[['easy', 'Easy'], ['right', 'About right'], ['hard', 'Hard']].map(([v, l]) => `<button class="pill" data-a="felt" data-v="${v}" aria-pressed="${it.felt === v}">${l}</button>`).join('')}</div></div>
  <label class="field">Comment<textarea id="note-${ex.id}" data-note placeholder="How did the sets go?">${esc(it.note)}</textarea></label>
  <details ${past ? '' : 'open'}><summary>Why and how</summary>${about(ex)}</details>
  ${view === 'go' ? addonCards() : S.active ? `<div class="note row"><span class="g"><b>${esc(S.active.name)}</b><br><span class="soft sm">In progress, ${count(S.active)}</span></span><button class="second" style="background:var(--bg)" data-a="resume">Go back</button></div>` : ''}
  <div class="row">${cur ? '<button class="second" data-a="move" data-d="-1" style="min-height:54px">Back</button>' : ''}<button class="primary" data-a="${last ? 'finish' : 'move'}" data-d="1">${last ? 'Finish workout' : `Next: ${esc(by[a.items[cur + 1].ex].name)}`}</button></div></div>`;
}
const easeTo = (ex, area) => { const a = area || WT.painFor(ex, S.profile, S.log, PD)?.area, id = a && WT.swapTo(ex, a, P, PD, P.workouts.find(w => w.id === ses().workoutId)?.place === 'home'); return id && by[id] && !ses().items.some(i => i.ex === id) ? id : null; };
function check(i, viaTimer) {
  const it = ses().items[cur]; delete it.guide; const s = it.sets[i]; s.done = !s.done; save(); render(true);
  if (s.done) { navigator.vibrate?.(30); if (it.sets.some(x => !x.done) && it.plan.rest) runTimer(it.plan.rest, 'Rest'); else if (!viaTimer) stopTimer(); } else stopTimer();
}
/* Guided runs. Only the start time is saved, so the run keeps its place if the page reloads. */
const KIND = { run: { walk: 'Walk', easy: 'Run easy', fast: 'Run fast' }, cardio: { walk: 'Slow', easy: 'Easy', fast: 'Fast' } };
const kindOf = (it, k) => (KIND[it.ex] || KIND.cardio)[k], span = n => (n < 60 ? `${n} seconds` : `${+(n / 60).toFixed(1)} min`), clock = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
const part = (it, x) => (x.of ? `<li><b>${x.repeat} times:</b> ${x.of.map(y => `${kindOf(it, y.kind).toLowerCase()} ${span(y.seconds)}`).join(', then ')}</li>` : `<li><b>${kindOf(it, x.kind)}</b> ${span(x.seconds)}</li>`);
const spent = g => (g.held ?? (Date.now() - g.t0) / 1000);
function guideBox(it) {
  const g = it.guide; if (it.sets[0].done && !g) return `<ol class="sm" style="margin:0">${it.plan.segments.map(x => part(it, x)).join('')}</ol>`;
  if (!g) return `<div class="note stackv"><ol style="margin:0">${it.plan.segments.map(x => part(it, x)).join('')}</ol><button class="second" style="background:var(--bg)" data-a="guide">Start guided timer</button><p class="sm">One low tone means ${kindOf(it, 'walk').toLowerCase()}, two mean ${kindOf(it, 'easy').toLowerCase()}, and three mean ${kindOf(it, 'fast').toLowerCase()}. Keep this screen on to hear them.</p></div>`;
  return `<div class="guide stackv" id="guide"><b id="gk" role="status"></b><span id="gt" class="big"></span><p id="gn"></p><div class="bar"><i id="gb"></i></div><div class="row"><button class="second g" data-a="gpause">${g.held != null ? 'Continue' : 'Pause'}</button><button class="second g" data-a="gskip">Skip part</button><button class="second g" data-a="gstop">Stop</button></div></div>`;
}
let gtick = null;
function runGuide() {
  clearInterval(gtick); if (!inSession() || !ses()) return; const it = ses().items[cur]; if (!it?.guide) return;
  const f = () => {
    const g = it.guide, box = $('#guide'); if (!g || !box) return clearInterval(gtick);
    const segs = it.plan.segments, at = WT.guideAt(segs, spent(g));
    if (at.done) { clearInterval(gtick); it.sets[0].r = WT.total(segs) - (g.cut || 0); cue('walk'); if (it.sets[0].done) { delete it.guide; save(); render(true); } else check(0, true); toast('Done. Nice work.'); return; }
    if (at.i !== g.i) { g.i = at.i; save(); cue(at.kind); }
    $('#gk').textContent = kindOf(it, at.kind); $('#gt').textContent = clock(Math.ceil(at.left)); $('#gn').textContent = `${at.next ? `Next: ${kindOf(it, at.next.kind).toLowerCase()}, ${span(at.next.seconds)}. ` : 'Last part. '}${clock(Math.ceil(at.leftAll))} left in total.`; $('#gb').style.width = `${100 - at.leftAll / WT.total(segs) * 100}%`;
  }; f(); if (it.guide && it.guide.held == null) gtick = setInterval(f, 250);
}
function cue(kind) { const n = { walk: 1, easy: 2, fast: 3 }[kind]; navigator.vibrate?.(Array.from({ length: n * 2 - 1 }, (_, i) => (i % 2 ? 120 : n === 1 ? 500 : 220))); for (let i = 0; i < n; i++) beep(n === 1 ? 440 : 880, i * .32, n === 1 ? .6 : .2); }
function runTimer(sec, label, onEnd) {
  stopTimer(); timer = { end: Date.now() + sec * 1000, label, onEnd };
  const b = document.createElement('div'); b.className = 'rest'; b.innerHTML = `<div class="row"><b class="big"></b><b class="g">${label}</b><button data-a="more">+15 s</button><button data-a="skip">${onEnd ? 'Cancel' : 'Skip'}</button></div>`; document.body.append(b);
  const f = () => { const l = Math.ceil((timer.end - Date.now()) / 1000); if (l <= 0) { const t = timer; stopTimer(); navigator.vibrate?.([200, 100, 200]); beep(); if (t.onEnd) t.onEnd(); else toast('Rest is over. Next set.'); } else $('.big', b).textContent = `${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`; }; f(); tick = setInterval(f, 250);
}
function stopTimer() { clearInterval(tick); timer = null; $('.rest')?.remove(); }
let ac; function beep(hz = 880, wait = 0, len = .25) { try { ac ||= new AudioContext(); ac.resume(); const at = ac.currentTime + wait, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz; g.gain.value = .15; o.connect(g).connect(ac.destination); o.start(at); o.stop(at + len); } catch { } }
async function keepAwake(on) { try { if (on && !wake && document.visibilityState === 'visible') { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => wake = null); } else if (!on && wake) await wake.release(); } catch { } }
function swap(id) { const a = ses(), it = a.items[cur], ex = by[id]; a.items[cur] = makeItem({ block: it.block, ...(it.plan.from?.[id] || ex.default || { sets: it.plan.sets, reps: [8, 12], rest: 60 }), ...(ex.type === 'run' && it.plan.segments ? { segments: it.plan.segments } : {}), exercise: id, from: { ...it.plan.from, [it.ex]: { ...it.plan, from: undefined } } }); stopTimer(); save(); $('dialog')?.close(); render(); toast(`Switched to ${ex.name}`); }
const SETUP = { go: 'Mild. Your plan goes ahead as normal.', hold: 'Your plan holds steady on exercises that load it until this settles.', ease: 'Exercises that load it start about 20% lighter.', swap: 'Harder exercises for this area get swapped out.' };
const NEXT = { go: 'You can progress next time if it feels normal in the morning.', hold: 'Same weight and reps next time.', ease: 'About 20% lighter next time, with a swap offered.', swap: "Harder exercises for it get swapped out next time. If it hasn't settled by tomorrow, see a physio or doctor." };
const painBox = (v, mode, sharp) => `<div class="row"><b class="big" style="font-size:34px;min-width:54px">${v}</b><p class="sm">${esc(sharp ? PD.sharp : mode ? (mode === 'setup' ? SETUP : NEXT)[WT.ruleFor(PD, v).effect] : WT.ruleFor(PD, v).action)}</p></div>`;
const painField = (area, v, mode, sharp) => `<div><label class="field" for="pain-${area}">${esc(cap(WT.areaName(PD, area)))} pain, 0 to 10<input type="range" id="pain-${area}" data-pain="${area}" data-mode="${mode || ''}" min="0" max="10" value="${v}"></label><div>${painBox(v, mode, sharp)}</div></div>`;
function finishDialog() {
  const a = ses(), all = a.items.flatMap(i => i.sets), n = all.filter(s => s.done).length;
  if (!n) return void dialog(`<div class="stackv"><h2>No sets checked off yet</h2><p>Check off at least one set to save this workout.</p><button class="primary" data-a="close">Keep going</button><button class="text danger" data-a="discard">Discard workout</button></div>`);
  dialog(`<div class="stackv"><h2>Finish ${esc(a.name)}?</h2><p>${n} of ${all.length} sets done.${n < all.length ? ' Unchecked sets are saved as skipped.' : ''}</p>${WT.painAreas(S.profile).map(x => painField(x, a.pains[x] ?? 0, 'next', a.sharp.includes(x))).join('')}${WT.painAreas(S.profile).length ? painNotes() : ''}<button class="primary" data-a="save">Save workout</button><button class="text" data-a="close">Keep going</button><button class="text danger" data-a="discard">Discard workout</button></div>`);
}
function complete() {
  const a = ses(), pains = { ...a.pains, ...Object.fromEntries([...document.querySelectorAll('dialog [data-pain]')].map(x => [x.dataset.pain, +x.value])) }, before = WT.progress(S.goal, S.log).n;
  S.log.push({ id: String(Date.now()), date: new Date().toISOString(), minutes: Math.max(1, Math.round((Date.now() - new Date(a.started)) / 6e4)), workoutId: a.workoutId, standsFor: a.standsFor, counts: a.counts, name: a.name, pains, sharp: a.sharp, morning: {}, items: a.items.map(({ ex, sets, note, felt }) => ({ ex, sets, note, felt })) });
  S[slot()] = null; stopTimer();
  const { g, hit } = advance(before);
  save(); $('dialog')?.close(); const back = !a.counts && S.active ? 'go' : 'home'; location.replace('#' + back); view = back; openSession(); render();
  tell(a.name, before, g, hit);
}
function advance(before) {
  const g = WT.progress(S.goal, S.log), hit = g.n > before && WT.rewardSpots(S.goal).includes(g.n) && !S.goal.claimed.includes(g.n);
  if (hit) { S.reached++; S.goal.claimed.push(g.n); }
  return { g, hit };
}
const tell = (name, before, g, hit) => { if (hit) reward(g.n); else toast(g.n > before && !g.done ? `Space ${g.n}. ${g.toReward} to go until ${rewardAt(g.next)}.` : `${name} saved.`); };
/* Sport sessions live in the same log as workouts, with kind "sport" and no exercises. */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function sportDialog(l) {
  const all = WT.activities(P, S.profile), lastSp = [...S.log].reverse().find(x => x.kind === 'sport'), sp = l ? l.sport : all[0].id, yes = l ? l.counts : lastSp ? lastSp.counts : true;
  if (l && sp !== 'other' && !all.some(x => x.id === sp)) all.push({ id: sp, name: l.name });
  dialog(`<form id="sp" data-id="${l ? esc(l.id) : ''}" class="stackv"><h2>${l ? 'Edit session' : 'Log a session'}</h2>${l ? '' : '<p class="sm">For sessions you did outside this app. Workouts you finish here are already saved, so don\'t log them again.</p>'}
  <label class="field">Activity<select class="in" id="sp-sport">${all.map(x => `<option value="${x.id}" ${x.id === sp ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}<option value="other" ${sp === 'other' ? 'selected' : ''}>Something else</option></select></label>
  <label class="field" id="sp-other" ${sp === 'other' ? '' : 'hidden'}>What did you do?<input class="in" id="sp-name" maxlength="40" value="${l && sp === 'other' ? esc(l.name) : ''}"></label>
  <div class="two"><label class="field">Date<input class="in" id="sp-date" type="date" required min="2000-01-01" max="${iso(new Date())}" value="${iso(l ? new Date(l.date) : new Date())}"></label>${num('sp-min', 'Minutes (optional)', l?.minutes ?? '', 'max="999"')}</div>
  <label class="field">Comment<textarea id="sp-note" maxlength="2000" placeholder="Conditions, how it went, what to work on">${esc(l?.note || '')}</textarea></label>
  <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700">Count it on the board?</legend><label class="row" style="min-height:44px"><input type="radio" name="sp-c" id="sp-yes" ${yes ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--sea)">Yes, move one space</label><label class="row" style="min-height:44px"><input type="radio" name="sp-c" id="sp-no" ${yes ? '' : 'checked'} style="width:22px;height:22px;accent-color:var(--sea)">No, just keep a record</label></fieldset>
  <button class="primary">${l ? 'Save changes' : 'Save session'}</button><button type="button" class="text" data-a="close">Cancel</button></form>`);
}
function saveSport(id) {
  const v = k => $('#sp-' + k).value, old = S.log.find(x => x.id === id), before = WT.progress(S.goal, S.log).n, d = v('date'), now = new Date(), sport = v('sport');
  const date = old && iso(new Date(old.date)) === d ? old.date : d === iso(now) ? now.toISOString() : new Date(d + 'T12:00:00').toISOString();
  const e = { id: old?.id || String(Date.now()), kind: 'sport', sport, name: sport === 'other' ? v('name').trim() || 'Other activity' : WT.activities(P, S.profile).find(x => x.id === sport)?.name || old?.name || 'Activity', date, minutes: +v('min') || null, note: v('note').trim(), counts: $('#sp-yes').checked, items: [] };
  S.log = [...S.log.filter(x => x !== old), e].sort((a, b) => new Date(a.date) - new Date(b.date)); S.goal.from = Math.min(S.goal.from, WT.counted(S.log).length);
  const { g, hit } = advance(before); save(); $('dialog').close(); render(true); tell(e.name, before, g, hit);
}
const sportCard = () => { const n = WT.activities(P, S.profile).filter(x => x.own).slice(0, 2).map(x => x.name.toLowerCase()); return `<div class="note row"><span class="g"><b>Sport log</b><br><span class="soft sm">Record ${n.length ? n.join(', ') : 'anything'} or other activity done outside the app</span></span><button class="second" style="background:var(--bg)" data-a="sportlog">Log it</button></div>`; };
function reward(n) {
  const col = ['#ff7a1a', '#ffcf3f', '#fff', '#8be8c2'], newGear = S.reached <= WT.GEAR.length ? WT.GEAR[S.reached - 1] : null;
  dialog(`<div class="confetti" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${col[i % 4]};animation-delay:${(i % 13) * .12}s"></i>`).join('')}</div><div class="stackv"><div class="bob">${avatar()}</div><h1>${n >= S.goal.total ? 'You finished the board!' : `${n} ${unit()} done!`}</h1><p style="font-size:20px">You earned: <b>${esc(rewardAt(n))}</b></p>${newGear ? `<p>Your character also got a new item: ${newGear.toLowerCase()}.</p>` : ''}<button class="primary" data-a="close">Enjoy it</button></div>`, 'party');
  navigator.vibrate?.([80, 60, 80, 60, 200]);
}
// ---------- history
function log() {
  const L = [...S.log].reverse(), used = P.exercises.filter(e => WT.history(S.log, e.id).length), mon = S.log.filter(l => new Date(l.date).getMonth() === new Date().getMonth() && new Date(l.date).getFullYear() === new Date().getFullYear()).length;
  if (!L.length) return `<div class="pad stackv"><h1>History</h1><p>Finished workouts and sport sessions show up here, with your weights over time and your comments.</p><button class="primary" data-a="home">Go to your next workout</button><button class="second" data-a="sportlog">Log a session</button></div>`;
  trend = used.some(e => e.id === trend) ? trend : (used.find(e => e.type === 'weight') || used[0])?.id;
  return `<div class="pad stackv"><h1>History</h1><p>${S.log.length} session${S.log.length > 1 ? 's' : ''} in total, ${mon} this month.</p><button class="second" data-a="sportlog">Log a session</button>${used.length ? `<section class="stackv"><label class="field">Progress on<select class="in" id="trend">${used.map(e => `<option value="${e.id}" ${e.id === trend ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</select></label>${chart(trend)}</section>` : ''}
  <section>${L.map(l => `<details style="border-bottom:1px solid var(--line)"><summary><span style="flex:1">${esc(l.name)}<br><span class="soft sm" style="font-weight:500">${[day(l.date), l.minutes && `${l.minutes} min`, l.kind === 'sport' && (l.counts ? 'counted on the board' : 'not counted')].filter(Boolean).join(', ')}${Object.entries(l.pains || {}).filter(x => x[1] > 0).map(([k, v]) => `, ${an(k)} ${v}/10`).join('')}</span></span></summary><div class="stackv sm" style="padding-bottom:14px">${l.items.filter(i => i.sets.some(s => s.done)).map(i => `<div><b>${esc(by[i.ex]?.name || i.ex)}</b><br>${i.sets.filter(s => s.done).map(s => (s.w ? `${s.w} lb × ` : '') + (by[i.ex]?.type === 'run' ? `${+(s.r / 60).toFixed(1)} min` : s.r)).join(', ')}${i.note ? `<br><span class="soft">“${esc(i.note)}”</span>` : ''}</div>`).join('')}${l.kind === 'sport' ? `<p style="white-space:pre-wrap">${l.note ? esc(l.note) : '<span class="soft">No comment</span>'}</p>` : ''}<div>${l.kind === 'sport' ? `<button class="text" data-a="sportlog" data-id="${esc(l.id)}">Edit</button> ` : ''}<button class="text danger" data-a="del" data-id="${esc(l.id)}">Delete</button></div></div></details>`).join('')}</section></div>`;
}
function chart(id) {
  const ex = by[id], wt = ex.type === 'weight', rn = ex.type === 'run', h = WT.history(S.log, id).reverse().slice(-20), v = h.map(x => Math.max(...x.sets.filter(s => s.done).map(s => wt ? s.w || 0 : rn ? +((s.r || 0) / 60).toFixed(1) : s.r || 0))), u = wt ? 'lb' : rn ? 'min' : ex.type === 'time' ? 'seconds' : 'reps';
  const lo = Math.min(...v), hi = Math.max(...v), X = i => v.length < 2 ? 160 : 14 + i * 292 / (v.length - 1), Y = n => hi === lo ? 60 : 96 - (n - lo) / (hi - lo) * 66;
  return `<div class="note"><p><b>${v.at(-1)} ${u}</b> ${rn ? 'last time' : 'best set last time'}${v.length > 1 && v.at(-1) !== v[0] ? `, ${v.at(-1) > v[0] ? 'up' : 'down'} from ${v[0]}` : ''}</p><svg class="chart" viewBox="0 0 320 124" role="img" aria-label="Best set by session: ${v.join(', ')} ${u}"><path d="M8,106H312" stroke="var(--line)" stroke-width="2"/><polyline points="${v.map((n, i) => `${X(i)},${Y(n)}`).join(' ')}" fill="none" stroke="var(--link)" stroke-width="3" stroke-linejoin="round"/>${v.map((n, i) => `<circle cx="${X(i)}" cy="${Y(n)}" r="5" fill="${i === v.length - 1 ? 'var(--hot)' : 'var(--link)'}"/>`).join('')}<g fill="var(--soft)" font-size="13"><text x="8" y="121">${day(h[0].date, { month: 'short', day: 'numeric' })}</text>${h.length > 1 ? `<text x="312" y="121" text-anchor="end">${day(h.at(-1).date, { month: 'short', day: 'numeric' })}</text>` : ''}</g></svg></div>`;
}
// ---------- profile and first run
const num = (id, l, v, x = '') => `<label class="field">${l}<input class="in" id="${id}" type="number" inputmode="numeric" min="0" value="${esc(v)}" ${x}></label>`;
const picked = p => P.sports.filter(x => p.sports[x.id] > 0);
const split = p => picked(p).map((x, i, L) => (L.length > 1 ? `${p.sports[x.id]}% ` : '') + (i || L.length > 1 ? x.name.toLowerCase() : x.name)).join(', ');
const balance = p => { const L = picked(p); return L.length === 2 ? `<div><label class="field" for="split"><span id="splitout">${split(p)}</span><input type="range" id="split" min="10" max="90" step="10" value="${p.sports[L[1].id]}"></label><div class="row soft sm" style="justify-content:space-between"><span>More ${esc(L[0].name.toLowerCase())}</span><span>More ${esc(L[1].name.toLowerCase())}</span></div></div>` : ''; };
// Safety questions some plans ask before the first session.
const trackOf = w => P.tracks.find(t => t.rotation.includes(w.id) || t.addon === w.id), askHits = t => (t?.askFirst || []).filter(q => S.profile.ask?.[q.id]);
const askFirst = p => WT.tracksFor(P, p).fit.filter(t => t.askFirst?.length).map(t => `<div class="note"><b>${esc(t.name)}: do any of these apply?</b>${t.askFirst.map(q => box(`ask-${q.id}`, q.question, p.ask?.[q.id], `data-ask="${q.id}"`)).join('')}${askHits(t).map(q => `<p class="sm" style="margin-top:6px"><b>${esc(q.advice)}</b></p>`).join('')}</div>`).join('');
const mainPick = p => { const f = WT.tracksFor(P, p); return f.fit.length > 1 ? `<div class="stackv" style="gap:6px"><b>Main plan</b><div class="pills">${f.fit.map(t => pill('main', t.id, t.name, t === f.main)).join('')}</div><p class="soft sm">Your main plan moves you along the board. ${f.others.filter(t => t.addon).map(t => `${esc(t.name)} adds an optional short session, ${esc(low(P.workouts.find(w => w.id === t.addon).name))}.`).join(' ')}${f.others.some(t => !t.addon) ? ` ${f.others.filter(t => !t.addon).map(t => esc(t.name)).join(' and ')} waits until you make it your main plan.` : ''}</p></div>` : ''; };
const runStart = p => { const t = WT.tracksFor(P, p).main; return t?.startAt && (!S.run || !S.ready) ? `<div class="stackv" style="gap:6px"><b>How much do you run now?</b>${t.startAt.map(x => `<label class="row" style="min-height:44px"><input type="radio" name="runlv" data-run="${x.level}" id="run-${x.level}" ${(S.run?.level || 0) === x.level ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--sea);flex:none"><span class="g">${esc(x.question)}</span></label>`).join('')}</div>` : ''; };
const usesWeights = p => WT.tracksFor(P, p).fit.some(t => [...t.rotation, t.addon].some(id => P.workouts.find(w => w.id === id)?.items.some(i => by[i.exercise].type === 'weight')));
const pill = (act, v, l, on, x = '') => `<button type="button" class="pill" data-a="${act}" data-v="${v}" ${x} aria-pressed="${!!on}">${esc(l)}</button>`;
const box = (id, l, on, x = '') => `<label class="row sm" style="min-height:44px"><input type="checkbox" id="${id}" ${on ? 'checked' : ''} ${x} style="width:22px;height:22px;accent-color:var(--sea);flex:none"><span class="g">${esc(l)}</span></label>`;
function painCard(p) {
  const a = p.area, ws = warningsFor(a), hit = ws.filter(w => p.flags.includes(w.id));
  return `<div class="note stackv"><h3>${esc(cap(WT.areaName(PD, a)))}</h3><div><b class="sm">What does it feel like?</b><div class="pills" style="margin-top:6px">${[['sharp', 'Sharp'], ['achy', 'Achy'], ['both', 'Both']].map(([v, l]) => pill('feel', v, l, p.feel === v, `data-area="${a}"`)).join('')}</div></div>
  <div><b class="sm">What sets it off?</b>${PD.triggers.map(t => box(`tr-${a}-${t.id}`, t.label, p.triggers.includes(t.id), `data-trig="${t.id}" data-area="${a}"`)).join('')}</div>
  ${painField(a, p.score, 'setup')}
  <label class="field">How long have you had it?<select class="in" id="since-${a}" data-since="${a}">${[['days', 'Less than 2 weeks'], ['weeks', '2 weeks to 3 months'], ['months', 'More than 3 months']].map(([v, l]) => `<option value="${v}" ${p.since === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label><p class="sm">${esc(PD.review)}</p>
  <div><b class="sm">Do any of these apply?</b>${ws.map(w => box(`fl-${a}-${w.id}`, w.question, p.flags.includes(w.id), `data-flag="${w.id}" data-area="${a}"`)).join('')}</div>
  <div class="stackv sm" id="adv-${a}" role="status">${advice(p, hit)}</div></div>`;
}
const advice = (p, hit = warningsFor(p.area).filter(w => p.flags.includes(w.id))) => hit.length ? hit.map(w => `<p><b>${esc(w.advice)}</b></p>`).join('') + `<p>Until you've had it checked, your plan leaves out exercises that load your ${an(p.area)}.</p>` : '';
const STEPS = [['goals', 'Sports and goals', p => `<p>Your plan is built from what you pick here.</p><div><b>Sports <span class="soft" style="font-weight:500">(can skip)</span></b><p class="soft sm">Don't play a sport? Skip this and pick at least one goal below.</p><div class="pills" style="margin-top:6px">${P.sports.map(x => pill('sport', x.id, x.name, p.sports[x.id] > 0)).join('')}</div></div>${balance(p)}<div><b>Goals</b><p class="soft sm">${P.sports.some(x => p.sports[x.id] > 0) ? 'Optional, since you picked a sport.' : 'Pick at least one if you skip sports.'}</p>${P.goals.filter(g => g.id !== 'bigger' || p.bigger || p.hadBigger).map(g => `<label class="row" style="min-height:52px"><input type="checkbox" id="g-${g.id}" data-goal="${g.id}" ${p[g.id] ? 'checked' : ''} style="width:24px;height:24px;accent-color:var(--sea);flex:none"><span class="g"><b>${esc(g.name)}</b><br><span class="soft sm">${esc(g.hint || '')}</span></span></label>`).join('')}</div>${mainPick(p)}${runStart(p)}${askFirst(p)}`],
['look', 'Your character', p => { const l = p.look || {}, L = WT.lookOf(l), sw = k => `<div><b>${{ skin: 'Skin tone', color: 'Hair color' }[k]}</b><div class="pills" style="margin-top:6px">${WT.LOOK[k].map(([v, n, c]) => `<button type="button" class="swatch" data-a="look" data-k="${k}" data-v="${v}" aria-label="${n}" title="${n}" aria-pressed="${L[k] === v}" style="background:${c}"></button>`).join('')}</div></div>`;
  return `<p>Make the character look like you. This doesn't change your exercises or weights, and you can skip it.</p><div class="looks">${WT.avatar(S.ready ? gear() : 0, false, l)}</div><div><b>Character</b><div class="pills" style="margin-top:6px">${[['m', 'Male'], ['f', 'Female']].map(([v, n]) => pill('look', v, n, l.sex === v, 'data-k="sex"')).join('')}</div></div>${sw('skin')}<div><b>Hair style</b><div class="pills" style="margin-top:6px">${WT.LOOK.hair.map(([v, n]) => pill('look', v, n, L.hair === v, 'data-k="hair"')).join('')}</div></div>${L.hair === 'none' ? '' : sw('color')}`; }],
['about', 'About you', p => `<label class="field">Name (optional)<input class="in" id="name" value="${esc(p.name)}" autocomplete="off" maxlength="40"></label><div class="two">${num('age', 'Age', p.age, 'max="110"')}${num('weight', 'Weight (lb)', p.weight, 'min="60" max="600" ' + (usesWeights(p) ? 'required' : ''))}${num('ft', 'Height (ft)', p.ft, 'max="8"')}${num('inch', 'Inches', p.inch, 'max="11"')}</div>
  <label class="field">Lifting experience<select class="in" id="exp">${[['new', 'New to it'], ['some', 'A decent amount'], ['lots', 'Years of steady training']].map(([v, l]) => `<option value="${v}" ${p.exp === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`],
['lifts', 'Current lifts', p => { const L = p.lifts || {}; return `<p>Optional. Your starting weights come from these. Leave blank any lift you don't do or don't know.</p>
  <label class="field">The weights below are what I use for<select class="in" id="basis"><option value="reps">About 8 to 10 good reps</option><option value="max" ${L.basis === 'max' ? 'selected' : ''}>One rep, my max</option></select></label>
  ${liftField('bench', 'Barbell bench press', L.bench)}${liftField('deadlift', 'Deadlift', L.deadlift)}${num('l-row', 'Row, total weight (lb)', L.row?.v ?? '', 'max="999" step="any"')}${num('l-curl', 'Dumbbell curl, weight in each hand (lb)', L.curl?.v ?? '', 'max="300" step="any"')}${num('l-pullups', 'Most pull-ups in one set', L.pullups || '', 'max="100"')}`; }],
['pain', 'Pain and injuries', p => `<p>Does anything hurt when you train? Pick every area that does, or skip this if nothing does.</p><div class="pills">${PD.areas.map(a => pill('area', a.id, a.name, p.pains.some(x => x.area === a.id))).join('')}</div>${p.pains.map(painCard).join('')}<p class="sm">${esc(PD.disclaimer)}</p><p class="sm"><b>${esc(PD.emergency)}</b></p>`],
['schedule', 'Schedule and equipment', p => `<div><b>Workouts a week</b><div class="pills" style="margin-top:6px">${[1, 2, 3, 4, 5].map(n => pill('days', n, String(n), p.days === n)).join('')}</div></div><div><b>Time for each workout</b><div class="pills" style="margin-top:6px">${[30, 45, 60].map(n => pill('minutes', n, `${n} min`, p.minutes === n)).join('')}</div></div>${strength() ? `<div><b>Where can you train?</b><div class="pills" style="margin-top:6px">${pill('gym', 1, 'A full gym', p.gym)}${pill('dumbbells', 1, 'Home, with dumbbells', p.dumbbells)}</div></div>` : ''}`],
['board', 'Game board and rewards', (p, g) => `<div class="two">${num('total', 'Workouts to finish', g.total, 'min="5" max="200" required')}${num('every', 'Reward every', g.every, 'min="3" max="7" required')}</div><div id="rewards" class="stackv">${rewardFields(g)}</div>`]];
const liftField = (id, l, x = {}) => `<div><label class="field">${l} (lb)<input class="in" id="l-${id}" data-lift="${id}" type="number" inputmode="decimal" min="0" max="999" step="any" value="${esc(x.v ?? '')}"></label><label class="field sm" style="margin-top:8px">That number is<select class="in" id="m-${id}" data-lift="${id}"><option value="total">The total, with the bar</option><option value="side" ${x.side ? 'selected' : ''}>The plates on each side</option></select></label><p class="soft sm" id="t-${id}" role="status">${liftTotal(x)}</p></div>`;
const liftTotal = x => (x?.v && x.side ? `${x.v} on each side plus a ${P.lifts.barWeight} lb bar is ${x.v * 2 + P.lifts.barWeight} lb in total.` : '');
const readLift = id => ({ v: +$('#l-' + id).value || 0, side: $('#m-' + id)?.value === 'side' });
// Lifts only matter for the strength plan, so other plans skip that step.
const steps = () => STEPS.filter(x => x[0] !== 'lifts' || strength());
const form = (id, btn) => `<form id="f" data-step="${id}" class="stackv" style="gap:20px"><h2>${STEPS.find(x => x[0] === id)[1]}</h2>${STEPS.find(x => x[0] === id)[2](S.profile, S.goal)}<button class="primary">${btn}</button></form>`;
const rewardFields = g => WT.rewardSpots(g).map((i, k) => `<label class="field">Reward at ${i}<input class="in" id="rw-${i}" data-rw="${i}" maxlength="60" value="${esc(g.rewards[i] ?? DEF[k % DEF.length])}"></label>`).join('');
function readForm(i) {
  const v = id => $('#' + id).value, c = id => $('#' + id).checked, n = id => v(id) === '' ? '' : +v(id), p = S.profile;
  if (i === 'about') Object.assign(p, { name: v('name').trim(), age: n('age'), weight: n('weight'), ft: n('ft'), inch: n('inch'), exp: v('exp') });
  if (i === 'lifts') { const L = { basis: v('basis') }; for (const k of ['bench', 'row', 'curl', 'deadlift']) if (+v('l-' + k) > 0) L[k] = readLift(k); if (+v('l-pullups') > 0) L.pullups = Math.round(+v('l-pullups')); p.lifts = L; }
  if (i === 'board') S.goal = { ...S.goal, total: Math.round(n('total')), every: Math.round(n('every')), rewards: Object.fromEntries([...document.querySelectorAll('[data-rw]')].map(x => [x.dataset.rw, x.value.trim()]).filter(x => x[1])) };
}
const liftSum = L => (L && ['bench', 'row', 'curl', 'deadlift'].filter(k => L[k]).map(k => `${cap(k)} ${L[k].side ? L[k].v * 2 + P.lifts.barWeight : L[k].v} lb`).concat(L.pullups ? `${L.pullups} pull-ups` : []).join(', ')) || 'Not entered';
const goalNames = p => P.goals.filter(x => p[x.id]).map(x => x.name);
const lookSum = l => { const n = k => WT.LOOK[k].find(x => x[0] === l[k])?.[1]; return [{ m: 'Male', f: 'Female' }[l.sex], `${n('skin')} skin`, l.hair === 'none' ? 'Bald' : `${n('hair')}, ${n('color')?.toLowerCase()} hair`].filter(Boolean).join(', '); };
const sums = () => { const p = S.profile, g = S.goal; return { goals: [split(p), ...goalNames(p)].filter(Boolean).join(', ') || 'Nothing picked', look: p.look ? lookSum(WT.lookOf(p.look)) : 'Choose how it looks', about: [p.weight && `${p.weight} lb`, p.ft && `${p.ft} ft ${p.inch || 0} in`, p.age && `${p.age} years old`].filter(Boolean).join(', ') || 'Not entered', lifts: liftSum(p.lifts), pain: p.pains.length ? p.pains.map(x => cap(WT.areaName(PD, x.area))).join(', ') : 'Nothing listed', schedule: `${p.days} a week, ${p.minutes} min`, board: `${g.total} workouts, a reward every ${g.every}` }; };
const me = () => edit != null ? `<div class="pad stackv"><div><button class="text" data-a="me">← Profile</button></div>${form(edit, 'Save changes')}</div>` : `<div class="pad stackv" style="gap:22px"><h1>${S.profile.name ? esc(S.profile.name) : 'Profile'}</h1><div>${steps().map(x => `<button class="item" data-a="edit" data-i="${x[0]}"><span class="g"><b>${x[1]}</b><br><span class="soft sm">${esc(sums()[x[0]])}</span></span><span aria-hidden="true">›</span></button>`).join('')}</div>
  <section class="stackv"><h2>Your data</h2><p>Everything is stored on this device only. Make a backup now and then, and before you change phones.</p><button class="second" data-a="backup">Back up</button><button class="second" data-a="restore">Restore a backup</button><button class="text danger" data-a="reset">Erase everything</button></section></div>`;
const welcome = () => `${step ? `<header class="top"><div class="row"><button data-a="stepback" aria-label="Previous step">←</button><b class="g">Step ${step + 1} of ${steps().length}</b></div><div class="dots">${steps().map((_, i) => `<span style="flex:1;padding:6px 0" class="${i < step ? 'd' : i === step ? 'c' : ''}"><i></i></span>`).join('')}</div></header>` : `<section class="hero" style="padding-top:26px">${WT.avatar(3, false, S.profile.look)}<div class="info"><h1>Train for what you love</h1><p style="margin-top:8px">Answer a few short questions, and the app fits the plan to you.</p></div></section>`}<div class="pad stackv" style="gap:20px">${form(steps()[step][0], step === steps().length - 1 ? 'Set up my board' : 'Next')}<p class="soft sm">Your answers stay on this device.</p>${step ? '' : '<button class="text" data-a="restore">Restore a backup instead</button>'}</div>`;

function render(keep) {
  const y = scrollY;
  if (inSession() && !ses()) view = 'home';
  app.innerHTML = !S.ready ? welcome() : ({ home, plan, log, me, go: workout, knee: workout }[view] || home)();
  let n = $('nav'); if (S.ready && !inSession()) { if (!n) { n = document.createElement('nav'); document.body.append(n); } n.innerHTML = `<div>${TABS.map(([k, l]) => `<button data-a="${k}" ${view === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg>${l}</button>`).join('')}</div>`; } else n?.remove();
  scrollTo(0, keep ? y : 0); keepAwake(inSession()); runGuide();
}
const A = {
  home: () => go('home'), plan: () => go('plan'), log: () => go('log'), me: () => { edit = null; if (view === 'me') render(); else go('me'); }, edit: d => { edit = d.i; render(); }, stepback: () => { step--; render(); },
  area: d => { const L = S.profile.pains, i = L.findIndex(x => x.area === d.v); if (i >= 0) L.splice(i, 1); else L.push({ area: d.v, feel: 'achy', triggers: [], score: 3, since: 'weeks', flags: [] }); save(); render(true); },
  // Sports share 100%. Adding or removing one splits it evenly again.
  sport: d => { const p = S.profile, on = picked(p).map(x => x.id), L = on.includes(d.v) ? on.filter(x => x !== d.v) : [...on, d.v], e = Math.floor(100 / L.length / 10) * 10; p.sports = Object.fromEntries(L.map((k, i) => [k, i ? e : 100 - e * (L.length - 1)])); save(); render(true); },
  runlv: d => { S.run = { level: Math.max(0, Math.min(rc().of - 1, rc().level - 1 + +d.d)), since: new Date().toISOString() }; save(); render(true); toast(`Level ${S.run.level + 1}: ${rc().cur.name}`); },
  guide: () => { ses().items[cur].guide = { t0: Date.now(), i: -1 }; save(); render(true); $('#guide')?.scrollIntoView({ block: 'center' }); },
  gpause: () => { const g = ses().items[cur].guide; if (g.held != null) { g.t0 = Date.now() - g.held * 1000; delete g.held; } else g.held = spent(g); save(); render(true); },
  gskip: () => { const it = ses().items[cur], g = it.guide, at = WT.guideAt(it.plan.segments, spent(g)); g.cut = (g.cut || 0) + Math.round(at.left); if (g.held != null) g.held += at.left; else g.t0 -= at.left * 1000; save(); render(true); },
  gstop: () => { const it = ses().items[cur], done = Math.round((spent(it.guide) - (it.guide.cut || 0)) / 30) * 30; delete it.guide; if (done > 0) it.sets[0].r = done; save(); render(true); toast(done > 0 ? 'Stopped. Check it off to save what you did.' : 'Stopped.'); },
  look: d => { const l = S.profile.look = { ...S.profile.look }; if (d.k === 'sex' && l.sex === d.v) delete l.sex; else l[d.k] = d.v; save(); render(true); },
  main: d => pick('mainTrack', d.v),
  feel: d => { painOf(d.area).feel = d.v; save(); render(true); }, days: d => pick('days', +d.v), minutes: d => pick('minutes', +d.v), gym: () => place('gym'), dumbbells: () => place('dumbbells'),
  cleared: d => { painOf(d.area).flags = []; save(); render(true); toast('Good. Those exercises are back, starting light.'); }, resume: () => go('go'), leave: () => { stopTimer(); go('home'); }, close: () => $('dialog')?.close(),
  morning: d => { const m = pendingMorning(); const dd = new Date(m.log.date).toDateString(); S.log.forEach(l => { if (l.pains?.[m.area] != null && new Date(l.date).toDateString() === dd) l.morning = { ...l.morning, [m.area]: d.v }; }); save(); render(); if (d.v !== 'normal') toast(d.v === 'sore' ? 'Noted. Those exercises hold steady next time.' : 'Noted. Those exercises get swapped next time.'); },
  char: () => { const n = WT.GEAR[gear()]; dialog(`<div class="stackv">${avatar()}<h2>Your character</h2><p>They pick up a new item at each reward.${n ? ` Next item: ${n.toLowerCase()}.` : ' You have every item.'}</p><button class="primary" data-a="close">Close</button></div>`); },
  preview: d => { const w = P.workouts.find(x => x.id === d.id), its = sessionPlan(w), ch = its.changes; dialog(`<div class="stackv"><div><h2>${esc(w.name)}</h2><p class="soft">${its.length} exercises, about ${its.minutes} minutes</p>${w.beforeStart ? `<p class="sm" style="margin-top:8px">${esc(w.beforeStart)}</p>` : ''}${isAddon(w) && S.active ? `<p class="sm" style="margin-top:8px">${w.id === 'knee-care' ? 'Best done right after your warm-up, while your legs are fresh.' : esc(w.withWorkout || '')}</p>` : ''}${askHits(trackOf(w)).map(x => `<p class="sm" style="margin-top:8px"><b>${esc(x.advice)}</b></p>`).join('')}</div>${ch.length ? `<div class="note sm"><b>Changed for pain</b><ul>${ch.map(c => `<li>${esc(by[c.from].name)}: ${c.to ? `now ${esc(by[c.to].name)}` : 'left out'} (${an(c.area)})</li>`).join('')}</ul></div>` : ''}<div>${its.map(i => `<div class="item"><span class="g"><b>${esc(by[i.exercise].name)}</b></span><span class="soft sm">${amount(i)}</span></div>`).join('')}</div>${S[isAddon(w) ? 'addon' : 'active'] ? `<p>You already have ${isAddon(w) ? 'an add-on session' : 'a workout'} in progress. Finish or discard it first.</p><button class="primary" data-a="resume2" data-v="${isAddon(w) ? 'knee' : 'go'}">Go to it</button>` : WT.pausing(S.profile, PD).length ? `<p><b>${WT.pausing(S.profile, PD).map(x => esc(x.advice)).join(' ')}</b></p>` : its.length ? `<button class="primary" data-a="start" data-id="${w.id}">Start</button>` : '<p>Nothing in this workout suits you right now. Rest, and get the pain checked.</p>'}<button class="text" data-a="close">Close</button></div>`); },
  whole: () => { whole = !whole; render(true); if (whole) $('#me').scrollIntoView({ block: 'center' }); },
  addlifts: () => { wantEdit = 'lifts'; go('me'); }, nolifts: () => { S.profile.lifts = {}; save(); render(true); },
  sportlog: d => sportDialog(S.log.find(l => l.id === d.id)),
  kneego: () => go('knee'),
  resume2: d => { $('dialog').close(); go(d.v); }, start: d => { $('dialog')?.close(); start(d.id); },
  info: d => { const ex = by[d.id]; dialog(`<div class="stackv"><h2>${esc(ex.name)}</h2>${WT.diagram(ex)}${about(ex)}<button class="primary" data-a="close">Close</button></div>`); },
  jump: d => { cur = +d.i; stopTimer(); render(); }, move: d => { cur += +d.d; stopTimer(); render(); }, check: d => check(+d.i), finish: finishDialog, save: complete,
  bump: d => { const it = ses().items[cur], s = it.sets[d.i]; setVal(d.k, +d.i, Math.max(0, +((s[d.k] || 0) + +d.d).toFixed(2))); save(); render(true); },
  addset: () => { const s = ses().items[cur].sets; s.push({ ...s.at(-1), done: false }); save(); render(true); }, dropset: () => { ses().items[cur].sets.pop(); save(); render(true); },
  felt: d => { const it = ses().items[cur]; it.felt = it.felt === d.v ? null : d.v; save(); render(true); },
  hold: () => { const it = ses().items[cur], i = it.sets.findIndex(s => !s.done); if (i < 0) return toast('All sets are done.'); runTimer(it.sets[i].r, `Set ${i + 1}`, () => check(i, true)); },
  more: () => { timer.end += 15000; }, skip: stopTimer, swap: d => swap(d.id),
  alts: () => { const ex = by[ses().items[cur].ex], knee = (ex.focus || []).includes('knee'), o = [[ex.easier, 'Easier'], [!knee || kc().ok ? ex.harder : null, 'Harder'], [ex.homeSwap, 'With dumbbells or no equipment'], ...Object.keys(ses().items[cur].plan.from || {}).map(k => [k, 'Switch back'])], seen = new Set([ex.id, ...ses().items.map(i => i.ex)]), opts = o.filter(([i]) => i && by[i] && !seen.has(i) && seen.add(i)); dialog(`<div class="stackv"><h2>Swap ${esc(ex.name)}</h2>${opts.length ? `<div>${opts.map(([i, l]) => `<button class="item" data-a="swap" data-id="${i}"><span class="g"><b>${esc(by[i].name)}</b><br><span class="soft sm">${l}</span></span></button>`).join('')}</div><p class="soft sm">Swapping clears the sets you checked off for this exercise.</p>` : '<p>There is no swap for this one. You can skip it with Next.</p>'}${knee && ex.harder && !kc().ok ? '<p class="sm">A harder version unlocks when your knee plan says you\'re ready.</p>' : ''}<button class="text" data-a="close">Keep this exercise</button></div>`); },
  hurt: d => { const ex = by[ses().items[cur].ex], mine = WT.painAreas(S.profile), loads = PD.loads[ex.id] || [], a = d.v || loads.find(x => mine.includes(x)) || loads[0] || PD.areas[0].id, to = easeTo(ex, a);
    dialog(`<div class="stackv" data-hurt="${a}"><h2>What hurts?</h2><div class="pills">${PD.areas.map(x => pill('hurt', x.id, x.name, x.id === a)).join('')}</div>${painField(a, ses().pains[a] ?? 3, '', ses().sharp.includes(a))}${box('sharp', 'It is sharp or getting worse', ses().sharp.includes(a))}${painNotes()}<details class="sm"><summary>When to get it checked</summary><ul>${warningsFor(a).map(w => `<li>${esc(w.question)}</li>`).join('')}</ul></details>${to ? `<button class="primary" data-a="hurtswap" data-id="${to}">Switch to ${esc(by[to].name)}</button>` : ''}<button class="${to ? 'second' : 'primary'}" data-a="hurtskip">Skip this exercise</button><button class="text" id="hurtok" data-a="hurtok" ${ses().sharp.includes(a) ? 'hidden' : ''}>Save score and carry on</button></div>`); },
  hurtswap: d => { painSave(); swap(d.id); }, hurtskip: () => { painSave(); $('dialog').close(); stopTimer(); if (cur < ses().items.length - 1) { cur++; render(); } else finishDialog(); }, hurtok: () => { painSave(); $('dialog').close(); render(true); },
  discard: () => { S[slot()] = null; stopTimer(); save(); $('dialog')?.close(); go('home'); },
  stage: d => { S.knee = { stage: Math.max(1, Math.min(P.kneeStages.length, S.knee.stage + +d.d)), since: new Date().toISOString() }; save(); render(true); toast(`Now on stage ${S.knee.stage}.`); },
  del: d => dialog(`<div class="stackv"><h2>Delete this session?</h2><p>Your character moves back if it counted on the board. This can't be undone.</p><button class="primary" data-a="del2" data-id="${esc(d.id)}">Delete</button><button class="text" data-a="close">Keep it</button></div>`),
  del2: d => { S.log = S.log.filter(l => l.id !== d.id); S.goal.from = Math.min(S.goal.from, WT.counted(S.log).length); save(); $('dialog').close(); render(true); },
  newgoal: () => dialog(`<form id="ng" class="stackv"><h2>Your next goal</h2>${num('ngt', 'Workouts to finish', S.goal.total, 'min="5" max="200" required')}<p class="soft sm">You keep your character and history. Change the rewards any time in Profile.</p><button class="primary">Start the new board</button></form>`),
  backup: () => { const t = JSON.stringify(S), d = dialog(`<div class="stackv"><h2>Back up</h2><p>The file holds your profile, pain answers and workouts, so send it only to yourself.${S.lastBackup ? ` Last backup: ${day(S.lastBackup)}.` : ''}</p>${canShare() ? '<button class="primary" data-a="share">Save to Drive or email</button>' : ''}<button class="${canShare() ? 'second' : 'primary'}" data-a="dl">Download the file</button><button class="text" data-a="copy">Copy as text</button><textarea class="in" id="bk" readonly rows="3" aria-label="Backup text"></textarea><button class="text" data-a="close">Close</button></div>`); $('#bk', d).value = t; },
  share: async () => { try { await navigator.share({ files: [bkFile($('#bk').value)], title: 'Workout backup' }); backedUp(); } catch (e) { if (e.name !== 'AbortError') toast('Sharing did not work. Download the file instead.'); } },
  copy: async () => { try { await navigator.clipboard.writeText($('#bk').value); toast('Copied.'); } catch { $('#bk').select(); toast('Select the text and copy it.'); } },
  dl: () => { const u = URL.createObjectURL(new Blob([$('#bk').value], { type: 'application/json' })), a = Object.assign(document.createElement('a'), { href: u, download: bkName() }); a.click(); backedUp(); setTimeout(() => URL.revokeObjectURL(u), 5000); },
  restore: () => dialog(`<div class="stackv"><h2>Restore a backup</h2><p>This replaces what is on this device.</p><label class="field">Choose the file<input class="in" type="file" id="rf" accept=".json,application/json,text/plain"></label><label class="field">Or paste the text<textarea id="rt" rows="4"></textarea></label><button class="primary" data-a="restore2">Restore</button><button class="text" data-a="close">Cancel</button></div>`),
  restore2: async () => { try { const f = $('#rf').files[0], d = JSON.parse(f ? await f.text() : $('#rt').value); if (!valid(d)) throw 0; const b = blank(); S = { ...b, ...d, profile: { ...b.profile, ...d.profile }, goal: { ...b.goal, ...d.goal } }; tidy(S); save(); $('dialog').close(); go('home'); toast('Backup restored.'); } catch { toast("That isn't a backup from this app."); } },
  reset: () => dialog(`<div class="stackv"><h2>Erase everything?</h2><p>This deletes your profile, workouts and progress from this device. It can't be undone.</p><button class="primary" data-a="reset2">Erase</button><button class="text" data-a="close">Cancel</button></div>`),
  reset2: () => { S = blank(); step = 0; save(); $('dialog').close(); go('home'); },
};
// Chrome only shares certain file types. Plain text is one of them and JSON is not, so the backup is a .txt file.
const bkName = () => { const d = new Date(); return `workout-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.txt`; };
const bkFile = t => new File([t], bkName(), { type: 'text/plain' });
const canShare = () => { try { return !!navigator.canShare?.({ files: [bkFile('x')] }); } catch { return false; } };
const backedUp = () => { S.lastBackup = new Date().toISOString(); save(); $('dialog')?.close(); render(true); toast('Backup made.'); };
const painOf = a => S.profile.pains.find(x => x.area === a);
const pick = (k, v) => { S.profile[k] = v; save(); render(true); };
const place = k => { const p = S.profile; p[k] = !p[k]; if (!p.gym && !p.dumbbells) p[k === 'gym' ? 'dumbbells' : 'gym'] = true; save(); render(true); };
function painSave() {
  const a = $('[data-hurt]').dataset.hurt, v = +$(`#pain-${a}`).value, act = ses(); act.pains[a] = Math.max(act.pains[a] ?? 0, v);
  if ($('#sharp').checked && !act.sharp.includes(a)) act.sharp.push(a);
  if (!painOf(a)) { S.profile.pains.push({ area: a, feel: $('#sharp').checked ? 'sharp' : 'achy', triggers: [], score: v, since: 'days', flags: [] }); setTimeout(() => toast('Saved. Check the warning signs under Profile, Pain and injuries.'), 0); }
  save();
}
function setVal(k, i, v) { const sets = ses().items[cur].sets, old = sets[i][k]; sets[i][k] = v; for (let j = i + 1; j < sets.length; j++) if (!sets[j].done && sets[j][k] === old) sets[j][k] = v; }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) { e.preventDefault(); A[b.dataset.a](b.dataset); } });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.lift) $('#t-' + t.dataset.lift).textContent = liftTotal(readLift(t.dataset.lift));
  if (t.dataset.pain) { t.closest('label').nextElementSibling.innerHTML = painBox(+t.value, t.dataset.mode, $('#sharp') ? $('#sharp').checked : t.dataset.mode === 'next' && ses().sharp.includes(t.dataset.pain)); if (t.closest('#f')) { painOf(t.dataset.pain).score = +t.value; save(); } }
  if (t.id === 'split') { const L = picked(S.profile); S.profile.sports[L[1].id] = +t.value; S.profile.sports[L[0].id] = 100 - t.value; save(); $('#splitout').textContent = split(S.profile); }
  if (t.dataset.note !== undefined) { ses().items[cur].note = t.value; save(); }
});
document.addEventListener('focusin', e => { if (e.target.matches('.step input')) e.target.select(); });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'sharp') { $('#hurtok').hidden = t.checked; const x = $('dialog [data-pain]'); x.closest('label').nextElementSibling.innerHTML = painBox(+x.value, '', t.checked); }
  const tog = (L, id) => t.checked ? [...L, id] : L.filter(x => x !== id);
  if (t.dataset.ask) { S.profile.ask = { ...S.profile.ask, [t.dataset.ask]: t.checked }; save(); render(true); }
  if (t.dataset.run) { S.run = { level: +t.dataset.run, since: new Date().toISOString() }; save(); }
  if (t.dataset.goal) { S.profile[t.dataset.goal] = t.checked; save(); render(true); }
  if (t.dataset.trig) { const p = painOf(t.dataset.area); p.triggers = tog(p.triggers, t.dataset.trig); save(); }
  if (t.dataset.flag) { const p = painOf(t.dataset.area); p.flags = tog(p.flags, t.dataset.flag); save(); $('#adv-' + p.area).innerHTML = advice(p); }
  if (t.dataset.since) { painOf(t.dataset.since).since = t.value; save(); }
  if (t.id === 'sp-sport') $('#sp-other').hidden = t.value !== 'other';
  if (t.id === 'trend') { trend = t.value; render(true); }
  if (t.closest?.('.step')) { const n = parseFloat(t.value), long = ses().items[cur].plan.seconds >= 120; if (n >= 0) setVal(t.dataset.k, +t.dataset.i, Math.min(9999, long && t.dataset.k === 'r' ? n * 60 : n)); save(); const sets = ses().items[cur].sets; document.querySelectorAll('.step input').forEach(x => { const v = sets[x.dataset.i][x.dataset.k]; x.value = long && x.dataset.k === 'r' ? v / 60 : v; }); }
  if ((t.id === 'total' || t.id === 'every') && $('#total').checkValidity() && $('#every').checkValidity()) { const r = { ...S.goal.rewards }; document.querySelectorAll('[data-rw]').forEach(x => r[x.dataset.rw] = x.value); $('#rewards').innerHTML = rewardFields({ total: +$('#total').value, every: +$('#every').value, rewards: r }); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'f') {
    const id = e.target.dataset.step;
    if (id === 'goals' && !WT.tracksFor(P, S.profile).fit.length && !S.profile.knee) return toast('Pick at least one goal, or a sport.');
    readForm(id);
    if (!S.ready) { if (step < steps().length - 1) step++; else { S.ready = true; S.knee.since = new Date().toISOString(); navigator.storage?.persist?.().catch(() => { }); } save(); if (S.ready) go('home'); else render(); }
    else { edit = null; save(); render(); toast('Saved.'); }
  }
  if (e.target.id === 'sp') saveSport(e.target.dataset.id);
  if (e.target.id === 'ng') { S.goal = { ...S.goal, total: +$('#ngt').value, from: WT.counted(S.log).length, claimed: [] }; save(); $('dialog').close(); render(); }
});
addEventListener('hashchange', () => { $('dialog:not(.party)')?.close(); view = location.hash.slice(1) || 'home'; edit = wantEdit; wantEdit = null; stopTimer(); openSession(); render(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(!!S && inSession() && !!ses()); });
(async () => {
  try { P = await (await fetch('data/program.json')).json(); PD = await (await fetch('data/pain.json')).json(); } catch { app.innerHTML = '<div class="pad"><h1>Could not load the exercises</h1><p>Check your connection and reopen the app.</p></div>'; return; }
  by = Object.fromEntries(P.exercises.map(e => [e.id, e])); S = tidy(load());
  view = location.hash.slice(1) || 'home'; openSession(); render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
}
