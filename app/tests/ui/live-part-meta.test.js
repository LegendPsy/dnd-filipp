// ЧАСТЬ «МЕТАМАГИЯ, ВОЗЗВАНИЯ, ВОЛНА ВАРВАРА» (engine/ui/live/parts/meta*.js, порция 5.1): таблица своих дел.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { testPart } from '../helpers/live-part.js';
import { openAt, past, play } from '../helpers/live.js';
import { metaHero, pactHero, waveHero } from '../helpers/meta.js';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import * as scenes from '../../engine/ui/live/parts/meta.js';
import * as mats from '../../engine/ui/live/parts/meta-mats.js';
import { BOOK, DEED, FORMS, META } from '../../engine/ui/live/parts/meta-rolls.js';

const use = (/** @type {string} */ act, /** @type {any} */ opts = undefined) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
const FILL = ['careful', 'distant', 'subtle', 'quickened'];
/** Чародейка с этой метамагией и заклинанием. @param {string} mm @param {string} [spell] */
const sorc = (mm, spell) => () => metaHero([mm, ...FILL.filter((x) => x !== mm).slice(0, 3)], spell ? [spell] : []);
/** @param {string} mm @param {string} spell @param {number} slot @param {any} [opts] */
const cast = (mm, spell, slot, opts) => ({ t: 'cast', spell, ...(slot ? { slot } : {}), meta: [mm], ...(opts ? { opts } : {}) });
const HEX = ['maddening-hex', 'relentless-hex', 'cloak-of-flies', 'one-with-shadows', 'ghostly-gaze', 'tomb-of-levistus'];
const other = { self: false }, cursed = [{ t: 'cast', spell: 'hex', slot: 5, opts: { way: 'str' } }];

/** Метамагия на плитке: какое заклинание. @type {[string, string, number, any?][]} */
const MM = [['careful', 'web', 2], ['heightened', 'web', 2], ['distant', 'haste', 3, other], ['extended', 'haste', 3, other], ['quickened', 'haste', 3, other], ['subtle', 'invisibility', 2, other], ['twinned', 'invisibility', 2, other]];
/** Воззвания и договоры: дело, договор, воззвания, что до него. @type {[string, string, string[], any[]?][]} */
const PACT = [
  ['pact-weapon', 'pact-of-the-blade', ['eldritch-smite']], ['gaze-of-two-minds', 'pact-of-the-chain', ['gaze-of-two-minds']], ['one-with-shadows', 'pact-of-the-chain', HEX],
  ['cloak-of-flies', 'pact-of-the-chain', HEX], ['maddening-hex', 'pact-of-the-chain', HEX, cursed], ['relentless-hex', 'pact-of-the-chain', HEX, cursed], ['tomb-of-levistus', 'pact-of-the-chain', HEX],
  ['bond-of-the-talisman', 'pact-of-the-talisman', ['bond-of-the-talisman']], ['rebuke-of-the-talisman', 'pact-of-the-talisman', ['rebuke-of-the-talisman']],
  ['gift-of-the-protectors', 'pact-of-the-tome', ['gift-of-the-protectors']], ['chain-master-shield', 'pact-of-the-chain', ['investment-of-the-chain-master']], ['ghostly-gaze', 'pact-of-the-chain', HEX],
];
/** Дела, которых на «Бое» нет: играют в правой шторке. */
const SIDE = ['tomb-of-levistus', 'rebuke-of-the-talisman', 'gift-of-the-protectors', 'chain-master-shield'];
const TILES = PACT.filter(([id]) => !SIDE.includes(id));

