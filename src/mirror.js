// The Mirror mountain: one expedition of the Answering Mountains prototype.
// Rules and physics only, in fixed world units around a centre of (0, 0), so every screen plays the same mountain.
// The Law: walls do not reflect. An echo that leaves through a wall comes back in through the point directly opposite.
// Because the outline is symmetric through its centre, every echo of a shout also passes through the point opposite the shout.
export const WORLD = { w: 800, h: 560, rx: 372, ry: 252 };
export const SPEED = 150, STEP = 1 / 120, MAX_ECHOES = 600;
const DIM = 0.2, FAINT = 0.04, CROSSING = 0.94;
// The other half of the Law: the mountain only pays for what it hands back. Until an echo has crossed, it rings faintly.
export const FRESH = 0.2;
export const STONES = [
  { name: 'Quartz', color: '#e3edf5', glow: '#bcdcff', value: 1, r: 13 },
  { name: 'Amethyst', color: '#b58cff', glow: '#b58cff', value: 3, r: 15 },
  { name: 'Citrine', color: '#ffc766', glow: '#ffbf5a', value: 9, r: 17 },
  { name: 'Moonstone', color: '#a4f2d6', glow: '#8ff2e6', value: 27, r: 19 },
];
export const MAX_STONES = 10, SHOUT_GAP = 0.11, ANSWER_COST = 30000;
export const UPGRADES = {
  lungs: { name: 'Lungs', base: 40, g: 2.1, max: 8, text: 'Each shout sends 2 more echoes.' },
  ring: { name: 'Resonance', base: 60, g: 2, max: 8, text: 'Echoes keep more of their voice after ringing a stone.' },
  refrain: { name: 'Refrain', base: 90, g: 2.3, max: 5, text: 'The mountain repeats your last shout, from the same spot.' },
};

// ---------- the cave ----------
export function rho(t) { return 0.94 + 0.035 * Math.sin(2 * t + 0.7) + 0.02 * Math.sin(4 * t + 2.1) + 0.008 * Math.sin(10 * t); }
const drho = t => 0.07 * Math.cos(2 * t + 0.7) + 0.08 * Math.cos(4 * t + 2.1) + 0.08 * Math.cos(10 * t);
export function inside(x, y, margin = 0) {
  const u = x / WORLD.rx, v = y / WORLD.ry;
  return Math.hypot(u, v) < rho(Math.atan2(v, u)) - margin / WORLD.ry;
}
export const opposite = p => ({ x: -p.x, y: -p.y });
export const freeSpot = (stones, x, y, r, ignore) => inside(x, y, r * 1.5)
  && stones.every(o => o === ignore || Math.hypot(o.x - x, o.y - y) >= (o.r + r) * 1.3);

// Moves one echo and reports the stone it rang, if any. `law` exists so the tools can compare against ordinary walls.
export function stepEcho(p, stones, dt, law = 'mirror') {
  p.x += p.vx * dt; p.y += p.vy * dt;
  for (const o of stones) {
    const dx = p.x - o.x, dy = p.y - o.y, rr = o.r + 1.5, d2 = dx * dx + dy * dy;
    if (d2 >= rr * rr) continue;
    const d = Math.sqrt(d2) || 1, nx = dx / d, ny = dy / d, dot = p.vx * nx + p.vy * ny;
    if (dot < 0) { p.vx -= 2 * dot * nx; p.vy -= 2 * dot * ny; }
    p.x = o.x + nx * rr; p.y = o.y + ny * rr;
    return o;
  }
  const u = p.x / WORLD.rx, v = p.y / WORLD.ry, d = Math.hypot(u, v);
  if (d > 0.8) {
    const t = Math.atan2(v, u), r = rho(t);
    if (d > r) {
      const ct = Math.cos(t), st = Math.sin(t), k = drho(t) / d;
      let nx = (ct + k * st) / WORLD.rx, ny = (st - k * ct) / WORLD.ry; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      const dot = p.vx * nx + p.vy * ny, s = (r - 0.002) / d;
      if (dot > 0) {
        if (law === 'mirror') { p.x *= -s; p.y *= -s; p.crossed = (p.crossed || 0) + 1; return null; }
        p.vx -= 2 * dot * nx; p.vy -= 2 * dot * ny;
      }
      p.x *= s; p.y *= s; p.walls = (p.walls || 0) + 1;
    }
  }
  return null;
}
export function burst(x, y, n, turn = 0) {
  return Array.from({ length: n }, (_, i) => { const a = turn + i * Math.PI * 2 / n; return { x, y, vx: Math.cos(a) * SPEED, vy: Math.sin(a) * SPEED, e: 1, w: 1 }; });
}

