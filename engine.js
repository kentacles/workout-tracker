/* Coaching rules. Pure functions: no page access, so they can be tested on their own. */
var WT = globalThis.WT = globalThis.WT || {};
{
const EXP = { new: 0.7, some: 1, lots: 1.2 };
const LEGS = /quad|glute|ham|cal[fv]|tib|adduct|abduct|leg|knee/i;
const isKnee = ex => (ex.focus || []).includes('knee') || (ex.muscles || []).some(m => LEGS.test(m));
const step = ex => ex.increment || 5;
const grid = ex => (step(ex) < 5 ? step(ex) : 5);
const round = (w, ex) => Math.max(0, Math.round(w / grid(ex)) * grid(ex));
// Every logged use of an exercise, newest first. Workouts are stored oldest first.
const history = (log, id) => { const r = []; for (let i = log.length - 1; i >= 0; i--) for (const it of log[i].items) if (it.ex === id && it.sets.some(s => s.done)) r.push({ ...it, date: log[i].date, pain: log[i].pain }); return r; };
const ruleFor = (pd, score) => (pd.rules || []).find(r => score <= r.maxPain) || (pd.rules || []).at(-1) || { effect: 'go', action: '' };
const ORDER = ['go', 'hold', 'ease', 'swap', 'block'];
/* Areas to ask about after a workout: anything the person listed, plus knees if they follow the knee plan. */
const painAreas = p => [...new Set([...(p.pains || []).map(x => x.area), ...(p.knee ? ['knee'] : [])])];
/* What one body area allows right now. The latest score wins; the setup answers count until there is one. */
function areaState(area, p, log, pd) {
  if (!painAreas(p).includes(area)) return null;
  const own = (p.pains || []).find(x => x.area === area), l = [...log].reverse().find(x => x.pains?.[area] != null);
  if (own?.flags?.length) return { area, effect: 'block', score: own.score };
  const score = l ? l.pains[area] : own ? own.score : 0;
  let effect = ruleFor(pd, score).effect;
  const least = e => { if (ORDER.indexOf(effect) < ORDER.indexOf(e)) effect = e; };
  if (l?.morning?.[area] === 'worse' || l?.sharp?.includes(area)) return { area, effect: 'swap', sharp: true, score };
  if (l ? l.morning?.[area] === 'sore' : own?.feel === 'sharp' || own?.feel === 'both') least('hold');
  return { area, effect, score, setup: !l };
}
/* The strictest area among those an exercise loads. Exercises that are gentle on an area are only swapped out for sharp pain. */
function painFor(ex, p, log, pd) {
  let w = null;
  for (const a of pd.loads?.[ex.id] || []) { let s = areaState(a, p, log, pd); if (s?.effect === 'swap' && !s.sharp && pd.gentle?.[a]?.includes(ex.id)) s = { ...s, effect: 'ease' }; if (s && (!w || ORDER.indexOf(s.effect) > ORDER.indexOf(w.effect))) w = s; }
  return w;
}
/* The replacement for a sore area. Staged knee exercises step down their own ladder instead of using the general swaps. */
function swapTo(ex, area, program, pd, home) {
  if (area === 'knee' && (program.kneeStages || []).some(s => s.exercises.includes(ex.id))) return ex.easier || null;
  return (home ? pd.homeSwaps : pd.swaps)?.[area]?.[ex.id] || null;
}
/* Warning signs that pause every workout, not only the sore area. */
const pausing = (p, pd) => (pd.warnings || []).filter(w => (w.level === 'emergency' || w.id === 'arm-exertion') && (p.pains || []).some(x => x.flags?.includes(w.id)));
const areaName = (pd, a) => (pd.areas.find(x => x.id === a)?.name || a).toLowerCase();

/* Which tracks fit this person's sports and goals. The first is the main plan unless they picked another; the rest offer their add-on. */
const wants = (p, id) => (p.sports?.[id] || 0) > 0 || p[id] === true;
function tracksFor(program, p) {
  const all = program.tracks || [], fit = all.filter(t => t.for.some(id => wants(p, id)));
  if (!fit.length) return { main: all[0], others: [], fit };
  // Without a sport that the gym plan is made for, "build muscle" fits better.
  const lead = fit[0].id === 'strength' && !(program.sports || []).some(s => p.sports?.[s.id] > 0 && fit[0].for.includes(s.id)) && fit.find(t => t.id === 'muscle');
  const main = fit.find(t => t.id === p.mainTrack) || lead || fit[0];
  return { main, others: fit.filter(t => t !== main), fit };
}
/* Yoga used to be a goal. Anyone who picked it gets it as a sport with a fifth of the focus, so their biggest sport keeps its board. */
function yogaToSport(p) {
  if (p.yoga !== true) { delete p.yoga; return p; }
  delete p.yoga; if (p.sports.yoga > 0) return p;
  const L = Object.entries(p.sports).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); if (!L.length) { p.sports = { yoga: 100 }; return p; }
  const rest = L.slice(1).map(([k, v]) => [k, Math.max(10, Math.floor(v * .08) * 10)]), used = rest.reduce((t, x) => t + x[1], 20);
  p.sports = Object.fromEntries([[L[0][0], 100 - used], ...rest, ['yoga', 20]]); return p;
}
/* What the sport log offers: every sport, then every goal with a plan of its own, so new ones appear by themselves. The person's own come first. */
const ACTIVITY = { muscle: 'Strength training', flexibility: 'Stretching', lean: 'Cardio or conditioning' };
function activities(program, p) {
  const own = id => wants(p, id) || (id === 'muscle' && (p.bigger || p.arms) === true), share = id => p.sports?.[id] || 0;
  const goals = (program.goals || []).filter(g => (program.tracks || []).some(t => t.id === g.id));
  return [...(program.sports || []), ...goals].map(x => ({ id: x.id, name: ACTIVITY[x.id] || x.name, own: own(x.id) })).sort((a, b) => b.own - a.own || share(b.id) - share(a.id));
}
/* Which board to draw: the main plan someone picked, otherwise their biggest sport, otherwise their goal. */
function boardTheme(program, p) {
  const { main, fit } = tracksFor(program, p), own = fit.some(t => t.id === p.mainTrack) ? main : null;
  const sport = (program.sports || []).filter(s => p.sports?.[s.id] > 0 && (!own || own.for.includes(s.id))).sort((a, b) => p.sports[b.id] - p.sports[a.id])[0];
  return sport ? sport.id : !fit.length ? 'surf' : main.id === 'strength' ? 'muscle' : main.id;
}
/* Add-ons on offer: knee training, then the short session of each track that isn't the main plan. */
function addons(program, p) {
  const get = id => program.workouts.find(w => w.id === id);
  return [painAreas(p).includes('knee') ? get('knee-care') : null, ...tracksFor(program, p).others.map(t => get(t.addon))].filter(Boolean);
}
/* A lift the person entered, as total weight for about 8 to 10 reps. Entered per side means plates on each side of a bar. */
function liftWeight(p, id, L) {
  const x = p.lifts?.[id]; if (!x?.v) return 0;
  return (x.side ? x.v * 2 + L.barWeight : x.v) * (p.lifts.basis === 'max' ? L.oneRepMaxFactor : 1);
}
const LIFT = { bench: 'bench press', row: 'row', curl: 'curl', deadlift: 'deadlift' };
/* Runs and cardio are a list of parts: { kind, seconds }, or { repeat, of: [parts] }. */
const flat = segs => segs.flatMap(x => x.of ? Array.from({ length: x.repeat }, () => flat(x.of)).flat() : [x]);
const total = segs => flat(segs).reduce((t, x) => t + x.seconds, 0);
/* Where a guided run is after some seconds: the current part, time left in it, and what follows. */
function guideAt(segs, elapsed) {
  const L = flat(segs); let t = Math.max(0, elapsed), i = 0;
  while (i < L.length && t >= L[i].seconds) t -= L[i++].seconds;
  return i >= L.length ? { done: true, i, of: L.length } : { i, of: L.length, kind: L[i].kind, left: L[i].seconds - t, next: L[i + 1] || null, leftAll: total(segs) - elapsed };
}
/* Running levels: what still stands between this person and the next one. Moving up is always their choice. */
function runCheck(program, run, p, log, pd) {
  const t = (program.tracks || []).find(x => x.levels), cur = t?.levels[run?.level || 0]; if (!cur) return null;
  const since = new Date(run?.since || 0), n = log.filter(l => cur.runs[l.workoutId] && new Date(l.date) >= since && l.items.some(i => i.ex === 'run' && i.felt !== 'hard' && i.sets.some(s => s.done))).length;
  const ex = program.exercises.find(x => x.id === 'run'), pain = painFor(ex, p, log, pd), next = t.levels[(run?.level || 0) + 1] || null;
  const tests = [[`${cur.minRuns} runs at this level that didn't feel hard (${Math.min(n, cur.minRuns)} so far)`, n >= cur.minRuns], ['No pain that running could make worse', !pain || pain.effect === 'go']];
  return { track: t, level: (run?.level || 0) + 1, of: t.levels.length, cur, next, tests, ok: !!next && tests.every(x => x[1]) };
}
/* Double progression: earn all the reps first, then add weight. Returns {w, r, why}. r is seconds for timed work. */
function suggest(ex, item, profile, log, { moveUp, pd = { areas: [] }, lifts } = {}) {
  if (ex.type === 'run') return { w: 0, r: total(item.segments), why: item.level ? `Level ${item.level}. Slow down if you can't talk on the easy parts.` : 'You should be able to talk on the easy parts.' };
  const pain = painFor(ex, profile, log, pd), sore = pain && pain.effect !== 'go', from = sore && `Your ${areaName(pd, pain.area)} ${pain.setup ? 'pain is' : 'was'} ${pain.score}/10${pain.setup ? '' : ' last time'}`;
  const timed = !!item.seconds, unit = timed ? 'seconds' : 'reps', jump = timed ? ex.progress?.addSeconds || 5 : 1, weighted = ex.type === 'weight';
  const pg = timed && ex.progress;
  const [lo, hi] = timed ? [item.seconds, pg ? Math.max(item.seconds, pg.maxSeconds) : Math.round(item.seconds * 4 / 15) * 5] : item.reps;
  if (item.block === 'warmup') return { w: 0, r: lo, why: 'Warm-up. Keep it easy.' };
  const all = history(log, ex.id), past = all[0];
  if (!past) {
    const base = weighted && lifts && ex.startFrom ? liftWeight(profile, ex.startFrom.lift, lifts) * ex.startFrom.factor : 0, area = sore ? `, set lighter for your ${areaName(pd, pain.area)}` : '';
    if (base > 0) { // rounded down, never below one increment or an empty bar
      const g = grid(ex), w = Math.max(Math.floor(base * (sore ? 0.8 : 1) / g + 1e-6) * g, (ex.equipment || []).includes('barbell') ? lifts.barWeight : step(ex));
      return { w, r: lo, why: `Based on your ${LIFT[ex.startFrom.lift]}${area}. Correct it if it feels off.` };
    }
    if (ex.id === 'pull-up' && lifts && profile.lifts?.pullups) return { w: 0, r: Math.max(1, Math.min(hi, Math.round(profile.lifts.pullups * (lifts.pullUps.find(x => x.exercise === ex.id)?.startRepsFactor || 0.6)))), why: `Based on your best set of ${profile.lifts.pullups}.` };
    let w = weighted ? round((ex.start || 0) * (profile.weight || 160) * (EXP[profile.exp] || 1) * (sore ? 0.8 : 1), ex) : 0;
    if (weighted && ex.start > 0) w = Math.max(w, (ex.equipment || []).includes('barbell') ? 45 : step(ex));
    return { w, r: lo, why: weighted ? `First time, so this is an estimate${area}. Correct it to what feels right.` : timed ? `First time. Hold for ${lo} seconds and keep breathing.` : `First time. Aim for ${lo} clean ${unit}.` };
  }
  const read = h => { const d = h.sets.filter(s => s.done), w = weighted ? Math.max(...d.map(s => s.w || 0)) : 0, top = weighted ? d.filter(s => (s.w || 0) === w) : d; return { w, worst: Math.min(...top.map(s => s.r || 0)), full: d.length === h.sets.length }; };
  const { w: w0, worst, full } = read(past), clamp = r => Math.max(lo, Math.min(hi, r));
  if (sore && pain.effect === 'hold') return { w: w0, r: clamp(worst), why: `${from}${pain.score < 3 ? ' and needs time' : ''}, so hold here today.` };
  if (sore) return { w: weighted ? round(w0 * 0.8, ex) : 0, r: lo, ease: true, why: `${from}, so this is lighter. Swap it if it still hurts.` };
  if (worst < lo) {
    const prev = all[1] && read(all[1]);
    if (weighted && w0 > 0 && prev && prev.worst < lo && prev.w >= w0) return { w: Math.max(0, Math.min(round(w0 * 0.9, ex), w0 - grid(ex))), r: lo, why: `Short of ${lo} twice in a row, so drop about 10% and build back up.` };
    return { w: w0, r: lo, why: `Same again. Get every set to ${lo} ${unit}.` };
  }
  if (full && worst >= hi) {
    if (past.felt === 'hard') return { w: w0, r: hi, why: 'All the reps, but it felt hard. Repeat it once more.' };
    if (weighted) return { w: w0 + step(ex), r: lo, why: `You hit ${hi} ${unit} on every set. Up ${step(ex)} lb.` };
    const up = ex.harder && ((ex.focus || []).includes('knee') ? moveUp : true);
    if (pg && !up) return { w: 0, r: hi, why: pg.then === 'keep' ? 'This is long enough. Stay at this length and keep it steady.' : 'You reached the longest hold. Go a little deeper instead of longer.' };
    return { w: 0, r: hi, ready: !!up, why: up ? 'Top of the range on every set. You can try the harder version.' : 'Top of the range on every set. Make each one slower and cleaner.' };
  }
  if (!full || past.felt === 'hard') return { w: w0, r: clamp(worst), why: 'Repeat this until it feels solid.' };
  const r = clamp(worst + jump * (past.felt === 'easy' ? 2 : 1));
  return { w: w0, r, why: `${weighted ? 'Same weight, a' : 'A'} little more than last time (${worst}).` };
}
/* Knee stages: what still stands between this person and the next stage. */
function kneeCheck(program, knee, log, now = new Date()) {
  const st = program.kneeStages || [], cur = st[knee.stage - 1], next = st[knee.stage] || null;
  if (!cur) return { cur: null, next: null, tests: [], ok: false };
  // One entry per day that included this stage's exercises. The day's worst score counts, whichever session it came from.
  const weeks = Math.floor((now - new Date(knee.since)) / 6048e5), days = new Map(), did = l => l.items.some(i => cur.exercises.includes(i.ex) && i.sets.some(s => s.done));
  for (const l of log.filter(l => l.pains?.knee != null && new Date(l.date) >= new Date(knee.since))) {
    const k = new Date(l.date).toDateString(), d = days.get(k) || { pain: 0, normal: true, did: false };
    days.set(k, { pain: Math.max(d.pain, l.pains.knee), sharp: d.sharp || l.sharp?.includes('knee'), normal: d.normal && l.morning?.knee === 'normal', did: d.did || did(l) });
  }
  const rated = [...days.values()].filter(d => d.did).slice(-2), two = rated.length === 2;
  const tests = [
    [`At least ${cur.minWeeks} weeks in this stage (${Math.max(0, weeks)} so far)`, weeks >= cur.minWeeks],
    ['Knee pain 2 or less on your last two knee training days', two && rated.every(d => d.pain <= 2 && !d.sharp)],
    ['Knee back to normal the next morning, both times', two && rated.every(d => d.normal)]];
  return { cur, next, weeks, tests, ok: !!next && tests.every(t => t[1]) };
}
/* Why today should be a rest day from knee training, or null. Each stage sets its rest days and weekly limit. */
function kneeRest(program, knee, log, now = new Date()) {
  const st = program.kneeStages?.[knee.stage - 1], add = new Set(['knee-care']); if (!st) return null;
  const at = d => { d = new Date(d); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }, today = at(now), days = [...new Set(log.filter(l => add.has(l.workoutId)).map(l => at(l.date)))].filter(d => d < today);
  const gap = today - Math.max(-Infinity, ...days);
  if (st.restDays && gap <= st.restDays) return `Rest day: leave ${st.restDays} day${st.restDays > 1 ? 's' : ''} between sessions in this stage`;
  if (st.maxPerWeek && days.filter(d => today - d < 7).length >= st.maxPerWeek) return `Rest day: ${st.maxPerWeek} sessions in 7 days is the limit for this stage`;
  return null;
}
/* The workout as this person should do it. Returns items, plus what was changed for pain and why. */
function planFor(workout, program, p, { knee, run, log = [], pd = { areas: [] } } = {}) {
  const by = Object.fromEntries(program.exercises.map(e => [e.id, e])), seen = new Set(), st = program.kneeStages || [], changes = [], kneeOn = painAreas(p).includes('knee'); let out = [];
  const lv = (program.tracks || []).find(t => t.levels)?.levels?.[run?.level || 0]?.runs[workout.id];
  for (let it of workout.items) {
    if (lv && it.exercise === 'run') it = { ...it, segments: lv, level: (run?.level || 0) + 1 };
    if (it.block === 'knee' && !kneeOn) continue;
    if (it.block === 'knee' && knee && knee.stage > 1 && st[0]) {
      const k = st[0].exercises.indexOf(it.exercise), id = k >= 0 && st[knee.stage - 1]?.exercises[k];
      if (id && by[id]) it = { block: 'knee', ...by[id].default, exercise: id };
    }
    // The pull-up version comes from the person's best set, until they log pull-ups themselves.
    if (it.exercise === 'pull-up' && p.lifts?.pullups && program.lifts && !history(log, 'pull-up').length) {
      const v = program.lifts.pullUps.find(x => x.maxReps == null || p.lifts.pullups <= x.maxReps);
      if (v && v.exercise !== 'pull-up' && by[v.exercise]) it = { block: it.block, ...by[v.exercise].default, exercise: v.exercise };
    }
    const first = it.exercise, tried = new Set();
    for (;;) { // follow swaps until one is comfortable for every sore area
      const ex = by[it?.exercise], s = ex && painFor(ex, p, log, pd);
      if (!s || (s.effect !== 'swap' && s.effect !== 'block')) break;
      tried.add(ex.id); const parts = it.segments, to = swapTo(ex, s.area, program, pd, workout.place === 'home'), c = { from: first, area: s.area, checked: s.effect === 'block' };
      it = to && by[to] && !tried.has(to) && !seen.has(to) && !workout.items.some(x => x.exercise === to) ? { block: it.block, ...by[to].default, exercise: to, swapped: s.area, ...(parts && by[to].type === 'run' ? { segments: parts } : {}) } : null;
      const old = changes.findIndex(x => x.from === first); if (old >= 0) changes.splice(old, 1); changes.push({ ...c, to: it ? it.exercise : null });
      if (!it) break;
    }
    const ex = by[it?.exercise]; if (!ex || seen.has(ex.id)) continue;
    const f = ex.focus || [], sports = (program.sports || []).map(x => x.id), sp = f.filter(x => sports.includes(x));
    if (sp.length && sp.length === f.length && !sp.some(s => p.sports[s] > 0)) continue;
    seen.add(ex.id); out.push(it.segments ? { ...it, seconds: total(it.segments) } : { ...it });
  }
  // Fit the time available: trim accessories first, keeping arm work longest for people who asked for it.
  const est = its => its.reduce((t, i) => t + 60 + i.sets * ((i.seconds || (i.segments ? total(i.segments) : 40)) * (by[i.exercise].perSide ? 1.7 : 1) + (i.rest || 0)), 0), full = est(workout.items.filter(i => by[i.exercise])) / workout.minutes, limit = (p.minutes || 60) + 3;
  const rank = i => (i.block === 'accessory' ? (p.arms && by[i.exercise].focus.includes('arms') ? 1 : 0) : i.block === 'main' || i.block === 'stretch' ? 2 : 3);
  while (out.length > 4 && est(out) / full > limit) { const m = Math.min(...out.map(rank)); if (m > 2) break; out.splice(out.map(rank).lastIndexOf(m), 1); }
  return Object.assign(out, { changes, minutes: Math.max(5, Math.round(est(out) / full / 5) * 5) });
}
const needsGym = (program, p) => tracksFor(program, p).main?.needs === 'gym';
function rotation(program, p) {
  if (needsGym(program, p) && p.gym === false) return program.workouts.filter(w => w.id === tracksFor(program, p).main.homeStandIn);
  return tracksFor(program, p).main.rotation.map(id => program.workouts.find(w => w.id === id)).filter(Boolean);
}
/* Stand-in workouts record the gym day they replaced, so the rotation moves on from there. */
const nextWorkout = (program, log, p) => { const w = rotation(program, p); for (let i = log.length - 1; i >= 0; i--) { const k = w.findIndex(x => x.id === (log[i].standsFor || log[i].workoutId)); if (k >= 0) return w[(k + 1) % w.length]; } return w[0]; };
const counted = log => log.filter(l => l.counts !== false);
/* Reasons to do an exercise, ordered by what this person cares about most. */
function reasons(ex, p) {
  const goal = k => p[k] ? (p.mainTrack === k ? 95 : 45) : 0, score = { ...p.sports, flexibility: goal('flexibility'), lean: goal('lean'), muscle: p.muscle ? 55 : 0, knee: (p.pains || []).some(x => x.area === 'knee') ? 90 : p.knee ? 60 : 0, physique: p.bigger || p.arms || p.muscle ? 50 : 0 };
  const r = Object.entries(ex.why || {}).filter(([k]) => score[k] > 0).sort((a, b) => score[b[0]] - score[a[0]]);
  return r.length ? r : Object.entries(ex.why || {}).slice(0, 1);
}
/* Game progress. A goal starts at log index goal.from. */
const progress = (goal, log) => { const n = Math.min(goal.total, counted(log).length - goal.from), nr = Math.min(goal.total, (Math.floor(n / goal.every) + 1) * goal.every); return { n, total: goal.total, left: goal.total - n, next: nr, toReward: nr - n, done: n >= goal.total }; };
const rewardSpots = goal => { const r = []; for (let i = goal.every; i < goal.total; i += goal.every) r.push(i); r.push(goal.total); return r; };
const thisWeek = (log, now = new Date()) => { const m = new Date(now); m.setHours(0, 0, 0, 0); m.setDate(m.getDate() - (m.getDay() + 6) % 7); return log.filter(l => new Date(l.date) >= m).length; };
const streakWeeks = (log, now = new Date()) => { // consecutive weeks (Mon start) with a workout, allowing the current week to be empty
  const wk = d => { d = new Date(d); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return Math.round((d - new Date(d).getTimezoneOffset() * 6e4) / 6048e5); };
  const s = new Set(log.map(l => wk(l.date))); let w = wk(now), n = 0; if (!s.has(w)) w--; while (s.has(w)) { n++; w--; } return n; };
Object.assign(WT, { flat, total, guideAt, runCheck, suggest, wants, tracksFor, activities, yogaToSport, boardTheme, addons, needsGym, liftWeight, kneeRest, kneeCheck, rotation, counted, thisWeek, painAreas, areaState, painFor, ruleFor, areaName, swapTo, pausing, planFor, nextWorkout, reasons, progress, rewardSpots, streakWeeks, history, isKnee });
}
