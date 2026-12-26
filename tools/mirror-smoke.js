// The Mirror in the real page: setting out from a finished save, the climb, the Answer, the Voice at home, reload, and the preview.
const assert = require('node:assert/strict');
const { loadPlaywright } = require('./browser');
const { serve } = require('./serve');
const { version } = require('../package.json');
const KEY = 'geode-choir-v1', SHOTS = process.env.SHOTS;
const finished = { ver: version, seenVer: version, hum: 1, hearts: 5, depth: 6, world: 'sea', tab: 'deep', lore: { prologue: 1, finale: 1 }, finale: 1, saved: 0, sea: { unlocked: true, soundings: 36, fathoms: 10 } };
(async () => {
  const { chromium } = loadPlaywright(), server = await serve(); let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--no-sandbox'] });
    await Promise.all([1280, 390].map(async width => {
      const context = await browser.newContext({ viewport: { width, height: 844 } }), page = await context.newPage(), errors = [];
      page.on('pageerror', e => errors.push(String(e)));
      await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
      await page.addInitScript(({ key, save, preview }) => {
        window.requestAnimationFrame = () => 0;
        window.__geodeSimulation = { fast: false, items: [], mountain: sessionStorage.getItem('preview') === '1' };
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ ...save, saved: Date.now() }));
      }, { key: KEY, save: finished });
      const load = async () => { await page.goto(server.url); await page.waitForFunction(() => !!window.__geodeSimulation?.api); await page.evaluate(() => { const a = window.__geodeSimulation.api; if (a.sceneOpen) a.endScene(); a.setTab('deep'); a.updateUI(); }); };
      const run = s => page.evaluate(s => { const a = window.__geodeSimulation.api; for (let t = 0; t < s; t += .05) a.trekUI.tick(.05); }, s);
      const trek = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__geodeSimulation.api.trekUI.trek)));
      const click = async (x, y) => { const b = await page.locator('#trekCv').boundingBox(), k = b.width / 800; await page.mouse.click(b.x + (x + 400) * k, b.y + (y + 280) * k); };
      const dragTo = async (a, b) => { const r = await page.locator('#trekCv').boundingBox(), k = r.width / 800, at = p => [r.x + (p[0] + 400) * k, r.y + (p[1] + 280) * k]; await page.mouse.move(...at(a)); await page.mouse.down(); await page.mouse.move(...at(b), { steps: 5 }); await page.mouse.up(); };
      const shot = async name => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-${width}.png` }); };
      await load();
      if (await page.locator('#mnote').isVisible()) await page.locator('#mnoteBtn').click();
      const seaBefore = await page.evaluate(() => JSON.stringify(window.__geodeSimulation.api.serialize().sea.bells));
      await page.locator('#trekBtn').click();
      assert.equal(await page.locator('#trek').isVisible(), true);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

      for (let i = 0; i < 6; i++) { await click(-150, 90); await run(.3); }
      await run(4); assert((await trek()).mirror.life > 0, 'shouting pays');
      await page.evaluate(() => { window.__geodeSimulation.api.trekUI.trek.mirror.hum = 500; }); await run(.3);
      await page.locator('[data-trek="stone"]').click(); await page.locator('[data-trek="refrain"]').click();
      let t = await trek(); assert.equal(t.mirror.stones.length, 2); assert.equal(t.mirror.lv.refrain, 1);
      await dragTo([t.mirror.stones[1].x, t.mirror.stones[1].y], [t.mirror.stones[0].x, t.mirror.stones[0].y]);
      t = await trek(); assert.deepEqual([t.mirror.stones.length, t.mirror.stones[0].t], [1, 1], 'dropping on a twin fuses');
      for (let i = 0; i < 5; i++) await page.locator('[data-trek="stone"]').click();
      for (let i = 0; i < 3; i++) { await click(-150, 90); await run(.8); } await shot('climb');
      // The home game keeps playing underneath, and its keys do not reach it.
      const home = await page.evaluate(() => { const a = window.__geodeSimulation.api, age = a.S.age; for (let i = 0; i < 40; i++) a.frame(performance.now() + i * 50); return a.S.age - age; });
      assert(home > .5, `home stood still (${home})`);
      await page.keyboard.press('2'); assert.equal(await page.evaluate(() => window.__geodeSimulation.api.S.tab), 'deep');

      await page.evaluate(() => { window.__geodeSimulation.api.trekUI.trek.mirror.hum = 30000; }); await run(.3);
      await page.locator('[data-trek="answer"]').click(); assert.equal((await trek()).mirror.phase, 'answer');
      await click(-200, 0); await run(10); t = await trek(); assert.equal(t.mirror.answer.tries, 1); assert.equal(await page.locator('[data-trek="finish"]').count(), 0);
      await shot('miss');
      const spots = [[122, -83], [210, 137], [-93, -15]];
      await dragTo([t.mirror.answer.stones[2].x, t.mirror.answer.stones[2].y], [0, -170]);
      for (const i of [3, 4, 2]) { const s = (await trek()).mirror.answer.stones[i]; await dragTo([s.x, s.y], spots[i - 2]); }
      await click(-334, 41); await run(10); t = await trek();
      assert(t.mirror.answer.solved, await page.locator('.trek-say').innerText()); await shot('solved');
      await page.locator('[data-trek="finish"]').click(); t = await trek(); assert.equal(t.carry, 'mirror'); assert(t.voices.mirror.best > .7);
      await shot('done');
      await page.keyboard.press('Escape'); assert.equal(await page.locator('#trek').isHidden(), true);
      assert.equal(await page.evaluate(() => JSON.stringify(window.__geodeSimulation.api.serialize().sea.bells)), seaBefore, 'home untouched');
      await load(); assert.equal((await trek()).carry, 'mirror'); assert.match(await page.locator('#trekNote').innerText(), /given you its Voice/);
      await page.locator('#trekCarry').click(); assert.equal((await trek()).carry, null);

      // What the Voice is worth at home: the same cave and the same seeded shouts, with and without it.
      if (width === 1280) {
        const worth = await page.evaluate(() => {
          const a = window.__geodeSimulation.api, S = a.S; a.setWorld('cave'); let now = performance.now(); const out = [];
          for (const carry of [null, 'mirror']) {
            let sum = 0;
            for (let k = 0; k < 8; k++) {
              let q = k + 1; const real = Math.random; Math.random = () => { q = q + 0x6D2B79F5 | 0; let t = Math.imul(q ^ q >>> 15, 1 | q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
              S.crystals = Array.from({ length: 8 }, (_, i) => ({ t: 1, x: .55 * Math.cos(i * 2.4 + k), y: .5 * Math.sin(i * 2.4 + k) })); a.afterStateChange(); S.trek.carry = carry; S.age = 0; const was = S.total;
              for (let f = 0; f < 1200; f++) { if (f < 800 && f % 10 === 0) { const p = a.randomInside(); a.tap(p.x, p.y, null); } a.frame(now += 50); }
              sum += S.total - was; Math.random = real;
            }
            out.push(sum);
          }
          return out[1] / out[0];
        });
        console.log(`Mirror Voice at home: ${worth.toFixed(2)}x hum`);
        assert(worth > .9 && worth < 1.6, `unexpected Voice strength ${worth}`);
      }
      // The preview opens on any save and leaves it alone.
      await page.evaluate(() => sessionStorage.setItem('preview', '1')); await page.reload(); await page.waitForFunction(() => window.__geodeSimulation?.api?.trekUI.open);
      for (let i = 0; i < 6; i++) { await click(-150, 90); await run(.8); } await run(3); assert((await trek()).mirror.life > 0);
      assert.equal(await page.evaluate(() => window.__geodeSimulation.api.S.trek.mirror.phase), 'done');
      await page.keyboard.press('Escape'); assert.equal(await page.evaluate(() => window.__geodeSimulation.api.trekUI.open), false);
      assert.deepEqual(errors, []); await context.close();
    }));
    console.log('Mirror smoke passed.');
  } finally { await browser?.close(); await server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
