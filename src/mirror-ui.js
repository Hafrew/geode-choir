import { WORLD, STEP, STONES, MAX_STONES, SHOUT_GAP, ANSWER_COST, UPGRADES, PHRASE, SIMPLE, rho, inside, opposite, freeSpot, freshMirror, freshTrek,
  stoneCost, upgradeCost, buyStone, buyUpgrade, fuseStones, shout, stepClimb, canOpenAnswer, openAnswer, newTake, stepTake, judge, recordTake, finishMirror } from './mirror.js';

// The Mirror's screen. It owns its canvas, echoes and clock; the rules and the save shape live in mirror.js.
const PITCH = [196, 246.94, 293.66, 329.63, 392];
const NUM = ['#ffcf86', '#8ff2e6', '#d6a8ff', '#ff9f8f', '#9fc2ff'];
const LAW = 'The Law here: a wall hands your echo to the wall opposite. Until an echo has crossed, it rings faintly.';

export function createMirrorUI({ state, preview, blocked, save, fmt, play, wake, closed }) {
  const $ = id => document.getElementById(id);
  const root = $('trek'), cv = $('trekCv'), side = $('trekSide'), ctx = cv.getContext('2d');
  // A preview (?mountain=mirror) never touches the save: it runs on its own throwaway record.
  const trial = preview ? freshTrek() : null;
  const trek = () => trial || state().trek;
  const store = () => { if (!trial) save(); };
  let open = false, echoes = [], take = null, shown = null, drag = null, acc = 0, clock = 0, lastShout = -1, uiT = 0, saveT = 0, scale = 1, outline = null, say = '', built = '', rate = 0, life0 = 0;
  const flashes = [], songs = [];

  const M = () => trek().mirror;
  const stones = () => M().phase === 'climb' ? M().stones : M().answer.stones;
  const pitchOf = o => 196 * Math.pow(2, Math.round((1 - o.y / WORLD.ry) * 5) / 6) * (1 + o.t * 0.5);

  function show() {
    if (!M()) { trek().mirror = freshMirror(); store(); }
    open = true; root.hidden = false; say = ''; built = ''; shown = null; life0 = M().life; rate = 0;
    resize(); render(); $('trekClose').focus();
  }
  function hide() { if (!open) return; open = false; root.hidden = true; drag = null; take = null; songs.length = 0; store(); closed(); }
  $('trekClose').addEventListener('click', hide);

  function resize() {
    if (!open) return;
    const box = cv.parentElement.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    scale = Math.max(0.1, Math.min(box.width / WORLD.w, box.height / WORLD.h));
    const w = WORLD.w * scale, h = WORLD.h * scale;
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    outline = new Path2D();
    for (let i = 0; i <= 260; i++) { const t = i / 260 * Math.PI * 2, r = rho(t); outline[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r * WORLD.rx, Math.sin(t) * r * WORLD.ry); }
  }
  new ResizeObserver(resize).observe(cv.parentElement);

  // ---------- input ----------
  const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale - WORLD.w / 2, y: (e.clientY - r.top) / scale - WORLD.h / 2 }; };
  cv.addEventListener('pointerdown', e => {
    wake();
    if (!open || M().phase === 'done' || take) return;
    const p = at(e), reach = Math.max(6, 14 / scale);
    const o = [...stones()].reverse().find(o => Math.hypot(o.x - p.x, o.y - p.y) < o.r + reach);
    if (o) { drag = { o, x: o.x, y: o.y, sx: p.x, sy: p.y, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} return; }
    call(p.x, p.y);
  });
  cv.addEventListener('pointermove', e => {
    if (!drag || drag.o.fixed) return;
    const p = at(e);
    if (!drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) * scale > 5) { drag.moved = true; shown = null; }
    if (drag.moved) { drag.o.x = p.x; drag.o.y = p.y; }
  });
  const drop = cancel => {
    if (!drag) return;
    const d = drag, o = d.o; drag = null;
    if (!d.moved) { if (!cancel) call(d.sx, d.sy); return; }
    const twin = !cancel && M().phase === 'climb' && M().stones.find(b => b !== o && b.t === o.t && Math.hypot(b.x - o.x, b.y - o.y) < b.r * 1.6);
    if (twin && fuseStones(M(), o, twin)) flash(twin, 1);
    else if (cancel || !freeSpot(stones(), o.x, o.y, o.r, o)) { o.x = d.x; o.y = d.y; }
    store(); render();
  };
  cv.addEventListener('pointerup', () => drop(false));
  cv.addEventListener('pointercancel', () => drop(true));

  function call(x, y) {
    if (clock - lastShout < SHOUT_GAP || !inside(x, y, 2)) return;
    if (M().phase === 'climb') { lastShout = clock; shout(M(), echoes, x, y); flashes.push({ x, y, r: 5, life: 1 }); }
    else if (M().phase === 'answer' && !take) {
      if (stones().some(o => Math.hypot(o.x - x, o.y - y) < o.r + 3)) { say = 'Shout from open air, not from inside a stone.'; render(); return; }
      lastShout = clock; shown = null; take = newTake(stones(), x, y); say = 'Listening…'; songs.length = 0; render();
    }
  }
  function key(e) {
    if (e.key === 'Escape') { e.preventDefault(); hide(); return; }
    if (e.key === ' ' && e.target.tagName !== 'BUTTON' && !e.repeat && !take) { e.preventDefault(); wake(); const q = M().last || { x: -150, y: 60 }; if (M().phase === 'climb') call(q.x, q.y); }
    if (e.key === 'Tab') {
      const f = [...root.querySelectorAll('button:not([disabled])')], i = f.indexOf(document.activeElement);
      if (f.length && (i < 0 || (e.shiftKey ? i === 0 : i === f.length - 1))) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  }
  side.addEventListener('click', e => {
    const b = e.target.closest('button[data-trek]'); if (!b) return;
    wake();
    const m = M(), a = b.dataset.trek; let ok = true;
    if (a === 'stone') {
      ok = false;
      for (let i = 0; i < 300 && !ok; i++) { const x = (Math.random() - .5) * WORLD.w, y = (Math.random() - .5) * WORLD.h; if (freeSpot(m.stones, x, y, STONES[0].r)) { ok = buyStone(m, x, y); if (!ok) break; flash(m.stones.at(-1), 1); } }
    } else if (UPGRADES[a]) ok = buyUpgrade(m, a);
    else if (a === 'answer') { ok = openAnswer(m); if (ok) { echoes = []; say = 'Drag stones 3, 4 and 5 into place, then tap open air to shout.'; hear(); } }
    else if (a === 'hear') hear();
    else if (a === 'finish' || a === 'simple') { if (take) return; ok = finishMirror(trek(), a === 'simple'); if (ok) { shown = null; PITCH.forEach((f, i) => songs.push({ t: i * .14, f, n: i })); } }
    else if (a === 'again') { trek().mirror = freshMirror(); echoes = []; shown = null; life0 = 0; say = ''; }
    else if (a === 'home') { hide(); return; }
    if (!ok) return;
    store(); render();
    (side.querySelector(`[data-trek="${a}"]`) || side.querySelector('button'))?.focus();
  });
  const hear = () => { songs.length = 0; PHRASE.beats.forEach((t, i) => songs.push({ t: t + 0.15, f: PITCH[PHRASE.notes[i]], n: i })); };
  const flash = (o, life) => { o.lit = life; };

  // ---------- the clock ----------
  function tick(dt) {
    if (!open || blocked()) return;
    clock += dt; acc = Math.min(0.1, acc + dt);
    const m = M();
    while (acc >= STEP) {
      acc -= STEP;
      if (m.phase === 'climb') stepClimb(m, echoes, STEP, { onRing: (o, p) => { flash(o, p.crossed ? 1 : 0.35); if (clock - (o.sung ?? -1) > 0.14) { o.sung = clock; play(pitchOf(o), 0.05 * (p.crossed ? 1 : 0.35) * p.e + 0.004, 1.5, 2.76); } } });
      else if (take) { stepTake(take, { onRing: n => { flash(take.stones[n], 1); play(PITCH[PHRASE.notes[n]], 0.09, 1.8, 2); } }); if (take.done) { settle(); break; } }
    }
    for (let i = songs.length - 1; i >= 0; i--) if ((songs[i].t -= dt) <= 0) { const q = songs[i]; songs.splice(i, 1); play(q.f, 0.09, 1.6, 2); if (m.phase === 'answer') flash(m.answer.stones[q.n], 1); }
    for (const o of stones()) o.lit = Math.max(0, (o.lit || 0) - dt * 2.5);
    for (let i = flashes.length - 1; i >= 0; i--) { flashes[i].life -= dt * 1.6; flashes[i].r += dt * 60; if (flashes[i].life <= 0) flashes.splice(i, 1); }
    uiT += dt; if (uiT > 0.25) { rate = rate * 0.8 + 0.2 * (m.life - life0) / uiT; life0 = m.life; uiT = 0; if (m.phase === 'climb') render(); }
    saveT += dt; if (saveT > 10) { saveT = 0; store(); }
    draw();
  }
  function settle() {
    const r = judge(take.rung), miss = take.rung.findIndex(t => t == null);
    recordTake(M(), r); shown = { take, r }; take = null;
    if (miss >= 0) say = `Stone ${miss + 1} never rang. Another stone may be standing in its way.`;
    else if (!r.ok) { const i = r.order.findIndex((n, k) => n !== k); say = `Stone ${r.order[i] + 1} rang where stone ${i + 1} should have. The lines show how each stone was reached.`; }
    else {
      const worst = r.off.indexOf(Math.max(...r.off)) + 1, late = shown.take.rung[worst] - shown.take.rung[0] - PHRASE.beats[worst];
      say = `The mountain answers. Right order, ${Math.round(r.quality * 100)}% of the rhythm.${r.off[worst - 1] > 0.08 ? ` Stone ${worst + 1} was ${Math.abs(late).toFixed(1)} s ${late > 0 ? 'late' : 'early'}.` : ''}`;
    }
    store(); render();
  }

  // ---------- the side panel ----------
  const item = (id, name, lv, cost, text, can) => `<button type="button" class="item${can ? '' : ' poor'}" data-trek="${id}" aria-disabled="${!can}"><span class="nm">${name}${lv ? `<span class="lv">${lv}</span>` : ''}</span><span class="cs">${cost == null ? 'Full' : `${fmt(cost)} <small>hum</small>`}</span><span class="ds">${text}</span></button>`;
  function chart() {
    const W = 300, X = t => 24 + t / 4.4 * (W - 40), Y = n => 58 - n * 10;
    const dot = (t, i, y, cls) => `<g${cls}><circle cx="${X(t).toFixed(1)}" cy="${y}" r="8" fill="${NUM[i]}"/><text class="num" x="${X(t).toFixed(1)}" y="${y + 4}">${i + 1}</text></g>`;
    let s = `<text x="8" y="80">The mountain sang</text>` + PHRASE.beats.map((t, i) => dot(t, i, Y(PHRASE.notes[i]), '')).join('');
    if (shown) {
      const rung = shown.take.rung, first = Math.min(...rung.filter(t => t != null)), start = rung[0] ?? first;
      s += `<line x1="8" x2="${W - 8}" y1="90" y2="90" stroke="var(--line)"/><text x="8" y="142">You sang</text>`;
      rung.forEach((t, i) => { if (t != null) s += dot(Math.max(-0.2, Math.min(4.3, t - start)), i, 112 + (i % 2) * 6, ''); });
    }
    const desc = `The mountain rings stones 1 to 5 at ${PHRASE.beats.join(', ')} seconds.`;
    return `<svg class="trek-chart" viewBox="0 0 ${W} ${shown ? 150 : 88}" role="img" aria-label="${desc}">${s}</svg>`;
  }
  function render() {
    if (!open) return;
    const m = M(); let h = '';
    $('trekSub').textContent = (trial ? 'Preview: nothing here is saved. ' : '') + LAW;
    if (m.phase === 'climb') {
      const c = stoneCost(m), full = m.stones.length >= MAX_STONES;
      h = `<div class="trek-hum" id="trekHum"></div><p class="note" id="trekGoal"></p>`
        + `<button type="button" class="bigbtn${canOpenAnswer(m) ? '' : ' poor'}" data-trek="answer" aria-disabled="${!canOpenAnswer(m)}">Hear the mountain · ${fmt(ANSWER_COST)} hum</button>`
        + item('stone', 'Quartz', `${m.stones.length} / ${MAX_STONES}`, full ? null : c, full ? 'No room. Drag a stone onto its twin to fuse them.' : 'A new stone. Drag it anywhere; drop it on a twin to fuse.', !full && m.hum >= c)
        + Object.entries(UPGRADES).map(([k, u]) => { const c = upgradeCost(m, k); return item(k, u.name, m.lv[k] ? `Lv ${m.lv[k]}` : '', c, u.text, c != null && m.hum >= c); }).join('');
    } else if (m.phase === 'answer') {
      h = `<p>One shout must ring all five stones in this order, close to this rhythm. Stones 1 and 2 are part of the rock.</p>${chart()}`
        + `<p class="trek-say" role="status">${say}</p>`
        + `<button type="button" class="item" data-trek="hear"><span class="nm">Hear it again</span><span></span><span class="ds">${m.answer.tries} ${m.answer.tries === 1 ? 'try' : 'tries'}${m.answer.solved ? `, best rhythm ${Math.round(m.answer.best * 100)}%` : ''}</span></button>`
        + (m.answer.solved ? `<button type="button" class="bigbtn" data-trek="finish">Bring the Voice home</button><p class="note">Or keep shouting for a closer rhythm.</p>`
          : `<button type="button" class="item" data-trek="simple"><span class="nm">Give a simple Answer</span><span></span><span class="ds">Skip the puzzle. Same Voice, recorded at ${SIMPLE * 100}%.</span></button>`);
    } else {
      const v = trek().voices.mirror;
      h = `<p><b>The Mirror Voice is yours.</b></p><p class="note">In your own cave, echoes that reach the right wall now come back in from the left at full strength. Set it down or pick it up in the Deep tab.</p><p class="note">Rhythm ${Math.round(v.best * 100)}% · ${Math.max(1, Math.round(m.time / 60))} min climb</p>`
        + `<button type="button" class="bigbtn" data-trek="home">Go home</button><button type="button" class="item" data-trek="again"><span class="nm">Climb it again</span><span></span><span class="ds">Starts the Mirror over. You keep the Voice.</span></button>`;
    }
    // Rebuild only on a real change, so a button is never swapped out from under a press.
    if (h !== built) { const f = side.contains(document.activeElement) ? document.activeElement.dataset.trek : null; side.innerHTML = built = h; if (f) side.querySelector(`[data-trek="${f}"]`)?.focus(); }
    if (m.phase === 'climb') { $('trekHum').textContent = `${fmt(m.hum)} hum`; $('trekGoal').textContent = `${fmt(rate)} a second. Tap to shout. The ring marks the spot opposite your last one.`; }
  }

  // ---------- drawing ----------
  function draw() {
    const m = M(), k = cv.width / WORLD.w, light = document.documentElement.getAttribute('data-gc-theme') === 'light', ink = light ? '40,30,70' : '236,230,245';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(k, 0, 0, k, cv.width / 2, cv.height / 2);
    const g = ctx.createRadialGradient(0, 0, 20, 0, 0, WORLD.rx);
    g.addColorStop(0, light ? '#f7f8fc' : '#161a2b'); g.addColorStop(1, light ? '#dfe3ee' : '#0b0d17');
    ctx.fillStyle = g; ctx.fill(outline);
    ctx.lineWidth = 5; ctx.strokeStyle = light ? 'rgba(13,127,118,.18)' : 'rgba(143,242,230,.12)'; ctx.stroke(outline);
    ctx.lineWidth = 1.5; ctx.strokeStyle = light ? 'rgba(13,127,118,.6)' : 'rgba(143,242,230,.45)'; ctx.stroke(outline);
    const from = m.phase === 'climb' ? m.last : take || shown?.take;
    if (from) {
      const q = opposite(from); ctx.lineWidth = 1.2;
      ctx.strokeStyle = `rgba(${ink},.5)`; ctx.beginPath(); ctx.arc(from.x, from.y, 4, 0, 7); ctx.stroke();
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(q.x, q.y, 11, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    if (shown && !take) shown.take.paths.forEach((p, i) => {
      if (!p) return;
      ctx.strokeStyle = NUM[i]; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let j = 0; j + 3 < p.length; j += 4) { ctx.moveTo(p[j], p[j + 1]); ctx.lineTo(p[j + 2], p[j + 3]); }
      ctx.stroke(); ctx.globalAlpha = 1;
    });
    for (const f of flashes) { ctx.strokeStyle = `rgba(${ink},${0.5 * f.life})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.stroke(); }
    for (const p of take ? take.echoes : echoes) {
      ctx.fillStyle = p.crossed ? (light ? '#0d7f76' : '#8ff2e6') : `rgba(${ink},.8)`; ctx.globalAlpha = Math.min(1, 0.2 + p.e);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.crossed ? 2.2 : 1.6, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    stones().forEach((o, i) => {
      const numbered = m.phase !== 'climb', col = numbered ? NUM[i] : STONES[o.t].color;
      if (o.lit) { ctx.globalAlpha = o.lit * 0.45; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * (1.3 + o.lit * 0.6), 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      ctx.beginPath();
      for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3 - Math.PI / 2; ctx[j ? 'lineTo' : 'moveTo'](o.x + Math.cos(a) * o.r, o.y + Math.sin(a) * o.r); }
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      ctx.lineWidth = o.fixed ? 4 : 1.2; ctx.strokeStyle = o.fixed ? (light ? '#5f586e' : '#6b6382') : (light ? 'rgba(28,23,38,.5)' : 'rgba(255,255,255,.55)'); ctx.stroke();
      if (numbered) { ctx.fillStyle = '#15111c'; ctx.font = '700 17px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(i + 1, o.x, o.y + 1); }
    });
  }

  return { show, hide, tick, key, call, get open() { return open; }, get preview() { return !!trial; }, get trek() { return trek(); }, get take() { return take; }, get shown() { return shown; } };
}
