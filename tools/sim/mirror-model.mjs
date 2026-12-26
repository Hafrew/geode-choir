// Does the Mirror law change where you put stones, and is the Answer fair?
// Run: node tools/sim/mirror-model.mjs [layouts|search|climb|answer]   (one part per process, so they can run side by side)
import * as M from '../../src/mirror.js';
const part = process.argv[2], want = name => !part || part === name;
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const spot = (R, stones, r = 13) => { for (;;) { const x = (R() - .5) * 740, y = (R() - .5) * 500; if (M.freeSpot(stones, x, y, r)) return { x, y }; } };
const near = (R, stones, c, r = 13) => { for (let d = 0; ; d += 2) { const a = R() * 6.283, x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d; if (M.freeSpot(stones, x, y, r)) return { x, y }; } };
// 'soft' is wrap-around walls alone; 'mirror' adds the faint ring of an echo that has not crossed.
const LAWS = { walls: { law: 'walls', fresh: 1 }, soft: { law: 'mirror', fresh: 1 }, mirror: {} };
const S = { x: -190, y: 70 };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

if (want('layouts')) {
console.log('1. Hum per shout, 6 Quartz, 60 layouts each');
const layouts = {
  'scattered': (R, st) => spot(R, st),
  'around the shout': (R, st) => near(R, st, S),
  'opposite the shout': (R, st) => near(R, st, M.opposite(S)),
};
for (const law of ['walls', 'soft', 'mirror']) for (const [name, put] of Object.entries(layouts)) {
  const got = [];
  for (let k = 0; k < 60; k++) {
    const R = rng(k + 1), m = M.freshMirror(), e = []; m.stones = [];
    for (let i = 0; i < 6; i++) m.stones.push({ t: 0, ...put(R, m.stones), r: 13 });
    for (let s = 0; s < 6; s++) { M.shout(m, e, S.x + R() * 8, S.y + R() * 8, R() * 6.283); while (e.length) M.stepClimb(m, e, 1 / 60, LAWS[law]); }
    got.push(m.life / 6);
  }
  console.log(`  ${law.padEnd(7)} ${name.padEnd(20)} ${mean(got).toFixed(1)}`);
}

}
if (want('climb')) {
console.log('2. Climb length: 2 shouts a second, one purchase every 2 s');
for (const style of ['scattered', 'opposite']) {
  const times = [];
  for (let k = 0; k < 6; k++) {
    const R = rng(k + 9), m = M.freshMirror(), e = []; let sh = 0, buy = 0;
    while (m.hum < M.ANSWER_COST && m.time < 7200) {
      if ((sh += 1 / 60) >= .5) { sh = 0; const p = style === 'opposite' ? S : spot(R, []); M.shout(m, e, p.x, p.y, R() * 6.283); }
      if ((buy += 1 / 60) >= 2) {
        buy = 0;
        const twin = m.stones.length >= M.MAX_STONES - 1 && m.stones.find((a, i) => a.t < 3 && m.stones.some((b, j) => j > i && b.t === a.t));
        if (twin) M.fuseStones(m, twin, m.stones.find(b => b !== twin && b.t === twin.t));
        else {
          const opts = [[M.stoneCost(m), 's'], ...Object.keys(M.UPGRADES).map(u => [(M.upgradeCost(m, u) ?? 1e9) / 2, u])].sort((a, b) => a[0] - b[0]);
          const o = opts[0][1]; if (opts[0][0] > M.ANSWER_COST / 3) { /* save up */ }
          else if (o === 's') { const p = style === 'opposite' ? near(R, m.stones, M.opposite(S)) : spot(R, m.stones); M.buyStone(m, p.x, p.y); } else M.buyUpgrade(m, o);
        }
      }
      M.stepClimb(m, e, 1 / 60);
    }
    times.push(m.time / 60);
  }
  console.log(`  ${style.padEnd(10)} ${mean(times).toFixed(1)} min (${Math.min(...times).toFixed(1)} to ${Math.max(...times).toFixed(1)})`);
}

}
if (want('answer')) {
console.log('3. The Answer');
const layout = (R) => { const st = M.freshAnswer().stones.slice(0, 2); while (st.length < 5) st.push({ ...spot(R, st, M.STONE_R), r: M.STONE_R }); return st; };
for (const [law, bounce] of [['walls', true], ['walls', false], ['mirror', true], ['mirror', false]]) {
  const opts = { law, bounce }, R = rng(77), N = 3000, wins = [];
  for (let k = 0; k < N; k++) { const st = layout(R), p = spot(R, st, 4), r = M.runTake(st, p.x, p.y, opts); if (r.ok) wins.push({ st, p, q: r.quality }); }
  wins.sort((a, b) => b.q - a.q);
  // Fair means repeatable: how often does a correct answer survive the shout landing 6 units away?
  let held = 0, tried = 0, drift = 0;
  for (const w of wins.slice(0, 60)) for (let a = 0; a < 6; a++) { const r = M.runTake(w.st, w.p.x + 6 * Math.cos(a), w.p.y + 6 * Math.sin(a), opts); tried++; if (r.ok) { held++; drift += Math.abs(r.quality - w.q); } }
  let best = wins[0];
  if (best) for (let k = 0; k < 1500; k++) {
    const st = best.st.map(o => ({ ...o })), i = 2 + (R() * 4 | 0), p = { ...best.p }, d = k < 700 ? 60 : 15;
    if (i < 5) { st[i].x += (R() - .5) * d; st[i].y += (R() - .5) * d; if (!M.freeSpot(st, st[i].x, st[i].y, st[i].r, st[i])) continue; } else { p.x += (R() - .5) * d; p.y += (R() - .5) * d; }
    if (!M.freeSpot(st, p.x, p.y, 4)) continue;
    const r = M.runTake(st, p.x, p.y, opts); if (r.quality > best.q) best = { st, p, q: r.quality };
  }
  console.log(`  ${law.padEnd(7)} ${bounce ? 'ricochets on ' : 'ricochets off'}  random layouts in order ${(100 * wins.length / N).toFixed(1)}%  survive a 6-unit nudge ${tried ? (100 * held / tried).toFixed(0) : '-'}% (rhythm shifts ${held ? (100 * drift / held).toFixed(0) : '-'} pts)  best rhythm found ${best ? (100 * best.q).toFixed(0) : 0}%`);
  if (law === 'mirror' && !bounce && best) console.log('    best:', JSON.stringify({ shout: [best.p.x | 0, best.p.y | 0], stones: best.st.slice(2).map(o => [o.x | 0, o.y | 0]) }));
}
}
if (want('search')) {
console.log('4. Unbiased search: where do 6 stones end up when only hum per shout is climbed? (12 random starts)');
for (const law of ['walls', 'soft', 'mirror']) {
  const score = st => { const R = rng(5), m = M.freshMirror(), e = []; m.stones = st; for (let s = 0; s < 4; s++) M.shout(m, e, S.x, S.y, R() * 6.283); while (e.length) M.stepClimb(m, e, 1 / 60, LAWS[law]); return m.life / 4; };
  const end = [];
  for (let k = 0; k < 12; k++) {
    const R = rng(k + 40); let st = []; while (st.length < 6) st.push({ t: 0, ...spot(R, st), r: 13 });
    let v = score(st);
    for (let i = 0; i < 350; i++) {
      const n = st.map(o => ({ ...o })), o = n[R() * 6 | 0];
      if (R() < .4) Object.assign(o, spot(R, n)); else { o.x += (R() - .5) * 50; o.y += (R() - .5) * 50; }
      if (!M.freeSpot(n, o.x, o.y, 13, o)) continue;
      const w = score(n); if (w > v) { v = w; st = n; }
    }
    const d = c => st.filter(o => Math.hypot(o.x - c.x, o.y - c.y) < 100).length;
    end.push([v, d(S), d(M.opposite(S))]);
  }
  console.log(`  ${law.padEnd(7)} hum ${mean(end.map(e => e[0])).toFixed(1)}  stones within 100 of the shout ${mean(end.map(e => e[1])).toFixed(1)}, of the opposite point ${mean(end.map(e => e[2])).toFixed(1)}`);
}
}
