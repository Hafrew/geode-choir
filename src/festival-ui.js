// The Festival card on the stage. Presentation only: every result comes from festival.js, and the challenge lives in the save.
import { PROGRAM, tickFestival, hitFestival, answerFestival, autoFestival } from './festival.js';
import { NOTES, replayClue, clueShown } from './chorus.js';
import { encounterBody, paintEncounter } from './chorus-ui.js';

export function createFestivalUI({ hall, strength, active, draw, changed, sound }) {
  const root = document.getElementById('festival');
  let key = '', last = '';
  root.addEventListener('click', e => {
    const button = e.target.closest('button[data-chorus]');
    if (!button || button.getAttribute('aria-disabled') === 'true' || !hall()) return;
    const H = hall(), F = H.festival, action = button.dataset.chorus;
    let event = null;
    if (action === 'auto' || action === 'autoAll') { event = autoFestival(H, strength(), action === 'autoAll'); last = ''; }
    else if (action === 'replay') { if (replayClue(F)) sound('clue', F.open.motif); }
    else if (action === 'answer') {
      const r = answerFestival(H, +button.dataset.index, strength());
      if (!r) return;
      last = r.correct ? '' : 'Not that one. Try another; the line still counts.';
      sound(r.correct ? 'resolve' : 'miss', r.correct ? r.result : 0);
      event = r.event || null;
    } else if (action === 'hit') {
      if (!active()) return;
      const r = hitFestival(H, strength());
      if (!r) return;
      last = r.event ? '' : `Note ${F.open ? F.open.notes.length : NOTES}: ${Math.round(r.quality * 100)}%`;
      sound('hit', r.quality);
      event = r.event || null;
    } else return;
    const focused = document.activeElement === button;
    changed(event);
    render();
    if (focused) (root.querySelector(`[data-chorus="${action}"]`) || root.querySelector('button[data-chorus]'))?.focus();
  });

  function render() {
    if (!draw()) return;
    const F = hall()?.festival, on = !!F?.on;
    if (root.hidden === on) root.hidden = !on;
    root.classList.toggle('open', on);
    if (!on) { if (key) { key = ''; last = ''; root.innerHTML = ''; } return; }
    const part = PROGRAM[F.step], open = F.open;
    const next = JSON.stringify([F.step, last, open && { ...open, elapsed: undefined, shown: clueShown(open) }]);
    if (next !== key) {
      key = next;
      const so = F.results.length ? ` So far ${Math.round(F.results.reduce((a, b) => a + b, 0) / F.results.length * 100)}%.` : '';
      root.innerHTML = `<header class="chorus-head"><b>The Festival</b><span>${part.name} · ${F.step + 1} of ${PROGRAM.length}</span></header><p>${part.prompt}</p>
        ${open ? encounterBody(open, 'Sound when the needle crosses the centre. You can wait for another pass.') : '<p class="note">The choir draws breath…</p>'}
        <p class="note" id="chorusTiming"></p><p class="note chorus-last" aria-live="polite">${last}</p>
        <div class="chorus-foot">${open ? '<button type="button" data-chorus="auto">Finish with Auto</button>' : ''}<button type="button" data-chorus="autoAll">Auto for the rest</button><span class="note">Auto gives an average result.${so}</span></div>`;
    }
    if (open) paintEncounter(root, open);
  }

  return {
    render,
    tick(dt) {
      const H = hall();
      if (H && active()) {
        const event = tickFestival(H, dt, strength());
        if (event === 'opened') { last = ''; const o = H.festival.open; sound('open', o.kind); if (o.kind === 'clue') sound('clue', o.motif); }
        if (event) changed(event);
      }
      render();
    },
  };
}
