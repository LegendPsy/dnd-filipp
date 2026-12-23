// Обход экранов вне листа (Fable, 2026-12-19): главная, создание героя, «Уровень». Обход героев (sweep.test.js) смотрит
// только лист; на этих экранах жили кнопки ниже 44 точек («Начать заново», поиск), обрезанная подсказка поля кода и тупик:
// у волшебника 20 уровень упирался в пустое окно «выбери 2» без единого слова.
//  1. Главная: пустая, с открытым полем кода, с ошибкой кода — ничего не обрезано, всё под палец.
//  2. Создание героя: все шаги у четырёх классов (воин, жрец, монах, волшебник) под теми же сканерами.
//  3. «Уровень» у каждого из 13 классов берётся нажатиями до конца (уровень, где выбирают подкласс, и следующий);
//     окно нового уровня и его окна выбора под теми же сканерами.
//  4. Выбирать не из чего — окно говорит почему и что сделать.
//  5. Скорость меньше из-за тяжёлого доспеха — окно «Скорость» говорит почему.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, MIN_FONT, MIN_TAP } from '../helpers/touch.js';
import { scanLook, ALLOW } from '../helpers/sweep.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const PH = PHONES[0]; // Galaxy S8, 360 точек
const bundle = rules2014();
/** Не находка на этих экранах: то же, что в окнах, и номер сборки на главной. */
const OK = [...ALLOW, ['latin', /^div\.version$/, 'номер сборки на главной']];

/** Находки экрана. @param {import('playwright').Page} page @param {string} where @param {Map<string, string>} bad */
async function scan(page, where, bad) {
  for (const x of [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, { minFont: MIN_FONT, minTap: MIN_TAP })]) {
    if (OK.some(([k, re]) => k === x.kind && /** @type {RegExp} */ (re).test(x.sel))) continue;
    const k = `${x.kind} | ${x.sel}`;
    if (!bad.has(k)) bad.set(k, `${k}: «${x.text}» ${x.v} — ${where}`);
  }
  // подсказка в поле не должна обрезаться: её не дочитать
  for (const t of await page.evaluate(() => [...document.querySelectorAll('input[placeholder]')].filter((e) => e.getBoundingClientRect().width > 0 && !(/** @type {HTMLInputElement} */ (e)).value).map((e) => {
    const i = /** @type {HTMLInputElement} */ (e);
    const cs = getComputedStyle(i);
    const c = document.createElement('canvas').getContext('2d');
    if (!c) return '';
    c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const room = i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return c.measureText(i.placeholder).width > room + 1 ? i.placeholder : '';
  }).filter(Boolean))) bad.set('placeholder ' + t, `подсказка поля обрезана: «${t}» — ${where}`);
}

test('главная: пустая, поле кода, ошибка кода — ничего не обрезано, всё под палец', async () => {
  const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
  await ctx.route(/supabase\.co/, (r) => r.abort());
  const page = await ctx.newPage();
  /** @type {Map<string, string>} */
  const bad = new Map();
  await page.goto(server.appUrl);
  assert.equal(await waitReady(page), '1');
  await scan(page, 'главная пустая', bad);
  await page.locator('.home-ready').tap();
  await page.locator('.home-shelf.is-open').waitFor();
  await page.waitForTimeout(400);
  await scan(page, 'главная, шторка «Готовые герои»', bad);
  await page.locator('.home-open-go').tap();
  await page.locator('input').first().waitFor();
  await scan(page, 'главная, поле кода', bad);
  await page.locator('input').first().fill('абракадабра');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await scan(page, 'главная, неверный код', bad);
  assert.deepEqual([...bad.values()], []);
  await ctx.close();
});

