// Новый уровень (engine/ui/level.js): плюс в шапке «Персонажа» и окно, которое он раскрывает.
//  1. Знак: только на «Персонаже», под полосой хитов перед «5 уровень», под палец, далеко от сердца; на 20 уровне, в облике зверя и на
//     других вкладках его нет. Расы и класса в шапке нет нигде.
//  2. Чародей 5 → 6: хиты, заклинание в гнездо, итог «было → стало», «Взять»; лист вырос, плюс готов к следующему.
//  3. Закрыл посередине, перезагрузил приложение — выборы на месте; «Назад» после взятия тоже их не теряет.
//  4. Замена по желанию, черта (и при характеристике 20), второй класс, число с настоящей кости, кубик в окне бросков.
//  5. Лишнее не влезает: гнёзда говорят, что сделать. Выбирать не из чего — кнопка ведёт туда, где это поправить.
//  6. Движение: плитка летит в гнездо такой же, какой лежала; после взятия на экране не остаётся ничего лишнего, и там, где знака в
//     шапке нет; просят без движения — уровень берётся сразу.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { still, launch, watchErrors, waitReady, openTab, OUT_DIR } from '../helpers/browser.js';
import { openLevel, walkLevel, levelAt } from '../helpers/level.js';
import { rollGone } from '../helpers/roll.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { apply } from '../../engine/core/apply.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
const bundle = rules2014();

before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Герой подкласса на уровне lvl. @param {string} cls @param {string} sub @param {number} lvl @param {any} [opt] правила мастера @param {Record<string, number>} [base] свои характеристики */
function heroAt(cls, sub, lvl, opt, base) {
  /** @type {any} */
  let h = null;
  walk(sub, bundle, (l, x) => { if (l === lvl) h = structuredClone(x); }, cls);
  h.who = { name: 'Проба' };
  if (opt) h.house = { ...h.house, opt: { ...h.house?.opt, ...opt } };
  if (base) Object.assign(h.build.base, base);
  return h;
}

/** Стенд с этим героем. @param {any} hero @param {{w?: number, h?: number, calm?: boolean, q?: string, b?: import('playwright').Browser}} [o] calm — без движения (проверки быстрее) */
async function stand(hero, o = {}) {
  const ctx = await (o.b || browser).newContext({ viewport: { width: o.w || 390, height: o.h || 760 }, hasTouch: true, isMobile: true, reducedMotion: o.calm === false ? 'no-preference' : 'reduce' });
  ctx.setDefaultTimeout(6000);
  if (hero) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=char' + (o.q || ''));
  assert.equal(await waitReady(page), '1');
  return { ctx, page, errors };
}
/** Герой, как его видит лист. @param {import('playwright').Page} page @returns {Promise<any>} */
const heroNow = (page) => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero);
/** @param {import('playwright').Page} page */
const go = (page) => page.locator('.lv-dock .lv-go').click();

