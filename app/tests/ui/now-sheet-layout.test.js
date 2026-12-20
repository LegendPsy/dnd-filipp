// «Действует сейчас» (Алексей 2026-12-20, снимок с iPhone): кнопки «Прекратить» и «Мастер просит спасбросок» налезали
// на название и подпись строки с концентрацией. Название и подпись на всю ширину сверху, кнопки своим рядом ниже.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanLook } from '../helpers/sweep.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

for (const phone of PHONES.filter((p) => p.file === 'galaxy-s8' || p.file === 'iphone-14')) {
  test(`«Действует сейчас»: кнопки строки ниже названия и подписи, на них не лежат — ${phone.name}`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=conc&tab=fight');
    assert.equal(await waitReady(page), '1');
    await page.locator('.ft-now').first().click();
    const card = page.locator('.drawer .ft-act').filter({ has: page.locator('.ft-chip', { hasText: 'Прекратить' }) }).first();
    await card.waitFor();
    const m = await card.evaluate((c) => {
      const t = /** @type {Element} */ (c.querySelector('.ft-act-t')).getBoundingClientRect();
      const w = c.getBoundingClientRect();
      const chips = [...c.querySelectorAll('.ft-chip')].map((x) => x.getBoundingClientRect());
      return { tw: t.width, cw: w.width, tb: t.bottom, tops: chips.map((r) => r.top), h: chips.map((r) => r.height), right: chips.map((r) => r.right), cr: w.right };
    });
    assert.ok(m.tw >= m.cw - 1, `название и подпись на всю ширину (${m.tw} из ${m.cw})`);
    for (const top of m.tops) assert.ok(top >= m.tb - 1, 'кнопка ниже подписи');
    for (const h of m.h) assert.ok(h >= 44, `кнопка не ниже 44 (${h})`);
    for (const r of m.right) assert.ok(r <= m.cr + 1, 'кнопка не вылезла за строку');
    const bad = (await page.evaluate(scanLook)).filter((x) => x.kind === 'overlap');
    assert.deepEqual(bad, [], 'блоки наехали друг на друга');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