for (const cls of ['fighter', 'cleric', 'monk', 'wizard']) {
  test(`создание героя: на каждом шаге ничего не обрезано, всё под палец — ${cls}`, { timeout: 180000 }, async () => {
    const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
    ctx.setDefaultTimeout(5000);
    const page = await ctx.newPage();
    /** @type {Map<string, string>} */
    const bad = new Map();
    await page.goto(server.appUrl + 'stand/create/?new=1');
    await waitReady(page);
    const kindOf = () => page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.mk-body')).dataset.kind);
    let k = 0;
    for (; k < 60; k++) {
      const kind = await kindOf();
      await scan(page, `создание, шаг ${k + 1} «${kind}»`, bad);
      if (kind === 'done') break;
      if (kind === 'class') await page.locator(`.mk-opt[data-id="${cls}"] .mk-pick`).click();
      else if (kind === 'text') await page.locator('.mk-input').fill('Проверочный Герой');
      for (let j = 0; j < 8 && await page.locator('.mk-next').isDisabled(); j++) await page.locator('.mk-opt:not(.is-off):not(.is-on) .mk-pick, .mk-scores button:not([disabled])').first().click();
      assert.equal(await page.locator('.mk-next').isDisabled(), false, `застряли на «${kind}»: ${await page.locator('.mk-todo').textContent()}`);
      // «!» первого варианта: окно описания под теми же сканерами
      const info = page.locator('.mk-opt .mk-more').first();
      if (k < 4 && await info.count()) {
        await info.click();
        await page.waitForTimeout(350);
        await scan(page, `создание, шаг ${k + 1} «${kind}», описание`, bad);
        await page.locator('.drawer-close').last().click();
        await page.waitForTimeout(250);
      }
      await page.locator('.mk-next').click();
    }
    assert.equal(await kindOf(), 'done', 'дошли до итога');
    assert.deepEqual([...bad.values()], []);
    await ctx.close();
  });
}

/**
 * Что нажать дальше, чтобы взять уровень: открытая кнопка «Взять N уровень», иначе первый ответ вопроса из строки
 * «что сделать», в окне выбора — первый свободный вариант, потом «Готово». Выполняется в странице, помечает деталь data-zz.
 * @param {string} last что нажимали в прошлый раз
 */
function nextStep(last) {
  const d = [...document.querySelectorAll('.drawer')].pop();
  if (!d) return { act: 'none', txt: 'шторка закрылась' };
  const vis = (/** @type {Element} */ e) => e.getBoundingClientRect().height > 0 && !e.closest('[hidden]');
  const mark = (/** @type {HTMLElement} */ e, /** @type {string} */ act) => { e.dataset.zz = '1'; return { act, txt: '' }; };
  document.querySelectorAll('[data-zz]').forEach((e) => e.removeAttribute('data-zz'));
  const take = /** @type {HTMLButtonElement | undefined} */ ([...d.querySelectorAll('.go')].find((b) => /Взять \d+ уровень/.test(b.textContent || '')));
  if (take && !take.disabled) return mark(take, 'take');
  if (take) {
    const todo = d.querySelector('.gr-todo')?.textContent || '';
    const title = todo.split(':')[0].trim();
    const q = [...d.querySelectorAll('.gr-q')].find((c) => (c.querySelector('.gr-h')?.textContent || '').includes(title)) || d.querySelector('.gr-q');
    const b = q && /** @type {HTMLButtonElement[]} */ ([...q.querySelectorAll('button')]).filter(vis).find((x) => !x.disabled && !x.classList.contains('is-on') && !x.matches('.desc-link, .mk, [data-desc]'));
    return b ? mark(b, 'q:' + title) : { act: 'none', txt: todo };
  }
  const go = /** @type {HTMLButtonElement | undefined} */ ([...d.querySelectorAll('.go')].filter(vis).find((b) => !(/** @type {HTMLButtonElement} */ (b)).disabled));
  const opt = /** @type {HTMLButtonElement | undefined} */ ([...d.querySelectorAll('.gr-opt, .gr-list button, .gr-abs button')].filter(vis).find((x) => !(/** @type {HTMLButtonElement} */ (x)).disabled && !x.classList.contains('is-on') && !x.matches('.desc-link, [data-desc]')));
  const on = 'opt:' + (opt?.textContent || '').slice(0, 30);
  if (opt && on !== last) return mark(opt, on);
  if (go) return mark(go, 'go:' + (go.textContent || '').slice(0, 20));
  if (opt) return mark(opt, on);
  return { act: 'none', txt: (/** @type {HTMLElement} */ (d)).innerText.slice(0, 200) };
}

