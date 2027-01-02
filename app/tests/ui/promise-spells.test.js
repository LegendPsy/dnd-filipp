// Заклинания, которые обещали одно, а на экране делали другое (находки ОЩ-34…37 и «Условие» к ОЩ-8).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt } from '../helpers/live.js';
import { wizardHero } from '../helpers/wizards.js';
import { raceHero } from '../helpers/race-heroes.js';
import { featHero, one } from '../helpers/feat-heroes.js';

/** @typedef {import('playwright').Page} Page */
/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** Волшебник, у которого в книге и подготовлены эти заклинания. @param {string[]} high @returns {any} */
const mage = (high) => {
  /** @type {any} */ const h = wizardHero('school-of-abjuration');
  h.build.lv[17].picks = { ...h.build.lv[17].picks, 'wizard-spellbook': high };
  h.state.prep = { wizard: [...high, 'haste', 'fireball'] };
  return h;
};
/** Верхнее окно, где есть такая кнопка. @param {Page} page @param {string} re */
async function tap(page, re) {
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer, .app-notice) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  // без видеокарты кадр кубиков идёт по 0,2 секунды, и долгий бросок летит дольше девяти секунд: «Готово» ждёт, пока они лягут
  await any.first().waitFor({ timeout: 25000 }).catch(async () => assert.fail(`нет кнопки ${re}; на экране: ${(await seen(page)).slice(-500)}`));
  await ((await top.count()) ? top : any).last().click();
}
/** Открыть заклинание из правой шторки. @param {Page} page @param {string} n */
async function spell(page, n) {
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const tile = page.locator('.mg-layer .ft-card:visible').filter({ hasText: new RegExp([...n].join('\u00ad?')) }).first();
  await tile.evaluate((x) => x.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(350);
  await tile.click();
}
/** @param {Page} page */
const state = (page) => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.hero.state);
const seen = (/** @type {Page} */ page) => page.evaluate(() => /** @type {HTMLElement} */ (document.body).innerText.replace(/\u00ad/g, '').replace(/\s+/g, ' '));

test('«Условие»: без слов дальше не пускает, потом второе заклинание ждёт и срабатывает на вас', async () => {
  const { ctx, page, errors } = await openAt(browser, server, mage(['contingency', 'stoneskin']), 'fight');
  await spell(page, 'Условие');
  await tap(page, '^Использовать');
  await tap(page, '^VI круг');
  assert.match(await seen(page), /Сначала напишите, когда сработает второе заклинание/);
  await page.getByLabel('Когда сработает второе заклинание').fill('у меня 0 хитов');
  await tap(page, '^VI круг');
  await tap(page, '^Мастер разрешил без него');
  await tap(page, 'Ускорение');
  await page.waitForFunction(() => /«Ускорение» ждёт условия: у меня 0 хитов/.test(document.body.innerText));
  await page.locator('.drawer .drawer-close').last().click();
  await page.waitForTimeout(700);
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (m.isOpen) m.close(); });
  await page.waitForTimeout(500);
  await page.locator('.now-b, [class*="now"]:is(button)').filter({ hasText: 'Условие' }).first().click();
  await page.waitForFunction(() => /когда:\s*у меня 0 хитов/.test(document.body.innerText));
  await tap(page, '^Выпустить');
  await tap(page, '^Использовать');
  await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.ctx.hero.state.conc?.id === 'haste');
  assert.ok(!(await state(page)).act.some((/** @type {any} */ a) => a.id === 'contingency'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Драконоподобное превращение»: бросок дыхания виден, лист меняется после «Готово»', async () => {
  const { ctx, page, errors } = await openAt(browser, server, mage(['draconic-transformation', 'finger-of-death']), 'fight');
  await spell(page, 'Облик дракона');
  await tap(page, '^(Использовать|Бросить)');
  await tap(page, '^VII круг');
  await tap(page, '^Мастер разрешил');
  assert.ok(!(await state(page)).act?.length || !/Снять/.test(await seen(page)), 'лист не сменился, пока бросок на экране');
  await tap(page, '^Готово');
  await page.waitForFunction(() => /Снять/.test(document.body.innerText));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Слабоумие»: урон целиком и при успехе; «Сокрытие разума» и «Предвидение» спрашивают, на кого', async () => {
  for (const [id, n, lvl] of /** @type {[string, string, string][]} */ ([['feeblemind', 'Слабоумие', 'VIII'], ['mind-blank', 'Сокрытие разума', 'VIII'], ['foresight', 'Предвидение', 'IX']])) {
    const { ctx, page, errors } = await openAt(browser, server, mage([id, 'maze']), 'fight');
    await spell(page, n);
    await tap(page, '^(Использовать|Бросить|Выбрать)');
    if (id !== 'feeblemind') {
      await tap(page, `^${lvl} круг`);
      await tap(page, '^(На )?[Дд]руго');
      await page.waitForTimeout(900);
      assert.ok(!((await state(page)).act || []).some((/** @type {any} */ a) => a.id === id && a.opts?.self !== false), id);
    } else await page.waitForFunction(() => /Провалила\s—\s(\d+) урона.*Спаслась\s—\s\1 урона/s.test(document.body.innerText), null, { timeout: 12000 }).catch(async () => assert.fail((await seen(page)).slice(-600)));
    assert.deepEqual(errors, [], id);
    await ctx.close();
  }
});