test('знак: в шапке «Персонажа» перед «5 уровень», под палец, не у сердца; на других вкладках и на 20 уровне его нет', async () => {
  const { ctx, page, errors } = await stand(null);
  const plus = page.locator('.lv-plus');
  assert.equal(await plus.count(), 1);
  assert.match(await plus.getAttribute('aria-label') || '', /Взять 6 уровень/);
  const at = await page.evaluate(() => {
    const r = (/** @type {string} */ s) => /** @type {Element} */ (document.querySelector(s)).getBoundingClientRect().toJSON();
    return { plus: r('.lv-plus'), bar: r('.hero-top .hp-bar'), lvl: r('.hero-top .who-lvl'), heart: r('.hero-top .hp-seal') };
  });
  assert.ok(at.plus.width >= 44 && at.plus.height >= 44, 'под палец');
  // место обвёл Алексей (2026-12-24): под полосой хитов, у её левого края, сразу за знаком уровень словами
  assert.ok(at.plus.top >= at.bar.bottom - 1 && Math.abs(at.plus.left - at.bar.left) <= 8, 'под полосой хитов, у левого края');
  assert.ok(at.lvl.left >= at.plus.right && at.lvl.left - at.plus.right <= 12, '«5 уровень» сразу за знаком');
  const line = async () => (await page.locator('.hero-top .ch-low').innerText()).replace(/\s+/g, ' ').trim();
  assert.equal(await line(), '5 уровень', 'раса, класс и подкласс живут в «Пути героя», а не в шапке');
  const gap = Math.hypot(at.plus.x + 22 - (at.heart.x + at.heart.width / 2), at.plus.y + 22 - (at.heart.y + at.heart.height / 2));
  assert.ok(gap > 120, `до сердца ${Math.round(gap)} точек: рядом плюс читался бы как лечение`);
  // знак уровня, а не медицинский крест: камень-ромб и стрелка вверх
  assert.equal(await plus.locator('.lv-m-up').count(), 1);
  for (const id of ['fight', 'gear']) {
    await openTab(page, id);
    assert.equal(await page.locator('.lv-plus').count(), 0, `на вкладке «${id}» знака нет`);
    assert.equal(await line(), '5 уровень', `${id}: шапка та же`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();

  const wolf = apply(heroAt('druid', 'circle-of-the-moon', 4), { t: 'form.enter', creature: 'wolf', via: 'wild-shape-bonus' }, bundle);
  assert.equal(wolf.hero?.state?.form?.id, 'wolf');
  const beast = await stand(wolf.hero);
  assert.equal(await beast.page.locator('.lv-plus').count(), 0, 'в облике в шапке зверь: знака уровня у него нет');
  await beast.page.locator('.hero-top .who-name').click();
  await beast.page.locator('.fm-then').waitFor(); // имя зверя рассказывает о звере; уровень берёт герой, когда вернётся в своё тело
  assert.equal(await beast.page.locator('.pt-acts .lv-go').count(), 0, 'в окне облика уровень не берут');
  assert.deepEqual(beast.errors, []);
  await beast.ctx.close();
  const back = await stand(apply(wolf.hero, { t: 'form.leave' }, bundle).hero);
  assert.equal(await back.page.locator('.lv-plus').count(), 1, 'вернул свой облик — знак на месте');
  await back.ctx.close();

  const top = await stand(heroAt('fighter', 'champion', 20));
  assert.equal(await top.page.locator('.lv-plus').count(), 0, 'на 20 уровне расти некуда');
  await top.ctx.close();
});

test('чародей 5 → 6: хиты, заклинание в гнездо, итог, «Взять»; лист вырос', async () => {
  const { ctx, page, errors } = await stand(null, { calm: false, w: 360, h: 740 });
  const was = await heroNow(page);
  await openLevel(page);
  let at = await levelAt(page);
  assert.equal(at.kind, 'new');
  assert.ok(at.wait, 'хиты ещё не выбраны');
  assert.equal(at.go, 'Выберите хиты');
  // нажали, не выбрав, — остались на месте, а кнопка сказала, что сделать
  await go(page);
  assert.equal((await levelAt(page)).kind, 'new');
  await page.screenshot({ path: join(OUT_DIR, 'level-1-new.png') });

  await page.locator('.lv-two .ft-card').first().click();
  at = await levelAt(page);
  assert.equal(at.wait, false);
  assert.match(at.go, /^Дальше: заклинание/);
  assert.match(await page.locator('.lv-hp').innerText(), /32\s*→\s*38[\s\S]*4 \+ 2 от Телосложения/);
  await go(page);
  await page.waitForTimeout(250);
  at = await levelAt(page);
  assert.equal(at.title, 'Новое заклинание');
  assert.ok(at.wait);
  // лупа раскрывает поле на месте кругов
  await page.locator('.lv-jump-q').click();
  await page.locator('.lv-jump .fld-find input').fill('полёт');
  assert.equal(await page.locator('.lv-page [data-id]:visible').count(), 1);
  await page.locator('.lv-page [data-id]:visible').first().click();
  const got = page.locator('.lv-slots .lv-got');
  await got.waitFor();
  assert.match(await got.innerText(), /Полёт/);
  assert.match(await page.locator('.pk-say').innerText(), /Читать целиком/);
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.lv-go-tile').count(), 0, 'плитка доехала до гнезда');
  await page.screenshot({ path: join(OUT_DIR, 'level-2-spell.png') });
  // описание открывается и закрывается, выбор на месте
  await page.locator('.pk-say').click();
  await page.locator('.drawer-title', { hasText: 'Полёт' }).waitFor();
  await page.locator('.drawer-close').click();
  await page.locator('.drawer').waitFor({ state: 'detached' });
  assert.equal(await got.count(), 1);

  await go(page);
  await page.waitForTimeout(250);
  at = await levelAt(page);
  assert.equal(at.kind, 'end');
  assert.match(await page.locator('.lv-page').innerText(), /Ваш выбор[\s\S]*Полёт[\s\S]*Станет больше[\s\S]*Единицы чародейства/);
  assert.match(at.go, /^Взять 6 уровень/);
  await page.screenshot({ path: join(OUT_DIR, 'level-3-end.png') });
  await go(page);
  await page.locator('.lv-layer').waitFor({ state: 'hidden' });
  const now = await heroNow(page);
  assert.equal(now.build.lv.length, 6);
  assert.deepEqual(now.build.lv[5].picks['sorcerer-spells'], 'fly');
  assert.match(await page.locator('.ch-sub').innerText(), /^6 уровень/);
  // ничего лишнего не осталось, знак снова плюс и зовёт дальше
  await page.waitForTimeout(1900);
  assert.equal(await page.locator('.lv-fly, .lv-rim, .lv-splash, .lv-bead, .lv-face').count(), 0);
  assert.match(await page.locator('.lv-plus').getAttribute('aria-label') || '', /Взять 7 уровень/);
  assert.equal(await page.locator('.lv-plus .lv-m-plus').count(), 1, 'на знаке снова плюс');
  assert.equal(was.build.lv.length, 5);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('плитка летит в гнездо такой же, какой лежала в списке; долетела — лишнего на экране нет', async () => {
  const { ctx, page, errors } = await stand(null, { calm: false });
  await openLevel(page);
  await page.locator('.lv-two .ft-card').first().click();
  await go(page);
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.lv-page')).dataset.kind === 'pick');
  /** Размер плитки и её слов. @param {string} css */
  const look = (css) => page.evaluate((css) => {
    const n = /** @type {HTMLElement} */ (document.querySelector(css));
    const px = (/** @type {string} */ s) => { const x = n.querySelector(s); return x ? getComputedStyle(x).fontSize : ''; };
    return { w: Math.round(n.offsetWidth), h: Math.round(n.offsetHeight), name: px('.ft-card-nm'), gist: px('.ft-card-h') };
  }, css);
  // взяли плитку и остановили полёт на полпути
  await page.evaluate(() => {
    const b = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.lv-page [data-id]:not(:disabled)')])[2];
    b.click();
    for (const a of document.querySelector('.lv-go-tile')?.getAnimations() || []) { a.pause(); a.currentTime = 90; }
  });
  const twin = await look('.lv-go-tile > .ft-card');
  assert.deepEqual(twin, await look('.lv-page .ft-card.is-on'), 'в полёте та же плитка, что в списке');
  await page.evaluate(() => { for (const a of document.querySelector('.lv-go-tile')?.getAnimations() || []) a.play(); });
  await page.locator('.lv-go-tile').waitFor({ state: 'detached' });
  await page.locator('.lv-slots > .ft-card').waitFor({ state: 'visible' });
  assert.deepEqual(twin, await look('.lv-slots > .ft-card'), 'в гнезде она же');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('закрыл посередине и перезагрузил: выборы на месте; «Назад» после взятия их тоже не теряет', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  ctx.setDefaultTimeout(8000);
  await ctx.route(/supabase\.co/, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + '?sample=sorc5');
  await page.waitForURL(/\?h=[0-9a-f]{32}$/);
  await waitReady(page);
  await openTab(page, 'char');
  assert.match(await page.locator('.lv-plus').getAttribute('aria-label') || '', /^Взять/);
  await openLevel(page);
  await page.locator('.lv-two .ft-card').first().click();
  await go(page);
  await page.locator('.lv-page[data-kind="pick"] [data-id]:not(:disabled)').first().click();
  const picked = await page.locator('.lv-slots .lv-got').getAttribute('data-id');
  await page.locator('.lv-x').click();
  await page.locator('.lv-layer').waitFor({ state: 'hidden' });
  assert.match(await page.locator('.lv-plus').getAttribute('aria-label') || '', /Продолжить/);
  await page.reload();
  await waitReady(page);
  await openTab(page, 'char');
  assert.match(await page.locator('.lv-plus').getAttribute('aria-label') || '', /Продолжить/, 'начатый уровень пережил перезагрузку');
  await openLevel(page);
  assert.equal((await levelAt(page)).kind, 'pick', 'открылось то же место');
  assert.equal(await page.locator('.lv-slots .lv-got').getAttribute('data-id'), picked);
  assert.deepEqual((await walkLevel(page)).no, '');
  assert.match(await page.locator('.ch-sub').innerText(), /^6 уровень/);
  // отменили шагом «Назад» в шапке — знак предлагает продолжить с теми же ответами
  await page.locator('.hero-top .ft-undo').click();
  await still(page);
  await page.waitForFunction(() => /^5 уровень/.test(/** @type {HTMLElement} */ (document.querySelector('.ch-sub')).innerText));
  assert.match(await page.locator('.lv-plus').getAttribute('aria-label') || '', /Продолжить/);
  await openLevel(page);
  await page.locator('.st-node[data-step="sorcerer-spells"]').click();
  assert.equal(await page.locator('.lv-slots .lv-got').getAttribute('data-id'), picked);
  assert.deepEqual(errors.filter((e) => !/supabase|Failed to load resource|ERR_FAILED/.test(e)), []); // сервер в проверке отключён
  await ctx.close();
});

test('замена по желанию: что убрать → что взять → «Готово»; передумал — «Не менять»', async () => {
  const { ctx, page, errors } = await stand(null);
  await openLevel(page);
  assert.equal((await walkLevel(page, { stop: 'end' })).no, '');
  const swap = page.locator('.lv-page [data-swap]');
  assert.match(await swap.innerText(), /Заменить заклинание/);
  await swap.click();
  assert.match(await page.locator('.step-h-s').innerText(), /Что убрать/);
  assert.equal(await page.locator('.lv-acts .go').count(), 1, 'пока не выбрано, кнопка одна: ничего не менять');
  const out = page.locator('.lv-page [data-id]').first();
  const outN = await out.locator('.ft-card-nm').innerText();
  await out.click();
  assert.match((await page.locator('.step-h-s').innerText()).replace(/\s+/g, ' '), new RegExp(`Что взять вместо «${outN.replace(/\s+/g, ' ')}»`));
  await page.locator('.lv-page [data-id]:not(:disabled)').first().click();
  await page.locator('.lv-acts .go', { hasText: 'Не менять' }).click();
  assert.equal((await levelAt(page)).kind, 'end');
  assert.doesNotMatch(await swap.innerText(), /→/, 'замена снята');
  await swap.click();
  await page.locator('.lv-page [data-id]').first().click();
  await page.locator('.lv-page [data-id]:not(:disabled)').first().click();
  await page.locator('.lv-acts .go', { hasText: 'Готово' }).click();
  assert.match(await swap.innerText(), /→/);
  await go(page);
  await page.locator('.lv-layer').waitFor({ state: 'hidden' });
  const e = (await heroNow(page)).build.lv[5];
  assert.equal(e.swap.length, 1, 'замена записана в уровень');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('черта вместо характеристик: прибавка на выбор, характеристика 20 не мешает, итог называет черту', async () => {
  const { ctx, page, errors } = await stand(heroAt('fighter', 'champion', 3, { feats: true }, { dex: 20 }));
  await openLevel(page);
  assert.equal((await walkLevel(page, { stop: 'asi' })).no, '');
  await page.locator('.lv-page .mode-sw-b', { hasText: 'Черта' }).click();
  await page.locator('.lv-page [data-id="athlete"]').click();
  let at = await levelAt(page);
  assert.ok(at.wait);
  assert.equal(at.go, 'Выберите характеристику');
  assert.equal(await page.locator('.st-node.is-now.is-done').count(), 0, 'шаг ещё не сделан');
  assert.match(await page.locator('.lv-p1[data-ab="dex"]').innerText(), /не вырастет/);
  await page.locator('.lv-p1[data-ab="dex"]').click();
  assert.equal((await levelAt(page)).wait, false);
  // «Артистичный» поднимает только Харизму: выбирать нечего, прибавка сказана словами
  await page.locator('.lv-page [data-id="actor"]').click();
  at = await levelAt(page);
  assert.equal(at.wait, false);
  assert.match(await page.locator('.lv-plus1').innerText(), /Харизма \d+ → \d+/);
  await go(page);
  assert.match(await page.locator('.lv-page').innerText(), /Артистичный \(Харизма \+1\)/);
  await go(page);
  await page.locator('.lv-layer').waitFor({ state: 'hidden' });
  assert.deepEqual((await heroNow(page)).build.lv[3].picks.asi, { feat: 'actor', ab: { cha: 1 } });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('характеристики: +1, ещё +1, снова ноль; лишнее очко некуда деть — окно говорит, что сделать', async () => {
  const { ctx, page, errors } = await stand(heroAt('fighter', 'champion', 3));
  await openLevel(page);
  assert.equal((await walkLevel(page, { stop: 'asi' })).no, '');
  const ab = (/** @type {string} */ a) => page.locator(`.lv-ab[data-ab="${a}"]`);
  await ab('wis').click();
  assert.equal((await levelAt(page)).go, 'Раздайте ещё +1');
  await ab('int').click();
  assert.equal((await levelAt(page)).wait, false);
  await ab('cha').click();
  assert.match(await page.locator('.lv-dock .is-stop').innerText(), /Оба очка уже розданы/);
  await ab('int').click();
  await ab('wis').click();
  assert.match(await ab('wis').innerText(), /\+2/);
  await go(page);
  assert.match(await page.locator('.lv-page').innerText(), /Мудрость \+2/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('второй класс: сначала «Чей уровень?», чего не хватает — словами; настоящая кость записывается числом', async () => {
  const { ctx, page, errors } = await stand(heroAt('sorcerer', 'wild-magic', 5, { multi: true }, { cha: 15 }));
  await openLevel(page);
  await page.locator('.lv-link', { hasText: 'в другом классе' }).click();
  assert.equal((await levelAt(page)).title, 'Чей 6 уровень?');
  assert.match(await page.locator('.lv-page').innerText(), /Ваш класс[\s\S]*Чародей\s*5 → 6 уровень[\s\S]*Начать новый[\s\S]*Колдун[\s\S]*Пока нельзя[\s\S]*Волшебник\s*Интеллект 13, у\sвас\s11/);
  await page.locator('.lv-page [data-id="warlock"]').click();
  await go(page);
  assert.match(await page.locator('.step-h-s').innerText(), /Колдун: 1 уровень класса/);
  await page.locator('.lv-table').click();
  await page.locator('.lv-n', { hasText: /^7$/ }).click();
  await page.locator('.drawer').waitFor({ state: 'detached' });
  assert.match(await page.locator('.lv-two').innerText(), /За столом: 7/);
  assert.equal((await walkLevel(page, { want: { sub: ['fiend'] } })).no, '');
  const e = (await heroNow(page)).build.lv[5];
  assert.equal(e.cls, 'warlock');
  assert.equal(e.hp, 7);
  assert.equal(e.sub, 'fiend');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('уровень взят с «Боя», знака в шапке нет: ромб ложится на число и уходит, лишнего не остаётся', async () => {
  const { ctx, page, errors } = await stand(heroAt('fighter', 'champion', 5), { calm: false });
  await openTab(page, 'fight');
  await page.locator('.hero-top .ch-subb').click();
  await page.locator('.pt-acts .lv-go').click();
  await page.locator('.lv-layer.is-open .lv-page').waitFor();
  assert.equal((await walkLevel(page)).no, '');
  await page.waitForFunction(() => /^6 уровень/.test(/** @type {HTMLElement} */ (document.querySelector('.hero-top .ch-sub')).innerText));
  await page.waitForFunction(() => !document.querySelector('.lv-fly, .lv-rim, .lv-splash, .lv-bead, .lv-face'));
  assert.equal(await page.locator('.hero-top .who-lvl').evaluate((e) => getComputedStyle(e).visibility), 'visible');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('мест больше нет: гнёзда говорят, как освободить; нажатие на выбранное освобождает место', async () => {
  const { ctx, page, errors } = await stand(heroAt('fighter', 'battle-master', 2));
  await openLevel(page);
  assert.equal((await walkLevel(page, { want: { sub: ['battle-master'] }, stop: 'maneuvers' })).no, '');
  assert.equal(await page.locator('.lv-slots .lv-hole').count(), 3);
  const opts = page.locator('.lv-page [data-id]:not(:disabled)');
  for (let i = 0; i < 3; i++) await opts.nth(i).click();
  assert.equal(await page.locator('.lv-slots .lv-got').count(), 3);
  await opts.nth(4).click();
  assert.match(await page.locator('.lv-dock .is-stop').innerText(), /Все места заняты[\s\S]*освободить место/);
  assert.equal(await page.locator('.lv-slots .lv-got').count(), 3);
  await page.locator('.lv-slots .lv-got').first().click();
  assert.equal(await page.locator('.lv-slots .lv-hole').count(), 1);
  assert.equal((await levelAt(page)).go, 'Выберите ещё 1');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('выбирать не из чего (Фирменное заклинание без 3 круга в книге): кнопка ведёт в книгу, дальше выбор открыт', async () => {
  const hero = heroAt('wizard', 'school-of-evocation', 19);
  const { ctx, page, errors } = await stand(hero);
  await openLevel(page);
  await page.locator('.lv-two .ft-card').first().click();
  const sign = await page.evaluate(() => [...document.querySelectorAll('.st-node')].map((n) => /** @type {HTMLElement} */ (n).dataset.step).find((s) => /signature/.test(s || '')));
  await page.locator(`.st-node[data-step="${sign}"]`).click();
  await page.locator('.lv-fix').waitFor();
  assert.match(await page.locator('.lv-page').innerText(), /в ней пока нет/);
  await page.locator('.lv-fix').click();
  assert.equal((await levelAt(page)).title, 'Новые заклинания в книгу');
  await page.locator('.lv-jump .mode-sw-b', { hasText: /^III$/ }).click();
  for (let i = 0; i < 2; i++) await page.locator('.lv-page [data-sec="3"] [data-id]:not(.is-on):not(:disabled)').first().click();
  assert.equal((await walkLevel(page)).no, '');
  assert.equal((await heroNow(page)).build.lv.length, 20);
  assert.equal(await page.locator('.lv-plus').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('волшебник сам переписал заклинание в книгу: новым его не предлагают; выбрал раньше, чем переписал, — сказано, что сделать', async () => {
  const { ctx, page, errors } = await stand(null, { q: '&hero=wizard' });
  const step = 'wizard-spellbook', lvl = (await heroNow(page)).build.lv.length;
  await openLevel(page);
  assert.equal((await walkLevel(page, { stop: step })).no, '');
  const list = page.locator('.lv-page [data-sec="1"] .gr-opt');
  const [one, two] = await list.evaluateAll((xs) => xs.map((x) => String(/** @type {HTMLElement} */ (x).dataset.id)));
  for (const id of [one, two]) await page.locator(`.lv-page [data-id="${id}"]`).click();
  await page.locator('.lv-x').click();
  await page.locator('.lv-layer').waitFor({ state: 'hidden' });
  // закрыл окно и в приключении переписал в книгу то, что уже выбрал
  await openTab(page, 'bag');
  await page.locator('.b2-it', { hasText: 'Книга заклинаний' }).first().click();
  await page.locator('.drawer .go-soft', { hasText: 'Открыть книгу' }).click();
  await page.locator('.drawer .use-btn', { hasText: 'Переписать новое' }).click();
  await page.locator('.drawer-title', { hasText: 'Переписать в книгу' }).waitFor();
  await page.locator(`.drawer .bk-copy [data-spell="${one}"]`).click();
  await page.locator('.drawer .use-btn', { hasText: 'Переписать: ' }).click();
  // книга открылась снова на том развороте, где лежит переписанное
  await page.locator(`.drawer .bk-ln[data-spell="${one}"]`).waitFor();
  await page.locator('.drawer-close').click();
  assert.deepEqual((await heroNow(page)).state.book, { wizard: [one] });
  await openTab(page, 'char');
  await openLevel(page);
  await walkLevel(page, { stop: step });
  assert.equal((await levelAt(page)).id, step, 'дальше этого шага не пускает');
  assert.match(await page.locator('.lv-dock').innerText(), /уже в вашей книге: выберите другое/);
  assert.equal((await levelAt(page)).go, 'Выберите другое');
  assert.equal(await page.locator(`.lv-page .gr-opt[data-id="${one}"]`).count(), 0, 'в списке его больше нет');
  await page.locator(`.lv-dock .lv-got[data-id="${one}"]`).click();
  assert.equal((await walkLevel(page)).no, '');
  const now = await heroNow(page), took = now.build.lv[lvl].picks[step];
  assert.equal(now.build.lv.length, lvl + 1);
  assert.ok(took.includes(two) && !took.includes(one));
  assert.deepEqual(now.state.book, { wizard: [one] }, 'переписанное осталось в книге');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('кость хитов летит в окне бросков; «Отменить» там возвращает как было; среднее после броска — только вторым нажатием', { timeout: 90000 }, async () => {
  const b = await launch({ tray: true });
  try {
    const { ctx, page, errors } = await stand(null, { b, calm: false });
    await openLevel(page);
    await page.locator('.lv-two .ft-card').nth(1).click();
    await page.locator('.r2-layer.is-open').waitFor();
    // пока кубик летит, число в окне уровня не подсказано
    assert.equal(await page.evaluate(() => { const n = document.querySelector('.lv-two .lv-num'); return n ? getComputedStyle(n).visibility : 'hidden'; }), 'hidden');
    const rollBtn = (/** @type {string} */ t) => page.locator('.r2-layer .go, .r2-layer button').filter({ hasText: t }).and(page.locator(':not([disabled])'));
    // отменил бросок: хиты снова не выбраны, кость ждёт
    await rollBtn('Готово').waitFor({ timeout: 25000 });
    await rollBtn('Отменить').click();
    await rollGone(page);
    assert.match(await page.locator('.lv-two .ft-card').nth(1).innerText(), /Бросить к6/);
    assert.match(await page.locator('.lv-hp').innerText(), /\?/);
    assert.equal((await levelAt(page)).wait, true, 'хиты ещё не выбраны');
    await page.locator('.lv-two .ft-card').nth(1).click();
    await page.locator('.r2-layer.is-open').waitFor();
    await rollBtn('Готово').click({ timeout: 25000 });
    await rollGone(page);
    const roll = (await page.locator('.lv-two .ft-card').nth(1).innerText()).match(/Выпало: (\d)/);
    assert.ok(roll, 'выпавшее стоит на плитке');
    await page.locator('.lv-two .ft-card').first().click();
    assert.match(await page.locator('.lv-two').innerText(), /мастер разрешил/);
    assert.match(await page.locator('.lv-hp').innerText(), new RegExp(`${roll[1]} \\+`), 'хиты всё ещё от броска');
    assert.equal((await walkLevel(page)).no, '');
    assert.equal(String((await heroNow(page)).build.lv[5].hp), roll[1]);
    assert.deepEqual(errors, []);
    await ctx.close();
  } finally { await b.close(); }
});