for (let part = 0; part < 2; part++) {
  test(`«Уровень» берётся нажатиями до конца у каждого класса (часть ${part + 1} из 2)`, { timeout: 600000 }, async () => {
    /** @type {string[]} */
    const stuck = [];
    /** @type {Map<string, string>} */
    const bad = new Map();
    for (const cls of bundle.classes.filter((/** @type {any} */ _c, /** @type {number} */ i) => i % 2 === part)) {
      const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id);
      const at = cls.sub?.at || 3;
      /** @type {Map<number, any>} */
      const heroes = new Map();
      walk(subs[1 % subs.length].id, bundle, (l, hero) => { if (l === at - 1 || l === at || (at === 1 && l === 3)) heroes.set(l, { ...structuredClone(hero), who: { name: 'Герой' } }); }, cls.id);
      for (const [lvl, hero] of heroes) {
        const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
        ctx.setDefaultTimeout(5000);
        await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
        const page = await ctx.newPage();
        await page.goto(server.appUrl + 'stand/sheet/?tab=char');
        assert.equal(await waitReady(page), '1');
        await page.locator('.who').click();
        await page.locator('.drawer .go', { hasText: /Взять \d+ уровень/ }).first().click();
        await page.waitForTimeout(400);
        const where = `${cls.n} ${lvl} → ${lvl + 1}`;
        await scan(page, `«Уровень», ${where}`, bad);
        let res = 'слишком много шагов', last = '', same = 0;
        for (let i = 0; i < 80; i++) {
          const st = await page.evaluate(nextStep, last);
          if (st.act === 'none') { res = `нечего нажать: ${st.txt}`; break; }
          same = st.act === last ? same + 1 : 0;
          if (same > 4) { res = `по кругу: ${st.act}`; break; }
          last = st.act;
          await page.locator('[data-zz]').click();
          await page.waitForTimeout(260);
          if (st.act.startsWith('q:') && i < 12) await scan(page, `«Уровень», ${where}, окно «${st.act.slice(2)}»`, bad);
          if (st.act !== 'take') continue;
          await page.waitForTimeout(400);
          const now = await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.build.lv.length);
          res = now === lvl + 1 ? '' : `после «Взять» уровень ${now}`;
          break;
        }
        if (res) stuck.push(`${where}: ${res}`);
        await ctx.close();
      }
    }
    assert.deepEqual(stuck, [], 'уровень не берётся нажатиями');
    assert.deepEqual([...bad.values()], [], 'находки в окнах «Уровня»');
  });
}

test('выбирать не из чего: окно говорит почему и что сделать (Фирменное заклинание без 3 круга в книге)', async () => {
  const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === 'wizard');
  /** @type {any} */
  let hero = null;
  walk(subs[1].id, bundle, (l, h) => { if (l === 19) hero = structuredClone(h); }, 'wizard');
  const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  assert.equal(await waitReady(page), '1');
  await page.locator('.who').click();
  await page.locator('.drawer .go', { hasText: /Взять 20 уровень/ }).first().click();
  await page.locator('.gr-q', { hasText: 'Фирменное' }).locator('.gr-pick').click();
  const note = page.locator('.drawer').last().locator('[data-why="no-options"]');
  await note.waitFor();
  assert.match(await note.innerText(), /3 круга.*в книге 0, а нужно 2.*«Книга заклинаний»/s);
  // впишите в книгу два заклинания 3 круга — выбор появляется, записка уходит
  await page.locator('.drawer').last().locator('.go', { hasText: 'Готово' }).click();
  await page.locator('.gr-q', { hasText: 'Книга заклинаний' }).locator('.gr-pick').click();
  for (let i = 0; i < 2; i++) await page.locator('.drawer').last().locator('.gr-opt:not(.is-on)', { hasText: '3 круг' }).first().click();
  await page.locator('.drawer').last().locator('.go', { hasText: 'Готово' }).click();
  await page.locator('.gr-q', { hasText: 'Фирменное' }).locator('.gr-pick').click();
  await page.locator('.drawer').last().locator('.gr-opt').first().waitFor();
  assert.equal(await page.locator('.drawer').last().locator('.gr-opt').count(), 2);
  assert.equal(await page.locator('.drawer').last().locator('[data-why="no-options"]').count(), 0);
  await ctx.close();
});

test('скорость меньше из-за тяжёлого доспеха: окно «Скорость» говорит почему и что сделать', async () => {
  const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === 'wizard');
  /** @type {any} */
  let hero = null;
  walk(subs[0].id, bundle, (l, h) => { if (l === 1) hero = structuredClone(h); }, 'wizard');
  // латы на волшебнике с Силой 8
  hero.bag = { ...(hero.bag || {}), items: [...(hero.bag?.items || []), { uid: 'sweep-plate', id: 'plate-armor', eq: 'armor' }] };
  const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  assert.equal(await waitReady(page), '1');
  assert.match(await page.locator('.p2-cell[data-k="speed"]').innerText(), /20/);
  await page.locator('.p2-cell[data-k="speed"]').click();
  const why = page.locator('.drawer [data-why="speed-armor"]');
  await why.waitFor();
  assert.match(await why.innerText(), /меньше на 10 футов.*не хватает Силы.*«Экипировка»/s);
  await ctx.close();
});