// ---------- the climb: a short, fresh cave ----------
const stone = (t, x, y) => ({ t, x, y, r: STONES[t].r });
export const freshMirror = () => ({ phase: 'climb', hum: 25, life: 0, time: 0, bought: 0, lv: { lungs: 0, ring: 0, refrain: 0 }, stones: [stone(0, 0, -70)], last: null, repeat: 0, answer: null });
export const stoneCost = M => Math.ceil(10 * Math.pow(1.3, M.bought));
export const upgradeCost = (M, k) => M.lv[k] >= UPGRADES[k].max ? null : Math.ceil(UPGRADES[k].base * Math.pow(UPGRADES[k].g, M.lv[k]));
export const shoutSize = M => 8 + 2 * M.lv.lungs;
export const keep = M => 1 - 0.3 * Math.pow(0.86, M.lv.ring);
export const refrainGap = M => M.lv.refrain ? 5 * Math.pow(0.8, M.lv.refrain - 1) : Infinity;
export function buyStone(M, x, y) {
  const c = stoneCost(M);
  if (M.phase !== 'climb' || M.hum < c || M.stones.length >= MAX_STONES || !freeSpot(M.stones, x, y, STONES[0].r)) return false;
  M.hum -= c; M.bought++; M.stones.push(stone(0, x, y)); return true;
}
export function buyUpgrade(M, k) {
  const c = upgradeCost(M, k);
  if (M.phase !== 'climb' || c == null || M.hum < c) return false;
  M.hum -= c; M.lv[k]++; return true;
}
export function fuseStones(M, a, b) {
  if (a === b || a.t !== b.t || a.t >= 3 || !M.stones.includes(a) || !M.stones.includes(b)) return false;
  M.stones.splice(M.stones.indexOf(a), 1); b.t++; b.r = STONES[b.t].r; return true;
}
export function shout(M, echoes, x, y, turn = Math.random() * 6.283, repeat = false) {
  if (!inside(x, y, 2)) return false;
  if (!repeat) M.last = { x, y };
  const n = shoutSize(M), room = MAX_ECHOES - echoes.length;
  if (room <= 0) return true;
  const send = Math.min(n, room);
  // From on top of a stone, the echoes start at its edge.
  const on = M.stones.find(o => Math.hypot(o.x - x, o.y - y) < o.r + 3);
  for (const p of burst(x, y, send, turn)) {
    if (on) { p.x = on.x + p.vx / SPEED * (on.r + 3); p.y = on.y + p.vy / SPEED * (on.r + 3); }
    p.w = n / send; echoes.push(p);
  }
  return true;
}
export function stepClimb(M, echoes, dt, { law = 'mirror', fresh = FRESH, onRing } = {}) {
  M.time += dt;
  if (M.last && M.lv.refrain) { M.repeat += dt; if (M.repeat >= refrainGap(M)) { M.repeat = 0; shout(M, echoes, M.last.x, M.last.y, undefined, true); } }
  const dim = Math.exp(-DIM * dt), kept = keep(M);
  for (let i = echoes.length - 1; i >= 0; i--) {
    const p = echoes[i], was = p.crossed || 0; p.e *= dim;
    const o = stepEcho(p, M.stones, dt, law);
    if ((p.crossed || 0) > was) p.e *= CROSSING;
    if (o) { const g = STONES[o.t].value * p.e * p.w * (p.crossed ? 1 : fresh); M.hum += g; M.life += g; p.e *= kept; onRing?.(o, p, g); }
    if (p.e < FAINT) { echoes[i] = echoes[echoes.length - 1]; echoes.pop(); }
  }
}

