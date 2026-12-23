// The Festival: the Choir Hall's performance. The choir rehearses for a while, then the player may hold a Festival of
// four short challenges borrowed from the Last Chorus. How well it goes, and how strong the choir is, earns Renown.
// Rules only, without DOM, audio or storage. State lives on the Hall (`H.festival`), so it resets with each lap.
// `strength` is the choir's size times its balance; callers pass it in, so this module does not depend on the Hall.
// Every number is a placeholder until played (see PLAN.md, "Second Verse").
import { AUTO_QUALITY, newEncounter, validOpen, answerOpen, hitOpen, autoOpen } from './chorus.js';
// Active seconds of rehearsal, only while the page is open and someone is singing. The first of a lap comes sooner.
const FIRST_WAIT = 600, NEXT_WAIT = 1200, REST = 2;
const PROGRAM = [
  { kind: 'phrase', name: 'The opening', prompt: 'The square falls quiet. Lead the choir in.' },
  { kind: 'clue', name: 'The answer', prompt: 'The crowd hums a line back. Which one was it?' },
  { kind: 'pulse', name: 'The round', prompt: 'Two halves of the choir circle each other. Catch them in step.' },
  { kind: 'phrase', name: 'The last line', prompt: 'Everyone knows this one. Bring it home.' },
];

const freshFestival = () => ({ clock: 0, held: 0, on: false, step: 0, rest: 0, open: null, results: [], last: null });
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const festivalWait = F => F.held ? NEXT_WAIT : FIRST_WAIT;
const festivalReady = F => !F.on && F.clock >= festivalWait(F);
const festivalLeft = F => Math.max(0, festivalWait(F) - F.clock);
// Auto (50%) earns one Renown per singer of a balanced choir; a perfect Festival earns half as much again.
const festivalRenown = (strength, quality) => Math.max(1, Math.round(Math.max(0, strength) * (0.5 + quality)));

function beginFestival(H, strength) {
  const F = H.festival;
  if (!festivalReady(F) || !(strength > 0)) return false;
  Object.assign(F, { on: true, step: 0, rest: REST, open: null, results: [] });
  return true;
}
function resolve(H, quality, strength) {
  const F = H.festival;
  F.results.push(Math.min(1, Math.max(0, quality))); F.step++; F.open = null; F.rest = 0;
  if (F.step < PROGRAM.length) return 'resolved';
  const q = mean(F.results), gain = festivalRenown(strength, q);
  H.renown += gain;
  Object.assign(F, freshFestival(), { held: F.held + 1, last: { quality: q, gain } });
  return 'complete';
}
// Returns 'ready' once when rehearsal ends, 'opened' when a challenge begins, or null. Waiting never costs anything.
function tickFestival(H, dt, strength, random = Math.random) {
  const F = H.festival;
  if (!(dt > 0)) return null;
  if (!F.on) {
    if (festivalReady(F) || !(strength > 0)) return null;
    F.clock = Math.min(festivalWait(F), F.clock + dt);
    return festivalReady(F) ? 'ready' : null;
  }
  if (F.open) { F.open.elapsed = Math.min(3600, F.open.elapsed + dt); return null; }
  F.rest += dt;
  if (F.rest < REST) return null;
  F.open = newEncounter(PROGRAM[F.step].kind, F.step, random);
  return 'opened';
}
function hitFestival(H, strength) {
  const r = hitOpen(H.festival.open);
  if (r && r.result != null) r.event = resolve(H, r.result, strength);
  return r;
}
function answerFestival(H, index, strength) {
  const r = answerOpen(H.festival.open, index);
  if (r?.correct) r.event = resolve(H, r.result, strength);
  return r;
}
// Auto finishes the challenge at hand, or the whole Festival. Notes and results already earned still count.
function autoFestival(H, strength, whole = false) {
  const F = H.festival;
  if (whole && !F.on && !beginFestival(H, strength)) return null;
  if (!F.on || (!whole && !F.open)) return null;
  let event;
  do event = resolve(H, F.open ? autoOpen(F.open) : AUTO_QUALITY, strength); while (whole && event !== 'complete');
  return event;
}
function normalizeFestival(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}, F = freshFestival();
  const unit = q => Number.isFinite(q) && q >= 0 && q <= 1;
  F.held = Number.isFinite(+r.held) ? Math.max(0, Math.floor(+r.held)) : 0;
  F.clock = Number.isFinite(+r.clock) ? Math.min(festivalWait(F), Math.max(0, +r.clock)) : 0;
  if (r.last && unit(r.last.quality) && Number.isFinite(r.last.gain)) F.last = { quality: r.last.quality, gain: Math.max(0, r.last.gain) };
  if (r.on === true && festivalReady(F)) {
    F.on = true;
    F.results = Array.isArray(r.results) ? r.results.filter(unit).slice(0, PROGRAM.length - 1) : [];
    F.step = F.results.length;
    // An unreadable challenge simply opens again.
    F.open = validOpen(r.open, F.step, PROGRAM[F.step]);
    F.rest = REST;
  }
  return F;
}

export { FIRST_WAIT, NEXT_WAIT, PROGRAM, freshFestival, festivalReady, festivalLeft, festivalRenown, beginFestival, tickFestival,
  hitFestival, answerFestival, autoFestival, normalizeFestival };
