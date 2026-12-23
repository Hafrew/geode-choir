import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_WAIT, NEXT_WAIT, PROGRAM, freshFestival, festivalReady, festivalRenown, beginFestival, tickFestival, hitFestival,
  answerFestival, autoFestival, normalizeFestival } from '../src/festival.js';
import { clueAnswer } from '../src/chorus.js';
const hall = () => ({ renown: 0, festival: freshFestival() });
const ready = () => { const H = hall(); assert.equal(tickFestival(H, FIRST_WAIT, 10), 'ready'); return H; };

test('a Festival needs rehearsal and a singing choir, and waits for the player', () => {
  const H = hall();
  assert.equal(tickFestival(H, FIRST_WAIT, 0), null); assert.equal(H.festival.clock, 0, 'no singers, no rehearsal');
  assert.equal(beginFestival(H, 10), false); assert.equal(autoFestival(H, 10, true), null);
  assert.equal(tickFestival(H, FIRST_WAIT - 1, 10), null); assert.equal(tickFestival(H, 1, 10), 'ready');
  assert.equal(tickFestival(H, 1e6, 10), null, 'ready is announced once'); assert.equal(H.festival.on, false);
  assert.equal(beginFestival(H, 0), false); assert.equal(beginFestival(H, 10), true); assert.equal(beginFestival(H, 10), false);
});

test('a well played Festival beats Auto, and pays once', () => {
  const H = ready(); beginFestival(H, 10);
  let event;
  for (const part of PROGRAM) {
    while (!H.festival.open) tickFestival(H, 1, 10);
    const open = H.festival.open; assert.equal(open.kind, part.kind);
    if (part.kind === 'clue') event = answerFestival(H, clueAnswer(open), 10).event;
    else for (let i = 0; i < 3; i++) { open.elapsed = part.kind === 'phrase' ? 1.55 : 3.75; event = hitFestival(H, 10).event; }
  }
  assert.equal(event, 'complete');
  assert.equal(H.renown, 15); assert.equal(H.festival.held, 1); assert(H.festival.last.quality > .99); assert.equal(H.festival.on, false);
  assert.equal(autoFestival(H, 10, true), null, 'no second payout'); assert.equal(H.renown, 15);
  assert.equal(tickFestival(H, NEXT_WAIT - 1, 10), null); assert.equal(tickFestival(H, 1, 10), 'ready');
  const A = ready(); assert.equal(autoFestival(A, 10, true), 'complete'); assert.equal(A.renown, 10); assert.equal(A.festival.last.quality, .5);
});

test('Auto keeps what was already earned, and a weak choir still earns something', () => {
  const H = ready(); beginFestival(H, 4); tickFestival(H, 1, 4);
  H.festival.open.elapsed = 1.55; hitFestival(H, 4);
  assert.equal(autoFestival(H, 4), 'resolved'); assert(Math.abs(H.festival.results[0] - 2 / 3) < 1e-9);
  assert.equal(autoFestival(H, 4), null, 'nothing to finish between challenges');
  assert.equal(autoFestival(H, 4, true), 'complete');
  assert.equal(festivalRenown(0, 0), 1); assert(festivalRenown(20, .5) > festivalRenown(10, 1), 'a bigger choir matters more');
});

test('a Festival survives a reload; malformed data is repaired', () => {
  const H = ready(); beginFestival(H, 10); tickFestival(H, 1, 10); H.festival.open.elapsed = 1.4; hitFestival(H, 10);
  const back = normalizeFestival(JSON.parse(JSON.stringify(H.festival)));
  assert.deepEqual(back.open, H.festival.open); assert.equal(back.on, true); assert.equal(back.step, 0);
  assert.deepEqual(normalizeFestival(undefined), freshFestival());
  assert.equal(normalizeFestival({ on: true, clock: 5, results: [1, 1] }).on, false, 'not underway before rehearsal ends');
  const bad = normalizeFestival({ on: true, clock: 1e9, held: -2, results: [1, 'x', 9, 1, 1, 1, 1], open: { kind: 'route' }, last: { quality: 7, gain: 1e9 } });
  assert.equal(bad.held, 0); assert.equal(bad.clock, FIRST_WAIT); assert.equal(bad.results.length, PROGRAM.length - 1);
  assert.equal(bad.open, null); assert.equal(bad.last, null);
});
