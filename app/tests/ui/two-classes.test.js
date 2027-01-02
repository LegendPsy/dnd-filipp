// Герой двух классов на листе (Алексей 2026-12-28: «разработать систему мультикласса»; вид одобрен 2027-01-01).
// Числа считает ядро (tests/core/multiclass.test.js, whose.test.js), здесь то, что видит и нажимает игрок:
//  1. «Чей 7 уровень?» — первым же вопросом, свои классы сверху.
//  2. «Класс» на карточке: знают оба — число меняется вместе с классом, и накладывают выбранным; знает один — плашка, выбирать нечего.
//  3. Ячейки двух видов: в полосе стоят рядом, на карточке у договора своя плитка, гаснет та, которой заплатили.
//  4. Подготовка: половинки классов стоят над списком и не уезжают, «Дальше» ведёт ко второму классу, записаны оба.
//  5. Отдых: у каждого класса свой счёт, у костей разных размеров тоже; тратятся те, что выбрали.
//  6. Характеристик меньше 13, а мастер не против: «Мастер разрешает и так?» открывает класс на месте; решение видно и
//     забирается в «Мастер разрешил»; отменили его посреди начатого уровня — лист спросит класс заново, ответы ждут.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { openRight } from '../helpers/magic.js';
import { openLevel, levelAt, walkLevel } from '../helpers/level.js';
import { newHero } from '../helpers/new-hero.js';
import { badTouch } from '../helpers/touch.js';
import { trialHero } from '../../engine/ui/learn/heroes.js';
import { classGlyph } from '../../engine/ui/class-signs.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} h @param {string} tab @param {{width: number, height: number}} [size] */
async function stand(h, tab, size = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport: size, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await ctx.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, h);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}`);
  assert.equal(await waitReady(page), '1');
  return { ctx, page, errors, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
/** Герой, как его видит лист. @param {import('playwright').Page} page @returns {Promise<any>} */
const heroNow = (page) => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero);
const TOP = '.drawer.is-in:not(.is-behind)';
/** @param {import('playwright').Locator} l */
const words = async (l) => (await l.innerText()).replace(/\s+/g, ' ').trim();
/** Карточка заклинания из правой шторки: там лежат все. @param {import('playwright').Page} page @param {string} id */
async function spell(page, id) {
  if (!await page.locator('.mg-layer.is-open').count()) await openRight(page);
  await page.locator(`.mg-layer .ft-card[data-spell="${id}"]`).first().click();
  await page.locator(`${TOP} .drawer-title`).waitFor();
}

test('новый уровень: сначала «чей», свои классы сверху, внизу сказано, что даст выбранный', async () => {
  const { page, done } = await stand(trialHero('two'), 'char');
  await openLevel(page);
  assert.equal((await levelAt(page)).title, 'Чей 7 уровень?');
  const text = await words(page.locator('.lv-page'));
  assert.match(text, /^Ваши классы Паладин 3 → 4 уровень Жрец 3 → 4 уровень Начать новый /);
  assert.match(text, /Пока нельзя .*Волшебник Интеллект 13, у вас 10/);
  await page.locator('.lv-page [data-id="cleric"]').click();
  assert.match(await words(page.locator('.lv-dock')), /^4 уровень класса · кость хитов к8 Жрец\. Даст: Увеличение характеристик/);
  assert.deepEqual(await badTouch(page), []);
  await done();
});

test('герой одного класса: «Чей это уровень» стоит первой строкой и ведёт к выбору; бард приносит свои заклинания', async () => {
  for (const size of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
    const { page, done } = await stand(newHero('warlock'), 'char', size);
    await openLevel(page);
    assert.match(await words(page.locator('.lv-page')), /^Чей это уровень Класс: Колдун Можно взять другой класс, если мастер разрешает Сменить /);
    assert.equal(await page.locator('.lv-page [data-allow="multi"]').count(), 1, 'одно дело — одна кнопка');
    assert.ok(await page.locator('.lv-whose').evaluate((e) => e.getBoundingClientRect().bottom <= /** @type {Element} */ (e.closest('.lv-body')).getBoundingClientRect().bottom), 'видна без прокрутки');
    assert.deepEqual(await badTouch(page), []);
    await page.locator('.lv-whose').click();
    assert.equal((await levelAt(page)).title, 'Чей 2 уровень?');
    assert.equal((await heroNow(page)).house.opt.multi, true);
    await page.locator('.lv-page [data-id="bard"]').click();
    assert.equal((await walkLevel(page)).no, '');
    const { cls, picks } = (await heroNow(page)).build.lv[1];
    assert.deepEqual([cls, picks['bard-cantrips'].length, picks['bard-spells'].length], ['bard', 2, 4]);
    await done();
  }
});

test('«Мастер разрешает и так?»: класс открывается на месте, отменили — лист спросит снова, в «Мастер разрешил» его забирают', async () => {
  for (const size of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
    const { page, done } = await stand(trialHero('two'), 'char', size);
    const wiz = page.locator('.lv-page [data-id="wizard"]'), dock = page.locator('.lv-dock'), yes = page.locator('.lv-dock .lv-link[data-allow="cls"]');
    const gm = async () => (await heroNow(page)).build.gm;
    const shut = async () => { await page.locator('.lv-x').click(); await page.locator('.lv-layer').waitFor({ state: 'hidden' }); };
    await openLevel(page);
    assert.equal(await yes.count(), 0, 'про свой класс спрашивать нечего');
    await wiz.click({ force: true }); // плитка «нельзя» тусклая, но отвечает
    assert.match(await words(dock), /^Волшебник\. Нужно: Интеллект 13 \(у вас 10\)\. Поднимите .* Мастер разрешает и так\? Взять класс/);
    assert.equal(await wiz.getAttribute('aria-pressed'), 'false');
    assert.deepEqual(await badTouch(page), []);
    await yes.click();
    assert.deepEqual(await gm(), [{ k: 'cls', id: 'wizard', v: 1, at: 6 }]);
    assert.equal(await wiz.getAttribute('aria-pressed'), 'true', 'и сразу выбран');
    assert.match(await words(page.locator('.lv-page')), /Начать новый .*Волшебник мастер разрешил .*Пока нельзя/);
    assert.ok(await wiz.evaluate((e) => { const r = e.getBoundingClientRect(), b = /** @type {Element} */ (e.closest('.lv-body')).getBoundingClientRect(); return r.top >= b.top - 1 && r.bottom <= b.bottom + 1; }), 'плитка перед глазами');
    assert.match(await words(dock), /^1 уровень класса · кость хитов к6 Волшебник\. Даст: /);

    // хиты выбраны, окно закрыто, решение отменено: «чей уровень» спрашивают снова, и про волшебника сказано, чего не хватает
    await page.locator('.lv-go').click();
    await page.locator('.lv-two .ft-card', { hasText: 'Среднее' }).click();
    await shut();
    await page.locator('.hero-top .ft-undo').click();
    await page.waitForFunction(() => !/** @type {any} */ (globalThis).APP_SHEET.journal.hero.build.gm);
    await openLevel(page);
    assert.equal((await levelAt(page)).title, 'Чей 7 уровень?');
    assert.equal(await page.locator('.lv-page [data-id="cleric"]').getAttribute('aria-pressed'), 'true');
    assert.match(await words(dock), /^Волшебник\. Нужно: Интеллект 13/);
    await yes.click();
    assert.equal((await levelAt(page)).go, 'Дальше: заговоры', 'хиты уже выбраны: прежний ответ ждал');
    assert.equal((await walkLevel(page)).no, '');
    const h = await heroNow(page);
    assert.equal(h.build.lv[6].cls, 'wizard');
    assert.equal(h.build.gm.length, 1);

    // где решение лежит и как его забрать: взятый уровень остаётся
    await page.click('.hero-top .ft-gear');
    await page.click('.lr-door[data-door="gm"]');
    const row = page.locator(`${TOP} .pk-row[data-gm="cls"]`);
    await row.waitFor();
    assert.equal(await words(row), 'Второй класс Разрешил: Волшебник');
    await row.click();
    const t = page.locator(`${TOP} .ft-card[data-id="wizard"]`);
    await t.waitFor();
    assert.equal(await words(t), 'Волшебник мастер разрешил');
    assert.deepEqual(await badTouch(page), []);
    await t.click();
    await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.build.gm.length === 2);
    assert.equal(await words(t), 'Волшебник');
    await page.click(`${TOP} .drawer-up`);
    await row.waitFor();
    assert.equal(await words(row), 'Второй класс По правилам');
    assert.equal((await heroNow(page)).build.lv.length, 7);
    await done();
  }
});

test('«Класс» на карточке: знают оба — число меняется вместе с классом, накладывают выбранным; знает один — плашка', async () => {
  const { page, done } = await stand(trialHero('two'), 'fight');
  await spell(page, 'cure-wounds');
  const who = page.locator(`${TOP} .mode-sw`, { hasText: 'Класс' }), go = page.locator(`${TOP} .r3-go`);
  assert.equal(await words(who), 'Класс Жрец Мудрость +3 Паладин Харизма +2');
  assert.equal(await words(who.locator('.is-on')), 'Жрец Мудрость +3', 'открыт тот, у кого число больше');
  assert.match(await words(go), /1к8 \+ 3/);
  await who.locator('.mode-sw-b', { hasText: 'Паладин' }).click();
  assert.match(await words(page.locator(`${TOP} .r3-go`)), /1к8 \+ 2/);
  await page.locator(`${TOP} .r3-go`).click();
  await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.slots?.used?.[1] === 1);
  const cure = (await heroNow(page)).state.hp.cur - 22;
  assert.ok(cure >= 3 && cure <= 10, `вылечено ${cure}: 1к8 и Харизма паладина`);
  await page.locator(`${TOP} .drawer-close`).click();
  await page.waitForFunction(() => !document.querySelector('.drawer.is-in'));
  await spell(page, 'guiding-bolt');
  assert.equal(await page.locator(`${TOP} .mode-sw`, { hasText: 'Класс' }).count(), 0, 'знает один жрец');
  assert.match(await words(page.locator(TOP)), /Класс Жрец/);
  await done();
});

test('одноимённые запасы двух классов: к имени дописан класс, счётчик и стрелка при любой ширине стоят вместе', async () => {
  const { page, done } = await stand(trialHero('two'), 'fight');
  await openRight(page);
  const heads = page.locator('.mg-layer button.m2-gh.is-open');
  assert.deepEqual(await heads.locator('.m2-gh-n').allInnerTexts(), ['Обуздание божественной силы (паладин)', 'Обуздание божественной силы (жрец)']);
  const apart = await heads.first().evaluate((e) => {
    const mid = (/** @type {string} */ q) => { const r = /** @type {HTMLElement} */ (e.querySelector(q)).getBoundingClientRect(); return r.top + r.height / 2; };
    /** @type {number[]} */ const out = [];
    for (let w = 240; w <= 400; w += 4) { e.style.width = `${w}px`; if (Math.abs(mid('.m2-well') - mid('.m2-gh-go')) > 2) out.push(w); }
    return out;
  });
  assert.deepEqual(apart, [], 'стрелка не падает на строку одна');
  await done();
});

test('ячейки двух видов: рядом в полосе, своя плитка на карточке, гаснет та, которой заплатили', async () => {
  const { page, done } = await stand(trialHero('pacts'), 'fight');
  const second = page.locator('.fight .tk-slot[data-lvl="2"]');
  const gems = () => second.evaluate((e) => [...e.querySelectorAll('.pip')].map((p) => (p.classList.contains('rs-pact') ? 'договор' : 'обычная') + (p.classList.contains('is-spent') ? ' погасла' : '')));
  assert.deepEqual(await gems(), ['обычная', 'обычная', 'договор', 'договор']);
  assert.match(await page.locator('.fight .tk-slots').getAttribute('aria-label') || '', /II круг 4 из 4, договора 2 из 2/);
  await spell(page, 'magic-missile');
  const way = page.locator(`${TOP} .slot-tile`);
  assert.deepEqual((await way.locator('.num-l').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')), ['I круг', 'II круг', 'Договор II']);
  await way.nth(2).click();
  await page.locator(`${TOP} .r3-go`).click();
  await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.res?.['pact-slots']);
  const st = (await heroNow(page)).state;
  assert.deepEqual(st.slots?.used || {}, {}, 'обычные целы');
  await page.waitForFunction(() => document.querySelectorAll('.fight .tk-slot[data-lvl="2"] .rs-pact.is-spent').length === 1);
  assert.deepEqual((await gems()).slice(0, 2), ['обычная', 'обычная']);
  await done();
});

test('знак поля «Умения класса» — класс, которого больше; поровну — тот, с которого начали', async () => {
  const mark = async (/** @type {any} */ h) => {
    const { page, done } = await stand(h, 'fight');
    const had = await page.locator('.fight .ft-cls-mark svg path').first().getAttribute('d');
    await done();
    return had;
  };
  const d = (/** @type {string} */ cls) => /\sd="([^"]+)"/.exec(classGlyph(cls))?.[1];
  const even = trialHero('two'), more = trialHero('two');
  more.build.lv.push({ cls: 'cleric', hp: 'avg', picks: { 'cleric-cantrips': ['mending'], asi: { ab: { wis: 2 } } } });
  assert.equal(await mark(even), d('paladin'));
  assert.equal(await mark(more), d('cleric'));
});

test('подготовка: половинки классов не уезжают, «Дальше» ведёт ко второму классу, записаны оба', async () => {
  const h = trialHero('two');
  h.state.prep = { paladin: ['cure-wounds', 'bless'], cleric: ['cure-wounds', 'guiding-bolt', 'healing-word', 'aid', 'spiritual-weapon'] };
  const { page, done } = await stand(h, 'fight');
  await page.locator('.rest-moon').first().click();
  await page.locator(`${TOP} .rest-prep .ft-card-nm`).first().waitFor(); // окно отдыха приезжает не сразу
  assert.deepEqual(await page.locator(`${TOP} .rest-prep .ft-card-nm`).allInnerTexts(), ['Паладин: 2 из 3', 'Жрец: 5 из 6']);
  await page.locator(`${TOP} .rest-prep .nw-b`).click();
  const who = page.locator(`${TOP} .drawer-pin .mode-sw`), go = page.locator(`${TOP} .go`, { hasText: /Дальше|Отдохнуть с этими/ });
  assert.equal(await words(who), 'Паладин 2 из 3 Жрец 5 из 6');
  const top = async () => Math.round((await who.boundingBox())?.y || 0), was = await top();
  await page.locator(`${TOP} .pr-cls[data-cls="paladin"] [data-id="shield-of-faith"]`).click();
  await page.locator(`${TOP} .drawer-body`).evaluate((e) => { e.scrollTop = 600; });
  assert.equal(await top(), was, 'список листается, половинки на месте');
  assert.equal(await words(who.locator('.is-on')), 'Паладин 3 из 3');
  assert.equal(await words(go), 'Дальше: Жрец');
  await go.click();
  assert.equal(await words(who.locator('.is-on')), 'Жрец 5 из 6');
  await page.locator(`${TOP} .pr-cls[data-cls="cleric"] [data-id="command"]`).click();
  assert.match(await words(go), /^Отдохнуть с этими/);
  await go.click();
  await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.prep.cleric.length === 6);
  const prep = (await heroNow(page)).state.prep;
  assert.deepEqual([prep.paladin.includes('shield-of-faith'), prep.paladin.length, prep.cleric.includes('command')], [true, 3, true]);
  await done();
});

test('короткий отдых: у костей каждого размера свой счёт, тратятся те, что выбрали', async () => {
  const { page, done } = await stand(trialHero('two'), 'fight', { width: 360, height: 640 });
  await page.locator('.rest-moon').first().click();
  await page.locator(`${TOP} [data-rest="short"].ft-card`).click();
  const rows = page.locator(`${TOP} .rest-hd`);
  assert.deepEqual((await rows.allInnerTexts()).map((x) => x.replace(/[−+]$|^[−+]/g, '').replace(/\s+/g, ' ').trim()).map((x) => /к\d+: 0/.exec(x)?.[0]), ['к10: 0', 'к8: 0']);
  await rows.nth(1).locator('.k-step').nth(1).click();
  await rows.nth(1).locator('.k-step').nth(1).click();
  await page.locator(`${TOP} .nw-pane:not(.is-off) .go`).click();
  await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.hd?.[8]);
  const st = (await heroNow(page)).state;
  assert.deepEqual([st.hd[8], st.hd[10] || 0], [2, 0], 'большие кости целы');
  assert.ok(st.hp.cur > 22);
  await done();
});
