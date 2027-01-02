// Экраны создания героя на стенде (этап E6), облик «Ночь и свеча»:
//  — четыре телефона и широкий экран: проход всех девяти шагов, на каждом экране страница не прокручивается,
//    шапка и кнопки «Назад/Дальше» видны целиком, список не уезжает вбок; в конце лист нового героя без ошибок;
//  — покупка очками, бросок 4к6 (один раз), +2/+1 расы на выбор, черта варианта человека и её «+1»;
//  — «!» открывает описание, «Начать заново» стирает только со второго нажатия, черновик переживает перезагрузку.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let url;

before(async () => {
  server = await startServer();
  browser = await launch();
  url = server.appUrl + 'stand/create/';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Что не так с экраном: прокрутка страницы, вылезание за край. @param {import('playwright').Page} page */
const layout = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  const doc = document.documentElement;
  if (doc.scrollHeight > innerHeight + 1 || doc.scrollWidth > innerWidth + 1) bad.push('страница прокручивается');
  for (const e of document.querySelectorAll('.mk-head, .mk-foot, .mk-btns, .mk-next, .mk-back, .step-h-n')) {
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.left < -0.5) bad.push('за краем: ' + e.className);
  }
  for (const e of document.querySelectorAll('.mk-head, .mk-foot, .mk-list, .mk-abs, .mk-opt .ft-card-nm, .mk-say')) {
    if (e.scrollWidth > e.clientWidth + 1) bad.push(`вбок: ${e.className} ${e.textContent?.slice(0, 30)}`);
  }
  for (const e of document.querySelectorAll('.mk-head, .mk-foot, .mk-abs')) {
    if (e.scrollHeight > e.clientHeight + 1) bad.push('не влезло по высоте: ' + e.className);
  }
  return bad;
});

/** Вид вопроса на экране. @param {import('playwright').Page} page */
const kindOf = (page) => page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.mk-body')).dataset.kind);

/** @param {import('playwright').Page} page */
const next = async (page) => {
  await page.locator('.mk-next').click();
};

/**
 * Пройти создание до листа героя. Стандартный набор, советы как стоят; где совета нет — первый открытый вариант.
 * @param {import('playwright').Page} page @param {string} [shots] приставка снимков
 */
async function walk(page, shots) {
  /** @type {string[]} */
  const bad = [];
  let i = 0;
  for (let k = 0; k < 40; k++) {
    const kind = await kindOf(page);
    if (kind === 'done') break;
    if (kind === 'race') await page.locator('.mk-opt[data-id="elf"]').click();
    else if (kind === 'text') await page.locator('.mk-input').fill('Мирра');
    else if (await page.locator('.mk-next').isDisabled()) await page.locator('.mk-opt:not(.is-off):not(.is-on)').first().click();
    for (const b of await layout(page)) bad.push(`${kind}: ${b}`);
    if (shots) await page.screenshot({ path: join(OUT_DIR, `${shots}-${String(i++).padStart(2, '0')}-${kind}.png`) });
    assert.equal(await page.locator('.mk-next').isDisabled(), false, `застряли на «${kind}»: ${await page.locator('.mk-todo').textContent()}`);
    await next(page);
  }
  assert.equal(await kindOf(page), 'done', 'дошли до итога');
  for (const b of await layout(page)) bad.push(`итог: ${b}`);
  if (shots) await page.screenshot({ path: join(OUT_DIR, `${shots}-${String(i++).padStart(2, '0')}-done.png`) });
  await page.locator('.mk-next').click();
  await page.waitForFunction(() => document.documentElement.dataset.made === '1');
  return bad;
}

for (const phone of PHONES) {
  test(`создание: ${phone.name} — девять шагов на одном экране, в конце лист героя`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(url + '?new=1');
    assert.equal(await waitReady(page), '1');
    const bad = await walk(page, `create-${phone.file}`);
    assert.deepEqual(bad, []);
    assert.equal(await page.locator('.who-name').textContent(), 'Мирра');
    assert.equal((await page.locator('.who-sub').innerText()).trim(), '1 уровень');
    await page.screenshot({ path: join(OUT_DIR, `create-${phone.file}-sheet.png`) });
    // раса и класс — за именем героя, в «Пути героя»
    await page.locator('.hero-top .who-name').click();
    await page.locator('.drawer-title', { hasText: 'Путь героя' }).waitFor();
    assert.match(await page.locator('.drawer .pk-rows').first().innerText(), /эльф[\s\S]*Раса[\s\S]*Чародей/i);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('создание: широкий экран — шаги с подписями, ничего не вылезает', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url + '?new=1');
  await waitReady(page);
  assert.equal(await page.locator('.mk-step-n').first().isVisible(), true);
  assert.deepEqual(await walk(page, 'create-wide'), []);
  assert.deepEqual(errors, []);
  await ctx.close();
});