// ---------- the Answer: one shout must ring five stones in the order, and close to the rhythm, the mountain sang ----------
export const PHRASE = { beats: [0, 0.6, 1.4, 2, 2.8], notes: [0, 4, 2, 3, 1] };
export const ANSWER_ECHOES = 180, ANSWER_TIME = 9, BEAT_ROOM = 0.6, STONE_R = 20;
// The first two stones are set in the rock at opposite walls. Ordinary echoes need seconds to cross between them.
export const FIXED = [{ x: -290, y: 30 }, { x: 290, y: 40 }];
export const freshAnswer = () => ({ stones: [...FIXED.map(p => ({ ...p, r: STONE_R, fixed: true })), { x: -90, y: -90, r: STONE_R }, { x: 0, y: 80, r: STONE_R }, { x: 90, y: -90, r: STONE_R }], tries: 0, best: 0 });
export function judge(rung) {
  if (rung.some(t => t == null)) return { ok: false, quality: 0, order: rung.map((t, i) => [t ?? Infinity, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]) };
  const order = rung.map((t, i) => [t, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ok = order.every((n, i) => n === i);
  const off = PHRASE.beats.map((b, i) => Math.abs(rung[i] - rung[0] - b)).slice(1);
  return { ok, order, off, quality: ok ? off.reduce((s, o) => s + Math.max(0, 1 - o / BEAT_ROOM), 0) / off.length : 0 };
}
// Echoes end at the first stone they ring, so nothing arrives by a lucky ricochet.
export function newTake(stones, x, y) {
  return { t: 0, x, y, echoes: burst(x, y, ANSWER_ECHOES).map(p => ({ ...p, path: [x, y] })), rung: stones.map(() => null), paths: stones.map(() => null), stones, done: false };
}
export function stepTake(take, { law = 'mirror', bounce = false, onRing } = {}) {
  if (take.done) return;
  take.t += STEP;
  for (let i = take.echoes.length - 1; i >= 0; i--) {
    const p = take.echoes[i], was = p.crossed || 0, o = stepEcho(p, take.stones, STEP, law);
    if ((p.crossed || 0) > was) p.path.push(-p.x, -p.y, p.x, p.y);
    if (!o) continue;
    const n = take.stones.indexOf(o);
    // `paths` keeps the way each stone was first reached (pairs of points), so a miss can be explained.
    if (take.rung[n] == null) { take.rung[n] = take.t; take.paths[n] = [...p.path, p.x, p.y]; onRing?.(n, take.t, p); }
    if (!bounce) { take.echoes[i] = take.echoes[take.echoes.length - 1]; take.echoes.pop(); }
  }
  if (take.t >= ANSWER_TIME || !take.echoes.length || take.rung.every(t => t != null)) take.done = true;
}
export function runTake(stones, x, y, opts) { const take = newTake(stones, x, y); while (!take.done) stepTake(take, opts); return judge(take.rung); }

// ---------- the save ----------
// `voices` holds what finished mountains gave; `carry` is the Voice in use at home.
export const freshTrek = () => ({ mirror: null, voices: {}, carry: null });
export const SIMPLE = 0.5;
export const canOpenAnswer = M => M.phase === 'climb' && M.hum >= ANSWER_COST;
export function openAnswer(M) { if (!canOpenAnswer(M)) return false; M.hum -= ANSWER_COST; M.phase = 'answer'; M.answer = freshAnswer(); return true; }
export function recordTake(M, result) {
  if (M.phase !== 'answer') return false;
  M.answer.tries++;
  if (result.ok) { M.answer.solved = true; M.answer.best = Math.max(M.answer.best, result.quality); }
  return result.ok;
}
// Finishing needs a true Answer, or the simple one that anyone may give.
export function finishMirror(trek, simple = false, now = Date.now()) {
  const M = trek.mirror;
  if (!M || M.phase !== 'answer' || !(simple || M.answer.solved)) return false;
  const best = M.answer.solved ? M.answer.best : SIMPLE, old = trek.voices.mirror;
  trek.voices.mirror = { best: Math.max(best, old?.best || 0), at: old?.at || now };
  if (!old) trek.carry = 'mirror';
  M.phase = 'done'; return true;
}
export function normalizeTrek(S) {
  const d = S.trek && typeof S.trek === 'object' ? S.trek : {}, out = freshTrek();
  const num = (v, lo, hi, def = lo) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def, int = (v, hi) => Math.floor(num(v, 0, hi));
  const v = d.voices?.mirror;
  if (v && typeof v === 'object') out.voices.mirror = { best: num(v.best, 0, 1), at: num(v.at, 0, 1e15) };
  if (d.carry === 'mirror' && out.voices.mirror) out.carry = 'mirror';
  const m = d.mirror;
  if (m && typeof m === 'object' && ['climb', 'answer', 'done'].includes(m.phase)) {
    const M = freshMirror(); M.phase = m.phase;
    for (const k of ['hum', 'life', 'time']) M[k] = num(m[k], 0, 1e15);
    M.bought = int(m.bought, 500);
    for (const k of Object.keys(UPGRADES)) M.lv[k] = int(m.lv?.[k], UPGRADES[k].max);
    const stones = [];
    for (const o of Array.isArray(m.stones) ? m.stones : []) {
      if (!o || !STONES[o.t] || !Number.isFinite(o.x) || !Number.isFinite(o.y) || !inside(o.x, o.y) || stones.length >= MAX_STONES) continue;
      stones.push(stone(o.t, o.x, o.y));
    }
    if (stones.length) M.stones = stones;
    if (m.last && Number.isFinite(m.last.x) && Number.isFinite(m.last.y) && inside(m.last.x, m.last.y, 2)) M.last = { x: m.last.x, y: m.last.y };
    if (M.phase !== 'climb') {
      const a = m.answer || {}; M.answer = freshAnswer(); M.answer.tries = int(a.tries, 1e6); M.answer.best = num(a.best, 0, 1); M.answer.solved = !!a.solved;
      M.answer.stones.forEach((o, i) => { const q = a.stones?.[i]; if (!o.fixed && q && Number.isFinite(q.x) && Number.isFinite(q.y) && inside(q.x, q.y)) { o.x = q.x; o.y = q.y; } });
    }
    out.mirror = M;
  }
  return S.trek = out;
}
