import assert from 'node:assert/strict';
import test from 'node:test';
import * as M from '../src/mirror.js';
import { createState } from '../src/state.js';
import { serializeState, restoreState } from '../src/saves.js';
import { resetHeartstone } from '../src/progression.js';

const catalog = { WONDERS: {}, PEARLOBJ: {}, FLOORS: { still: {} }, OMENS: { steady: {} }, TABS: ['cave', 'sea', 'horns'], GILT_CAP: 45, AWAY_CAP: 21600 };
const reload = S => restoreState(JSON.parse(JSON.stringify(serializeState(S, 1000))), '1.11.0', catalog, 1000).state;
const SOLVED = [[122, -83], [210, 137], [-93, -15]], CALL = [-334, 41];
const solve = a => { a.stones.slice(2).forEach((o, i) => { [o.x, o.y] = SOLVED[i]; }); return a.stones; };

test('the outline is symmetric, and a wall hands an echo to the opposite wall, still flying the same way', () => {
  for (let t = 0; t < 6.3; t += .1) assert(Math.abs(M.rho(t) - M.rho(t + Math.PI)) < 1e-9);
  const p = { x: 100, y: 40, vx: M.SPEED, vy: 0, e: 1, w: 1 }; let exit;
  while (!p.crossed) { exit = { x: p.x, y: p.y }; M.stepEcho(p, [], M.STEP); }
  assert.equal(p.vx, M.SPEED); assert(Math.hypot(p.x + exit.x, p.y + exit.y) < 5);
});
test('every echo of a shout passes the point opposite it after one crossing', () => {
  const s = { x: -190, y: 70 }, q = M.opposite(s);
  for (const p of M.burst(s.x, s.y, 24)) {
    let near = Infinity;
    for (let i = 0; i < 2400 && (p.crossed || 0) < 2; i++) { M.stepEcho(p, [], M.STEP); if (p.crossed === 1) near = Math.min(near, Math.hypot(p.x - q.x, p.y - q.y)); }
    assert(near < 8, `missed by ${near}`);
  }
});
test('an echo that has not crossed rings faintly', () => {
  const ring = crossed => { const m = M.freshMirror(); M.stepClimb(m, [{ x: 0, y: -45, vx: 0, vy: -M.SPEED, e: 1, w: 1, crossed }], .1); return m.life; };
  assert(ring(0) > 0); assert(Math.abs(ring(0) / ring(1) - M.FRESH) < 1e-9);
});
test('buying, fusing and the Answer cost respect their limits', () => {
  const m = M.freshMirror();
  m.hum = 0; assert.equal(M.buyStone(m, 100, 100), false); m.hum = 1e6;
  assert.equal(M.buyStone(m, 5000, 0), false); assert.equal(M.buyStone(m, 100, 100), true);
  assert.equal(M.fuseStones(m, m.stones[0], m.stones[0]), false); assert.equal(M.fuseStones(m, m.stones[0], m.stones[1]), true);
  assert.deepEqual([m.stones.length, m.stones[0].t], [1, 1]);
  for (let i = 0; i < 20; i++) M.buyUpgrade(m, 'refrain');
  assert.equal(m.lv.refrain, M.UPGRADES.refrain.max);
  m.hum = M.ANSWER_COST - 1; assert.equal(M.openAnswer(m), false); m.hum++; assert.equal(M.openAnswer(m), true); assert.equal(m.hum, 0);
});
test('the Answer can be solved here, survives a small nudge, and cannot be sung with ordinary walls', () => {
  const st = solve(M.freshAnswer()), r = M.runTake(st, ...CALL);
  assert(r.ok && r.quality > .9, JSON.stringify(r));
  for (let a = 0; a < 6; a++) assert(M.runTake(st, CALL[0] + 4 * Math.cos(a), CALL[1] + 4 * Math.sin(a)).ok);
  assert.deepEqual(M.runTake(st, ...CALL), r, 'the same shout always gives the same result');
  assert.equal(M.runTake(st, ...CALL, { law: 'walls' }).ok, false);
});
test('finishing needs an Answer or the simple one, pays the Voice once, and keeps the best rhythm', () => {
  const trek = M.freshTrek(); assert.equal(M.finishMirror(trek, true), false);
  const go = () => { trek.mirror = M.freshMirror(); trek.mirror.hum = M.ANSWER_COST; M.openAnswer(trek.mirror); };
  go(); assert.equal(M.finishMirror(trek), false); M.recordTake(trek.mirror, { ok: true, quality: .8 }); assert.equal(M.finishMirror(trek, false, 5), true);
  assert.deepEqual(trek.voices.mirror, { best: .8, at: 5 }); assert.equal(trek.carry, 'mirror'); assert.equal(M.finishMirror(trek, true), false);
  trek.carry = null; go(); M.finishMirror(trek, true, 9); assert.deepEqual(trek.voices.mirror, { best: .8, at: 5 }); assert.equal(trek.carry, null);
});
test('the expedition survives a reload and a Heartstone; damaged data is repaired', () => {
  let S = createState('1.11.0'); S.trek.mirror = M.freshMirror(); S.trek.mirror.hum = M.ANSWER_COST + 7; M.openAnswer(S.trek.mirror); solve(S.trek.mirror.answer);
  S.trek.voices.mirror = { best: .6, at: 3 }; S.trek.carry = 'mirror';
  S = reload(resetHeartstone(reload(S), '1.11.0'));
  assert.equal(S.trek.mirror.hum, 7); assert.equal(S.trek.mirror.answer.stones[2].x, SOLVED[0][0]); assert.equal(S.trek.carry, 'mirror');
  for (const bad of [null, 5, 'x', [], { carry: 'mirror' }, { mirror: { phase: 'answer', hum: 'NaN', stones: [null, { t: 9 }, { t: 0, x: 1e9, y: 0 }], lv: null, answer: { stones: 3, best: 9 } }, voices: 1 }]) {
    S.trek = bad; const T = reload(S).trek; assert.equal(T.carry, null);
    if (T.mirror) { assert.equal(T.mirror.hum, 0); assert(T.mirror.stones.length); assert.equal(T.mirror.answer.stones.length, 5); assert.equal(T.mirror.answer.best, 1); }
  }
});
