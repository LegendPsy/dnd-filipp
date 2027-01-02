// «МАСТЕР РАЗРЕШИЛ» («Настройки», ui/gm.js): мастер даёт и забирает сверх книги (Алексей 2026-12-27).
//  — нажатие сразу видно на листе, дверь и разделы говорят, чем герой отличается от книги; снял всё — снова «по правилам»;
//  — навык идёт по кругу, оружие по одному прячется, когда разрешено целиком, своё название вписывается и находится;
//  — слова целые, нажимаемое не меньше 44, вбок ничего не уезжает; «Назад» ведёт туда, откуда пришли.
// Само ядро и его ловушки — tests/core/gm-allows.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, watchErrors } from '../helpers/browser.js';
import { startServer } from '../helpers/server.js';
import { PHONES } from '../helpers/phones.js';
import { openRight } from '../helpers/magic.js';
import { newHero } from '../helpers/new-hero.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { [server, browser] = await Promise.all([startServer(), launch()]); });
after(async () => { await browser?.close(); await server?.close(); });

const bard = () => newHero('bard', { sub: 'college-of-lore', race: 'human', name: 'Проба' });

/** Верхнее окно, уже выехавшее. */
const top = '.drawer.is-in:not(.is-behind)';

/** Дождаться окна, в котором есть sel: не «появилось», а «выехало и встало», на медленной машине это разные кадры. @param {import('playwright').Page} page @param {string} sel */
const stands = (page, sel) => page.waitForFunction(([t, x]) => {
  const d = document.querySelector(t);
  return !!d?.querySelector(x) && !d.getAnimations().some((a) => a.playState === 'running');
}, [top, sel]);

/** @param {any} options @param {any} [hero] */
async function open(options, hero = bard()) {
  const ctx = await browser.newContext({ ...options, serviceWorkers: 'block', reducedMotion: 'reduce' });
  ctx.setDefaultTimeout(8000);
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=char', { timeout: 30_000 }); // слабая машина GitHub открывает страницу и по 10 секунд
  await waitReady(page);
  await page.click('.hero-top .ft-gear');
  await page.click('.lr-door[data-door="gm"]');
  await stands(page, '.pk-row[data-gm]');
  return { ctx, page, errors };
}
/** @param {import('playwright').Page} page @param {string} p */
async function part(page, p) {
  await page.click(`${top} .pk-row[data-gm="${p}"]`);
  await stands(page, p === 'ab' ? '.pk-row[data-id]' : '.ft-card[data-id]');
}
/** Назад: к разделам или в «Настройки». @param {import('playwright').Page} page @param {string} [to] */
async function back(page, to = '.pk-row[data-gm]') {
  await page.click(`${top} .drawer-up`);
  await stands(page, to);
}
/** @param {import('playwright').Page} page @param {string} id */
const tile = (page, id) => page.locator(`${top} .ft-card[data-id="${id}"]`);
/** Что записано у героя. @param {import('playwright').Page} page @returns {Promise<any[]>} */
const now = (page) => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.build.gm);
/** Подписи раздела на главной странице окна. @param {import('playwright').Page} page @param {string} p */
const say = (page, p) => page.innerText(`${top} .pk-row[data-gm="${p}"]`);