test('«Круг силы»: в «Меня ранили» спасбросок от магии удался, урона нет; провален, весь', async () => {
  const h = mage(['circle-of-power', 'stoneskin']);
  const { ctx, page, errors } = await openAt(browser, server, h, 'fight');
  await page.evaluate(() => { const A = /** @type {any} */ (window).APP_SHEET; const r = A.ctx.play({ t: 'cast', spell: 'circle-of-power', slot: 5, opts: { self: true } }); if (r?.no) throw new Error(JSON.stringify(r.no)); A.redraw(); });
  await page.waitForTimeout(500);
  await page.locator('.vit-hp').click();
  await page.waitForSelector('.drawer-layer.is-open');
  await page.waitForTimeout(400);
  const hp = (await state(page)).hp.cur;
  await page.locator('.drawer .hp-pane input').first().fill('15');
  await tap(page, 'Урон от магии со спасброском «на половину»');
  await tap(page, '^Спасбросок удался');
  assert.match(await seen(page), /Круг силы: спасбросок удался, урона нет; провален, проходит весь/);
  assert.equal((await state(page)).hp.cur, hp);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('Умения рас и черт: «Действует сейчас» называет выбранное (ОЩ-18)', async () => {
  const ast = () => raceHero('astral-elf');
  /** @type {[any, string, any, RegExp][]} */
  const LIST = [
    [raceHero('dragonborn-chromatic', { picks: { 'chromatic-ancestry': 'red' } }), 'chromatic-warding', {}, /вид урона: огонь/i],
    [featHero(one('gift-of-the-chromatic-dragon')), 'chromatic-infusion', { type: 'cold' }, /выбрано: холод/i],
    [raceHero('eladrin-2022'), 'eladrin-season-2022', { way: 'winter' }, /выбрано: Зима/i],
    [ast(), 'astral-trance-skill', { way: 'arcana' }, /выбрано: Магия/i],
    [ast(), 'astral-trance-tool', { way: 'quarterstaff' }, /выбрано: Боевой посох/i],
  ];
  for (const [who, act, opts, re] of LIST) {
    const { ctx, page, errors } = await openAt(browser, server, who, 'fight');
    await page.evaluate(([a, o]) => { const A = /** @type {any} */ (window).APP_SHEET; const r = A.ctx.play({ t: 'use', act: a, opts: o }); if (r?.no) throw new Error(a + JSON.stringify(r.no)); A.redraw(); }, [act, opts]);
    await page.waitForTimeout(600);
    await page.locator('button:has(.ft-now-v), .ft-now').first().click();
    await page.waitForSelector('.drawer-layer.is-open');
    assert.match(await page.locator('.drawer').last().innerText(), re, act);
    assert.deepEqual(errors, [], act);
    await ctx.close();
  }
});