/** Открыть стенд и дойти до вопроса с этим видом. @param {import('playwright').Page} page @param {string} kind */
async function reach(page, kind) {
  for (let k = 0; k < 30 && (await kindOf(page)) !== kind; k++) {
    if (await page.locator('.mk-next').isDisabled()) await page.locator('.mk-opt:not(.is-off):not(.is-on)').first().click();
    await next(page);
  }
  assert.equal(await kindOf(page), kind);
}

test('создание: покупка очками, бросок один раз, +2/+1 на выбор, черта человека', async () => {
  const ctx = await browser.newContext(PHONES[1].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url + '?new=1');
  await waitReady(page);

  // первый вопрос — мир: «Не знаю / Общая» сверху и уже стоит советом, миры и приключения группами
  assert.equal(await kindOf(page), 'camp');
  assert.equal(await page.locator('.mk-opt').first().getAttribute('data-id'), 'any');
  assert.equal(await page.locator('.mk-opt[data-id="any"]').evaluate((e) => e.classList.contains('is-on')), true);
  assert.deepEqual(await page.locator('.mk-list .part-h-n').allTextContents(), ['Миры', 'Приключения']);
  await next(page);

  // второй — с какого уровня: стоит 1, менять незачем (выше первого: raise.test.js)
  assert.equal(await kindOf(page), 'level');
  assert.equal(await page.locator('.mk-lv.is-on').innerText(), '1');
  await next(page);

  // слова под списком: нажатие открывает описание класса и умения 1 уровня
  await page.locator('.mk-opt[data-id="sorcerer"]').click();
  await page.locator('.mk-say .pk-say').click();
  await page.locator('.drawer-layer.is-open').waitFor();
  assert.match(await page.locator('.drawer-body').textContent() || '', /Использование заклинаний/);
  await page.locator('.drawer-close').click();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.drawer-layer')).hidden);

  // раса фэйри: её прибавки (+2 и +1 или три по +1) спросят после чисел
  await reach(page, 'race');
  await page.locator('.mk-body .fld-q').fill('фэйри');
  assert.equal(await page.locator('.mk-opt[data-id="elf"]').isHidden(), true, 'поиск прячет остальное');
  await page.locator('.mk-opt[data-id="fairy"]').click();

  // покупка очками
  await reach(page, 'gen');
  await page.locator('.mk-opt[data-id="buy"]').click();
  await next(page);
  assert.equal(await kindOf(page), 'scores');
  assert.match(await page.locator('.mk-hint').textContent() || '', /Осталось очков: 0 из 27/);
  const cha = page.locator('.mk-ab[data-ab="cha"]');
  const was = Number(await cha.locator('.mk-ab-v').textContent());
  await cha.locator('.k-step').first().click();
  assert.equal(Number(await cha.locator('.mk-ab-v').textContent()), was - 1);
  assert.doesNotMatch(await page.locator('.mk-hint').textContent() || '', /Осталось очков: 0/);
  await page.screenshot({ path: join(OUT_DIR, 'create-buy.png') });

  // прибавки расы спрашивают сразу за числами, к которым они идут
  await next(page);
  assert.equal(await kindOf(page), 'plus');
  // совет уже стоит (три по +1); снимаем и ставим +2 к Харизме и +1 к Ловкости
  for (const a of ['str', 'dex', 'con', 'int', 'wis', 'cha']) {
    while ((await page.locator(`.mk-ab[data-ab="${a}"] .mk-ab-v`).textContent()) !== '—') await page.locator(`.mk-ab[data-ab="${a}"]`).click();
  }
  assert.equal(await page.locator('.mk-next').isDisabled(), true);
  await page.locator('.mk-ab[data-ab="cha"]').click();
  await page.locator('.mk-ab[data-ab="cha"]').click();
  assert.equal(await page.locator('.mk-ab[data-ab="cha"] .mk-ab-v').textContent(), '+2');
  await page.locator('.mk-ab[data-ab="dex"]').click();
  assert.equal(await page.locator('.mk-next').isDisabled(), false, '+2 и +1 годится');
  // третья прибавка к +2/+1 не встаёт: подсказка говорит, что сделать
  await page.locator('.mk-ab[data-ab="str"]').click();
  assert.equal(await page.locator('.mk-ab[data-ab="str"] .mk-ab-v').textContent(), '—');
  assert.match(await page.locator('.mk-todo').textContent() || '', /снимите/);
  await page.screenshot({ path: join(OUT_DIR, 'create-plus-flex.png') });

  // бросок: один раз, кубики видны, младший отложен
  await page.locator('.mk-back').click();
  assert.equal(await kindOf(page), 'scores');
  await page.locator('.mk-back').click();
  await page.locator('.mk-opt[data-id="roll"]').click();
  await next(page);
  await page.locator('.mk-big').click();
  assert.equal(await page.locator('.mk-roll').count(), 6);
  assert.equal(await page.locator('.mk-die.is-drop').count(), 6);
  assert.equal(await page.locator('.mk-big').count(), 0, 'второй раз бросить нельзя');
  const first = await page.locator('.mk-rolls').textContent();
  // обмен чисел двумя нажатиями
  const s0 = await page.locator('.mk-ab[data-ab="str"] .mk-ab-v').textContent();
  const c0 = await page.locator('.mk-ab[data-ab="cha"] .mk-ab-v').textContent();
  await page.locator('.mk-ab[data-ab="str"]').click();
  await page.locator('.mk-ab[data-ab="cha"]').click();
  assert.equal(await page.locator('.mk-ab[data-ab="str"] .mk-ab-v').textContent(), c0);
  assert.equal(await page.locator('.mk-ab[data-ab="cha"] .mk-ab-v').textContent(), s0);
  await page.screenshot({ path: join(OUT_DIR, 'create-roll.png') });

  // перезагрузка: черновик и бросок на месте
  await page.goto(url);
  await waitReady(page);
  assert.equal(await kindOf(page), 'scores');
  assert.equal(await page.locator('.mk-rolls').textContent(), first);

  // вариант человека: черта и её «+1»
  await page.locator('.mk-step[data-step="race"]').click();
  await page.locator('.mk-body .fld-q').fill('человек');
  await page.locator('.mk-opt[data-id="human-variant"]').click();
  /** @type {string[]} */
  const seen = [];
  for (let k = 0; k < 8; k++) {
    await next(page);
    seen.push(await page.locator('.step-h-s').textContent() || '');
    if ((await kindOf(page)) === 'pick' && (await page.locator('.mk-opt[data-id="alert"]').count())) break;
  }
  assert.ok(await page.locator('.mk-opt[data-id="alert"]').count(), 'список черт: ' + seen.join(' / '));
  await page.locator('.mk-body .fld-q').fill('внимательный');
  await page.locator('.mk-opt[data-id="observant"]').click();
  await next(page);
  assert.equal(await kindOf(page), 'plus', 'полуторная черта спрашивает «+1 к чему»');
  await page.screenshot({ path: join(OUT_DIR, 'create-feat-plus.png') });

  // «Начать заново» стирает только после вопроса
  await page.locator('.mk-reset').click();
  assert.match(await page.locator('.app-notice').innerText(), /Начать заново\?/);
  assert.equal(await kindOf(page), 'plus');
  await page.locator('.app-notice .ask-yes').click();
  assert.equal(await kindOf(page), 'camp', 'заново — снова с выбора мира');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('создание: итог не говорит «Всё готово», пока не всё отвечено; имя просят написать', async () => {
  const ctx = await browser.newContext(PHONES[0].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url + '?new=1');
  assert.equal(await waitReady(page), '1');
  // пройти всё, кроме имени, и открыть итог, как после возвращения к черновику
  for (let k = 0; k < 40 && (await kindOf(page)) !== 'text'; k++) {
    if (await page.locator('.mk-next').isDisabled()) await page.locator('.mk-opt:not(.is-off):not(.is-on)').first().click();
    await next(page);
  }
  assert.equal(await page.locator('.mk-todo').textContent(), 'Напишите имя.');
  await page.locator('.mk-input').fill('И');
  assert.equal(await page.locator('.mk-todo').textContent(), '');
  await page.locator('.mk-input').fill('');
  assert.equal(await page.locator('.mk-todo').textContent(), 'Напишите имя.');
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('app-create-draft') || '{}');
    localStorage.setItem('app-create-draft', JSON.stringify({ ...s, cur: 'done' }));
  });
  await page.goto(url);
  assert.equal(await waitReady(page), '1');
  assert.equal(await kindOf(page), 'done');
  assert.doesNotMatch(await page.locator('.mk-head').innerText(), /Всё готово/);
  assert.ok(await page.locator('.mk-next').isDisabled());
  await page.locator('.mk-left button', { hasText: 'Имя' }).click();
  assert.equal(await kindOf(page), 'text');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('клавиатура открыта на маленьком телефоне: найденное видно, выбрал, и «Дальше» снова на месте', async () => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 615 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + '?make=1');
  await waitReady(page);
  const find = page.locator('.mk-opts > .fld-find input');
  await find.tap();
  // клавиатура заняла низ: Chrome на андроиде сжимает окно
  await page.setViewportSize({ width: 360, height: 340 });
  await find.fill('равн');
  await page.locator('.mk-foot').waitFor({ state: 'hidden' });
  const seen = await page.evaluate(() => {
    const o = [...document.querySelectorAll('.mk-list .mk-opt')].find((e) => /Равника/.test(e.textContent || '') && e.getClientRects().length);
    const r = o?.getBoundingClientRect(), l = document.querySelector('.mk-list')?.getBoundingClientRect();
    return !!r && !!l && r.top >= l.top - 1 && r.bottom <= l.bottom + 1 && r.bottom <= innerHeight;
  });
  assert.equal(seen, true, 'найденная «Равника» не видна целиком');
  await page.screenshot({ path: join(OUT_DIR, 'create-keyboard.png') });
  await page.locator('.mk-list .mk-opt', { hasText: 'Равника' }).tap();
  assert.equal(await find.evaluate((e) => e === document.activeElement), false, 'после выбора клавиатура осталась');
  await page.setViewportSize({ width: 360, height: 615 });
  await page.locator('.mk-next').waitFor({ state: 'visible' });
  // клавиатуру убрали кнопкой «назад», а курсор остался в поле: кнопки всё равно вернулись
  await find.tap();
  await page.setViewportSize({ width: 360, height: 340 });
  await page.locator('.mk-foot').waitFor({ state: 'hidden' });
  await page.setViewportSize({ width: 360, height: 615 });
  await page.locator('.mk-next').waitFor({ state: 'visible' });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('создание: расу находят с опиской и по облику, а чего мир не предлагает, видно и можно взять', async () => {
  const ctx = await browser.newContext(PHONES[0].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url + '?new=1');
  await waitReady(page);
  await page.locator('.mk-opt[data-id="greyhawk"]').click();
  for (let k = 0; k < 12 && await kindOf(page) !== 'race'; k++) {
    for (let j = 0; j < 12 && await page.locator('.mk-next').isDisabled(); j++) await page.locator('.mk-opt:not(.is-off):not(.is-on):visible').first().click();
    await next(page);
  }
  const titles = await page.locator('.pk-sec').evaluateAll((l) => l.map((e) => e.textContent || ''));
  assert.ok(!titles.some((t) => t.includes('Аннигиляции')), 'название приключения над расами не стоит');
  assert.equal(await page.locator('.mk-opt[data-id="grung"]').isVisible(), false, 'чужое для мира свёрнуто');
  const find = page.locator('.mk-opts .fld-find input');
  for (const w of ['лягушка', 'гронг']) {
    await find.fill(w);
    assert.deepEqual(await page.locator('.mk-opt:visible').evaluateAll((l) => l.map((e) => /** @type {HTMLElement} */ (e).dataset.id)), ['grung'], w);
  }
  await page.locator('.mk-opt[data-id="grung"]').click();
  assert.match(await page.locator('.mk-say').textContent() || '', /если мастер разрешил/);
  await find.fill('');
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.mk-opt[data-id="grung"]').isVisible(), true, 'выбранное не спряталось');
  const cut = await page.locator('.mk-opt:visible .ft-card-nm, .mk-opt:visible .ft-card-h').evaluateAll((l) => l.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
  assert.deepEqual(cut, [], 'после поиска имена и подписи целиком');
  assert.deepEqual(await layout(page), []);
  await next(page);
  assert.notEqual(await kindOf(page), 'race');
  assert.deepEqual(errors, []);
  await ctx.close();
});