test('разрешили и забрали: плитка, раздел и дверь говорят об этом; «Вернуть всё» возвращает книгу', async () => {
  const { ctx, page, errors } = await open(PHONES[2].options);
  assert.equal((await page.innerText(top)).match(/По правилам/g)?.length, 9, 'у нового героя всё по книге');
  assert.equal(await page.locator(`${top} .bg-drop`).count(), 0, 'возвращать нечего');

  await part(page, 'save');
  assert.match(await tile(page, 'cha').innerText(), /по правилам/);
  await tile(page, 'wis').click();
  assert.match(await tile(page, 'wis').innerText(), /мастер разрешил/);
  assert.equal(await tile(page, 'wis').getAttribute('aria-pressed'), 'true');
  await tile(page, 'cha').click();
  assert.match(await tile(page, 'cha').innerText(), /мастер забрал/);
  assert.equal(await tile(page, 'cha').getAttribute('aria-pressed'), 'false');
  await back(page);
  assert.match(await say(page, 'save'), /Разрешил: Мудрость\s+Забрал: Харизма/);

  await part(page, 'skill');
  const free = await page.locator(`${top} .ft-card[aria-pressed="false"]`).first().getAttribute('data-id') || '';
  for (const want of [/владеет · мастер разрешил/, /компетентность · мастер разрешил/, /^\S[^·]*$/]) {
    await tile(page, free).click();
    assert.match(await tile(page, free).evaluate((t) => /** @type {any} */ (t.querySelector('.ft-card-h')).dataset.all || 'пусто'), want);
  }
  await tile(page, free).click();
  await back(page);

  await part(page, 'ab');
  const str = page.locator(`${top} .pk-row[data-id="str"]`);
  await str.locator('.k-step').last().click();
  await str.locator('.k-step').last().click();
  assert.match(await str.innerText(), /по правилам \d+, мастер \+2/);
  const hp = page.locator(`${top} .pk-row[data-id="hp.max"]`);
  await hp.locator('.k-step').first().click();
  assert.match(await hp.innerText(), /мастер −1/);
  await back(page);
  assert.match(await say(page, 'ab'), /Прибавил: Сила \+2\s+Убавил: Хиты −1/);

  await back(page, '.lr-door');
  assert.match(await page.innerText('.lr-door[data-door="gm"]'), /5 отличий от правил/);
  await page.click('.lr-door[data-door="gm"]');
  await stands(page, '.pk-row[data-gm]');
  await page.click(`${top} .bg-drop`);
  await page.click('.app-notice .ask-yes');
  await page.waitForFunction(() => !/** @type {any} */ (globalThis).APP_SHEET.journal.hero.build.gm);
  assert.equal((await page.innerText(top)).match(/По правилам/g)?.length, 9);
  await back(page, '.lr-door');
  assert.match(await page.innerText('.lr-door[data-door="gm"]'), /Сейчас всё по правилам/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('оружие целиком и по одному, своё название инструмента, пометка в окне владений', async () => {
  const { ctx, page, errors } = await open(PHONES[1].options);
  await part(page, 'weapon');
  // бард: простое целиком, четыре вида воинского отдельно
  const fold = page.locator(`${top} .pk-fold`, { hasText: 'Воинское по одному' });
  assert.equal(await fold.count(), 1);
  assert.match(await tile(page, 'rapier').innerText(), /по правилам/);
  await tile(page, 'martial').click();
  await fold.waitFor({ state: 'detached' });
  await tile(page, 'martial').click();
  await fold.waitFor();
  await fold.click();
  await tile(page, 'whip').click();
  assert.match(await tile(page, 'whip').innerText(), /мастер разрешил/);
  await back(page);

  await part(page, 'tool');
  const add = page.locator(`${top} .go-add`), note = page.locator(`${top} .pt-note`);
  await add.click();
  assert.match(await note.innerText(), /Напишите название/);
  await page.fill(`${top} .fld:not(.fld-find)`, 'Колёсная лира');
  await add.click();
  await tile(page, 'Колёсная лира').waitFor();
  assert.match(await tile(page, 'Колёсная лира').innerText(), /мастер разрешил/);
  assert.ok(await tile(page, 'Колёсная лира').evaluate((t) => { const r = t.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), 'вписанное видно сразу');
  // название пишет игрок: любое остаётся словами, а не становится частью страницы
  for (const n of ['<b>Арфа</b>', 'constructor']) {
    await page.fill(`${top} .fld:not(.fld-find)`, n);
    await add.click();
    await page.waitForFunction(([t, id]) => [...document.querySelectorAll(`${t} .ft-card`)].some((b) => /** @type {HTMLElement} */ (b).dataset.id === id), [top, n]);
    const own = page.locator(`${top} .ft-card`, { hasText: n });
    assert.match(await own.innerText(), /мастер разрешил/);
    await own.click();
  }
  // то, что есть в книге, узнаётся по названию
  await page.fill(`${top} .fld:not(.fld-find)`, 'ВОРОВСКИЕ инструменты');
  await page.press(`${top} .fld:not(.fld-find)`, 'Enter');
  await page.waitForFunction((t) => /мастер разрешил/.test(document.querySelector(`${t} .ft-card[data-id="thieves-tools"]`)?.textContent || ''), top);
  assert.deepEqual((await now(page)).map((/** @type {any} */ g) => g.id), ['whip', 'Колёсная лира', 'thieves-tools']);
  await page.click(`${top} .drawer-close`);
  await page.waitForSelector(top, { state: 'detached' });

  // лист: окно владений называет решение мастера
  await page.locator('.num-t', { hasText: 'Инструменты' }).first().click();
  await page.waitForSelector(`${top} .gm-diff`);
  const text = await page.innerText(top);
  assert.match(text, /Колёсная лира/);
  assert.match(text, /Мастер решил иначе, чем в книге\. Разрешил: Колёсная лира, Воровские инструменты\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('забрали доспех, на котором держалась черта: герой цел, окно говорит о черте', async () => {
  const hero = newHero('cleric', { sub: 'life-domain', race: 'human' });
  hero.house = { opt: { feats: true } };
  hero.build.gain = [{ kind: 'feat', id: 'medium-armor-master' }];
  const { ctx, page, errors } = await open(PHONES[2].options, hero);
  await part(page, 'armor');
  assert.equal(await page.locator(`${top} .gm-lean p`).count(), 0);
  await tile(page, 'medium').click();
  assert.match(await page.innerText(`${top} .gm-lean`), /Черта «[^»a-z]+» требует того, чего у героя теперь нет/);
  await tile(page, 'medium').click();
  assert.equal(await page.locator(`${top} .gm-lean p`).count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

for (const [name, options] of /** @type {[string, any][]} */ ([
  ['самый узкий телефон', PHONES[0].options],
  ['планшет', { viewport: { width: 820, height: 1180 }, hasTouch: true }],
  ['компьютер', { viewport: { width: 1280, height: 800 } }],
])) {
  test(`все разделы целиком: ${name}`, async () => {
    const { ctx, page, errors } = await open(options);
    for (const p of ['', 'ab', 'save', 'skill', 'weapon', 'armor', 'tool', 'lang']) {
      if (p) await part(page, p);
      const bad = await page.evaluate((t) => {
        const d = /** @type {HTMLElement} */ (document.querySelector(t)), out = [];
        if (d.scrollWidth > d.clientWidth + 1) out.push('окно уезжает вбок');
        for (const b of d.querySelectorAll('button')) {
          const r = b.getBoundingClientRect();
          if (!r.width || b.closest('[hidden]')) continue;
          if (r.height < 43.5 || r.width < 43.5) out.push(`мало места пальцу: ${b.textContent} ${r.width}×${r.height}`);
        }
        for (const n of d.querySelectorAll('.ft-card-nm, .ft-card-h, .pk-row-t > *, .step-v')) {
          const e = /** @type {HTMLElement} */ (n);
          if (e.offsetWidth && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(`обрезано: ${e.textContent}`);
          if (/undefined|NaN|\[object|[a-z]{3,}/.test(e.textContent || '')) out.push(`чужое слово: ${e.textContent}`);
        }
        return out;
      }, top);
      assert.deepEqual(bad, [], `${name}, «${p || 'главная'}»`);
      if (p) await back(page);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('заклинания: нашли, дали — стоит среди своих, в разделе названо, в шторке и накладывается ячейкой', async () => {
  const { ctx, page, errors } = await open(PHONES[0].options, newHero('bard'));
  await part(page, 'spell');
  const find = page.locator(`${top} input`);
  await find.fill('туман');
  await tile(page, 'fog-cloud').click();
  assert.match(await tile(page, 'fog-cloud').innerText(), /мастер разрешил/);
  await find.fill('');
  assert.match(await page.locator(`${top} .pk-sec`).first().innerText(), /У героя[\s\S]*Туманное облако/);
  assert.deepEqual(await now(page), [{ k: 'spell', id: 'fog-cloud', v: 1, at: 1 }]);
  await back(page);
  assert.match(await say(page, 'spell'), /Разрешил: Туманное облако/);
  while (await page.locator('.drawer-layer.is-open').count()) { await page.keyboard.press('Escape'); await page.waitForTimeout(450); }
  await openRight(page);
  await page.locator('.mg-layer .ft-card[data-spell="fog-cloud"]').first().click();
  await page.locator(`${top} .k-deed, ${top} .go`).first().click();
  await page.locator('button:visible', { hasText: /^I круг/ }).last().click();
  await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.slots?.used?.[1] === 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('заклинания: у героя без ячеек окно говорит, что будет работать', async () => {
  const { ctx, page, errors } = await open(PHONES[0].options, newHero('fighter'));
  await part(page, 'spell');
  assert.match(await page.innerText(top), /Ячеек заклинаний у героя пока нет/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