testPart({
  name: 'метамагия и воззвания', mats,
  uses: [
    ...MM.map(([mm, spell, slot, opts]) => /** @type {any} */ ([`mm-${mm}`, [['web', 'haste', 'invisibility'].includes(spell) ? 'ties.focus' : 'tile.deed', sorc(mm, spell), 'fight', [], [cast(mm, spell, slot, opts)]]])),
    ...TILES.map(([id, boon, inv, set = []]) => /** @type {any} */ ([id, [id === 'ghostly-gaze' ? 'ties.focus' : 'tile.deed', () => pactHero(boon, inv), 'fight', set, [use(id, id === 'pact-weapon' ? { uid: 'longsword' } : undefined)]]])),
    ['magic-awareness', ['tile.deed', () => waveHero(''), 'fight', [], [use('magic-awareness')]]],
  ],
  scenes: { WAYS: Object.fromEntries([...Object.keys(scenes.WAYS), ...Object.keys(scenes.HOLDS)].filter((id) => ![...SIDE, 'bolstering-magic-slot'].includes(id)).map((id) => [id, /** @type {any} */ (scenes.WAYS)[id]])) },
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** Записывать, какой рисунок взяло окно броска и какая сцена сыграла. @param {import('playwright').Page} page @param {number} [face] одно число на все кубики */
const watch = (page, face = 0) => page.evaluate(async (F) => {
  const w = /** @type {any} */ (window), P = await import(new URL('../../engine/ui/live/parts/rolls.js', location.href).href);
  w.SEEN = [];
  for (const [kind, all] of [['meta', P.PART_META], ['form', P.PART_FORMS]]) for (const [id, f] of Object.entries(all)) all[id] = (/** @type {any[]} */ ...a) => { w.SEEN.push(`${kind}:${id}`); return /** @type {any} */ (f)(...a); };
  // кубики падают ровно: единица на к20 увела бы в промах
  let k = 0; const real = crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = F || 10 + (k++ % 7); return a; };
  const tick = () => {
    const fx = document.querySelector('.live-fx'), n = fx?.classList.contains('is-panel') ? 'шторка' : fx && /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset.live;
    if (n && w.SEEN.at(-1) !== n) w.SEEN.push(n);
    requestAnimationFrame(tick);
  };
  tick();
}, face);
/** Довести открытое дело до конца кнопками, как игрок. @param {import('playwright').Page} page @param {number} [max] @returns {Promise<string[]>} */
async function finish(page, max = 45) {
  for (let i = 0, quiet = 0; i < max && quiet < 6; i++) {
    await page.waitForTimeout(300);
    const got = await page.evaluate(() => {
      const btns = /** @type {HTMLButtonElement[]} */ ([...document.querySelectorAll('.sheet button')]).filter((n) => { const r = n.getBoundingClientRect(); return !n.disabled && r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1 && n.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
      // слова для мастера держат окно открытым: их прочли и закрыли крестиком
      const x = document.querySelector('.drawer-layer.is-open [data-more]') && document.querySelector('.drawer-layer.is-open .drawer-close')?.getBoundingClientRect();
      if (x) return { x: x.x + x.width / 2, y: x.y + x.height / 2 };
      for (const s of ['Попал', 'Готово', 'Бросить', 'Другого', 'Использовать', 'Выбрать, на кого']) { const n = btns.find((x) => (x.textContent || '').trim().replace(/\u00ad/g, '').startsWith(s)); if (n) { const r = n.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; } }
      return { open: [...document.querySelectorAll('.app-notice:not(.is-off), .r2-layer:not([hidden]), .drawer-layer:not([hidden])')].filter((n) => n.getClientRects().length).length };
    });
    if (got.x !== undefined && got.y !== undefined) { quiet = 0; await page.mouse.click(got.x, got.y); } else quiet = got.open ? 0 : quiet + 1;
  }
  return page.evaluate(() => /** @type {any} */ (window).SEEN);
}
/** @type {[string, any][]} */
const PLACES = [['телефон', {}], ['компьютер', { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false }]];

/** Метамагия у кубиков: чем бросаем. @type {[string, string, number, any?][]} */
const DICE = [['careful', 'fireball', 3], ['heightened', 'fireball', 3], ['quickened', 'fireball', 3], ['subtle', 'fireball', 3], ['transmuted', 'fireball', 3, { to: 'cold' }], ['distant', 'fire-bolt', 0], ['twinned', 'fire-bolt', 0], ['extended', 'witch-bolt', 1]];
/** Бросок и что после него: дело, герой, что делает, что должно сыграть. @type {[string, () => any, any[], RegExp][]} */
const WAVE = [
  ['barbarian-wild-surge', () => waveHero(''), [use('barbarian-wild-surge')], /wild\.surge/],
  ['unstable-backlash', () => waveHero('barb-surge-7'), [use('unstable-backlash')], /wild\.surge/],
  ['bolstering-magic-slot', () => waveHero(''), [use('bolstering-magic-slot')], /tile\.deed/],
  ['barb-surge-3', () => waveHero('barb-surge-3'), [use('barb-surge-3')], /form:meta-spirit/],
  ['barb-surge-8', () => waveHero('barb-surge-8'), [use('barb-surge-8')], /form:meta-beam/],
];

test('метамагия у кубиков: в таблице все рисунки, и такие приёмы в правилах есть', () => {
  const rules = makeRules(rules2014());
  assert.deepEqual(DICE.map((x) => x[0]).sort(), Object.keys(META).sort());
  assert.deepEqual(DEED.slice().sort(), ['barbarian-wild-surge', 'unstable-backlash']);
  for (const [id, forms] of Object.entries(BOOK)) { assert.ok(rules.acts.get(id), id); for (const f of forms) assert.ok(/** @type {any} */ (FORMS)[f], f); }
});

for (const [where, size] of PLACES) {
  test(`метамагия у кубиков, ${where}: рисунок приёма играет вместе с броском`, async () => {
    const bad = /** @type {string[]} */ ([]);
    await Promise.all([0, 1].map(async (k) => {
      for (const [mm, spell, slot, opts] of DICE.filter((_, i) => i % 2 === k)) {
        const { ctx, page, errors } = await openAt(browser, server, sorc(mm, slot ? spell : '')(), 'fight&roll=auto', size);
        await watch(page); await play(page, [cast(mm, spell, slot, opts)]);
        const seen = await finish(page);
        if (!seen.includes(`meta:${mm}`) || errors.length) bad.push(`${mm}: ${seen.join(', ') || 'тишина'} ${errors.join('; ')}`);
        await ctx.close();
      }
    }));
    assert.deepEqual(bad, []);
  });
  test(`волна варвара, ${where}: бросок и то, что после него`, async () => {
    const bad = /** @type {string[]} */ ([]);
    for (const [id, who, act, need] of WAVE) {
      const { ctx, page, errors } = await openAt(browser, server, who(), 'fight&roll=auto', size);
      // 13 на к8 — шестёрка: защитные огни загораются сами
      await watch(page, id === 'barbarian-wild-surge' || id === 'unstable-backlash' ? 13 : 0); await play(page, act);
      const seen = await finish(page);
      if (!seen.some((x) => need.test(x)) || errors.length) bad.push(`${id}: ${seen.join(', ') || 'тишина'} ${errors.join('; ')}`);
      await ctx.close();
    }
    assert.deepEqual(bad, []);
  });
  test(`воззвания, ${where}: нажали в правой шторке, играет своя сцена`, async () => {
    const bad = /** @type {string[]} */ ([]);
    for (const [id, boon, inv, set = []] of PACT.filter((x) => SIDE.includes(x[0]))) {
      const { ctx, page, errors } = await openAt(browser, server, past(pactHero(boon, inv), set, id), 'fight&roll=auto', size);
      await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
      const n = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
      await n.evaluate((x) => x.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(400); await watch(page);
      // «Гробница Левистуса» отвечает на урон: сама не нажимается, её берут в окне «Меня ранили»
      if (id === 'tomb-of-levistus') { await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.magic.close()); await page.waitForTimeout(900); await play(page, [{ t: 'hp.damage', n: 30, type: 'slash', dodge: true, by: id }]); }
      else await n.click();
      const seen = await finish(page);
      if (!seen.some((x) => x === 'шторка' || x === 'tile.deed') || errors.length) bad.push(`${id}: ${seen.join(', ') || 'тишина'} ${errors.join('; ')}`);
      await ctx.close();
    }
    assert.deepEqual(bad, []);
  });
}

test('всплеск: материал исхода живёт под стеклом на полосе «Боя»', async () => {
  for (const row of ['barb-surge-4', 'barb-surge-5', 'barb-surge-6', 'barb-surge-7']) {
    const h = waveHero(row); h.state.act.push({ id: row, src: 'act', left: '1 min' });
    const { ctx, page, errors } = await openAt(browser, server, h, 'fight');
    assert.equal(await page.locator('.ps-bar.is-wild.is-lv').getAttribute('data-mat'), row);
    assert.equal(await page.locator('.ps-bar.is-wild > .lv-gl').count(), 1, row);
    assert.deepEqual(errors, [], row);
    await ctx.close();
  }
});

test('кубик к3: возврат ячейки не роняет окно броска', async () => {
  const { ctx, page, errors } = await openAt(browser, server, waveHero(''), 'fight&roll=auto');
  await play(page, [use('bolstering-magic-slot')]);
  await finish(page);
  assert.deepEqual(errors, []);
  await ctx.close();
});
