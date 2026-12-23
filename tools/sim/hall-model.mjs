// A greedy player in the Second Verse, to see how long the Hall's content lasts over several laps. Placeholder numbers.
// It buys engines that pay back within 10 minutes, then the cheapest Hall purchase. A lap ends when everything is bought or its hours run out.
// Usage: node tools/sim/hall-model.mjs [depth] [hearts] [soundings] [hours per lap] [first-lap echoes] [laps] [rush: 1 ends each lap as soon as allowed] [festival quality, 0.5 is Auto]
import { createState } from '../../src/state.js';
import { resetSecondVerse } from '../../src/progression.js';
import { advanceFoundations, buyEngine, buyUnlock, engineCost, foundationRate, echoGain, verseReady, ENGINE_MAX } from '../../src/foundations.js';
import { DISTRICTS, SONGS, LEVEL_MAX, districtCost, districtOpen, capacity, recruitCost, assigned, buildDistrict, recruit, assign, buySong, songOpen, choirStrength } from '../../src/hall.js';
import { tickFestival, festivalReady, festivalRenown, autoFestival } from '../../src/festival.js';
const [depth = 105, hearts = 5, soundings = 40, hours = 8, echoes = 104, laps = 3, rush = 0, quality = 0.5] = process.argv.slice(2).map(Number);
const STEP = 5, PAYBACK = 600;
const S0 = createState('1.11.0');
Object.assign(S0, { hearts, depth, finale: 1 }); S0.stats.maxDepth = depth; S0.sea.soundings = soundings; S0.chorus.done = 1; S0.chorus.results = [0.7];
let S = resetSecondVerse(S0, '1.11.0').state; S.verse.echoes = S.verse.echoesLife = echoes;
const fmtT = t => t == null ? '-' : t < 3600 ? (t / 60).toFixed(0) + ' min' : (t / 3600).toFixed(2) + ' h';

function playLap() {
  const H = S.verse.hall, F = S.verse.foundations, marks = {}, mark = (name, t) => { if (!(name in marks)) marks[name] = t; };
  for (const u of ['caveAuto', 'seaAuto', 'seaAuto', 'seaAuto', 'keepTime']) buyUnlock(S, u);
  let t = 0;
  for (; t < hours * 3600; t += STEP) {
    advanceFoundations(S, STEP);
    const strength = choirStrength(H);
    tickFestival(H, STEP, strength);
    if (festivalReady(H.festival) && autoFestival(H, strength, true)) H.renown += festivalRenown(strength, quality) - festivalRenown(strength, 0.5);
    for (let did = true, guard = 0; did && guard < 100; guard++) {
      did = false;
      for (const s of SONGS) if (songOpen(H, s.id) && buySong(S, s.id)) did = true;
      while (assigned(H) < H.singers) assign(S, H.parts.indexOf(Math.min(...H.parts)), 1);
      for (const k of ['cave', 'sea']) {
        const level = F.engine[k];
        if (level < ENGINE_MAX && engineCost(level) / (0.6 * foundationRate(S, k)) < PAYBACK && buyEngine(S, k)) did = true;
      }
      const options = DISTRICTS.filter(d => H.districts[d.id] < LEVEL_MAX && districtOpen(H, d.id))
        .map(d => { const c = districtCost(d.id, H.districts[d.id]); return { key: d.id, cost: c.stone + c.tide, run: () => buildDistrict(S, d.id) }; });
      if (H.singers < capacity(H)) { const c = recruitCost(H); options.push({ key: 'singer', cost: c.stone + c.tide, run: () => recruit(S) }); }
      for (const o of options.sort((a, b) => a.cost - b.cost)) if (o.run()) { did = true; mark(o.key, t); break; }
    }
    if (SONGS.every(x => H.songs[x.id])) mark('songs', t);
    if (DISTRICTS.every(d => H.districts[d.id] >= LEVEL_MAX)) mark('districts', t);
    if (rush ? verseReady(S) : 'songs' in marks && 'districts' in marks) break;
  }
  return { marks, t };
}
console.log(`start: depth ${depth}, ${hearts} Heartstones, ${soundings} soundings, ${echoes} Echoes${rush ? ', ending each lap as soon as allowed' : ''}, Festivals at ${Math.round(quality * 100)}%`);
console.log('lap | lifetime Echoes | first district | Hall district | all songs | districts full | lap length | singers | Festivals | Renown | payout | Echoes/min');
for (let lap = 1; lap <= laps; lap++) {
  const life = S.verse.echoesLife, { marks: m, t } = playLap(), gain = echoGain(S);
  const first = Math.min(...DISTRICTS.map(d => m[d.id] ?? Infinity));
  console.log([lap, life, fmtT(first === Infinity ? null : first), fmtT(m.hall), fmtT(m.songs), fmtT(m.districts), fmtT(t), S.verse.hall.singers, S.verse.hall.festival.held, S.verse.hall.renown, gain, (gain / Math.max(1, t / 60)).toFixed(1)].join(' | '));
  const next = resetSecondVerse(S, '1.11.0');
  if (!next) { console.log('the Hall district was never built, so the lap cannot end'); break; }
  S = next.state;
}
