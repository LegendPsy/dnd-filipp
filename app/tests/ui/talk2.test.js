// «Отыгрыш» версии 2.0 (engine/ui/tabs/talk2.js; Алексей 2026-12-23: «версию 2.0 усовершенствованную… раздела отыгрыша»).
// Что здесь держится:
//   • нынешний вид не задет: без переключателя стоит прежняя вкладка, с ним — новая;
//   • слова игрока и начало записей видны сразу, «+ Запись» всегда на экране, «Роль / Записи» докатывают лист и не бывают мёртвыми;
//   • записать можно без имени и без выбора категории; недописанное не теряется; правка, удаление, поиск идут через ядро;
//   • две кнопки вкладки не открывают одно и то же;
//   • умение предыстории и «в разговоре» стоят общей плиткой; любая раса и предыстория правил, герои всех классов: ничего
//     не обрезано, текст от 11 точек, нажимаемое от 44.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, MIN_FONT, MIN_TAP } from '../helpers/touch.js';
import { scanLook } from '../helpers/sweep.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { nameFromText, noteGist } from '../../engine/ui/tabs/talk2.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let old;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); old = await launch({ ui: '1' }); browser = await launch({ ui: '2' }); });
after(async () => { await old?.close(); await browser?.close(); await server?.close(); });

const bundle = rules2014();
const NARROW = PHONES[0]; // Galaxy S8, 360 точек
const LONG = 'Говорю быстро и много, особенно когда страшно, и любую ложь начинаю с правды, чтобы самому в неё поверить. '.repeat(3).trim();

/** Тестовый чародей с характером и записями. @param {number} [n] сколько записей @returns {any} */
function full(n = 5) {
  const h = structuredClone(/** @type {any} */ (FIXTURE.hero));
  h.who = { ...h.who, align: 'cn',
    about: { traits: LONG, ideals: 'Свобода важнее золота.', bonds: 'Сестра Лира осталась в порту.', flaws: 'Не могу пройти мимо чужого кошелька.' },
    notes: Array.from({ length: n }, (_, i) => ({ id: `n${i + 1}`, cat: ['Люди', 'Места'][i % 2], n: `Запись ${i + 1}`, t: i === 3 ? 'Старая мельница за рекой, на чердаке спрятан ключ от склепа.' : 'Должен нам 10 зм.' })) };
  return h;
}

/** @param {import('playwright').Browser} b @param {any} hero @param {typeof PHONES[number]} [ph] */
async function openTalk(b, hero, ph = NARROW) {
  const ctx = await b.newContext({ ...ph.options, hasTouch: true });
  await ctx.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, hero);
  const page = await ctx.newPage();
  /** @type {string[]} */ const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
  assert.equal(await waitReady(page), '1');
  await page.waitForTimeout(120);
  return { page, errs, close: () => ctx.close() };
}
/** @param {import('playwright').Page} page */
const closed = (page) => page.waitForFunction(() => !document.querySelector('.drawer-layer .drawer.is-in'));
/** @param {import('playwright').Page} page */
const save = async (page) => { await page.locator('.drawer .go', { hasText: 'Сохранить' }).tap(); };
/** @param {import('playwright').Page} page */
const look = async (page) => [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, { minFont: MIN_FONT, minTap: MIN_TAP })];

test('имя записи из текста и начало текста в строке', () => {
  assert.equal(nameFromText('Дочь мельника.'), 'Дочь мельника');
  assert.equal(nameFromText('Орм хромает. Знает всех в порту и должен нам десять золотых.'), 'Орм хромает');
  assert.equal(nameFromText('Кузнец Торвальд обещал починить меч к пятнице'), 'Кузнец Торвальд обещал починить меч');
  assert.ok(nameFromText('а'.repeat(90)).length <= 40);
  assert.equal(nameFromText('  \n '), '');
  assert.equal(noteGist('Должен нам\n10 зм.', ''), 'Должен нам 10 зм.');
  assert.equal(noteGist('Орм хромает. Знает всех.', '', 'Орм хромает'), 'Знает всех.');
  assert.equal(noteGist('Мирабелла в городе', '', 'Мира'), 'Мирабелла в городе', 'имя внутри другого слова не отрезается');
  assert.match(noteGist('Старая мельница за рекой, на чердаке спрятан ключ', 'ключ'), /^….*ключ$/);
});

test('нынешний вид не задет: без переключателя прежняя вкладка, в версии 2.0 новая', async () => {
  const a = await openTalk(old, full());
  assert.equal(await a.page.locator('.talk.role').count(), 1);
  assert.equal(await a.page.locator('.rl').count(), 0);
  await a.close();
  const b = await openTalk(browser, full());
  assert.equal(await b.page.locator('.rl').count(), 1);
  assert.equal(await b.page.locator('.talk').count(), 0);
  assert.deepEqual(b.errs, []);
  await b.close();
});

test('четыре телефона: характер виден, низ на экране, «Роль / Записи» только когда есть что докатывать', { timeout: 120000 }, async () => {
  for (const ph of PHONES) {
    for (const [tag, hero] of /** @type {[string, any][]} */ ([['пустой', FIXTURE.hero], ['с записями', full(14)]])) {
      const { page, errs, close } = await openTalk(browser, hero, ph);
      const g = await page.evaluate(() => {
        const box = (/** @type {string} */ s) => { const r = /** @type {Element} */ (document.querySelector(s)).getBoundingClientRect(); return { t: r.top, b: r.bottom, h: r.height }; };
        const top = /** @type {HTMLElement} */ (document.querySelector('.rl-top'));
        return {
          ways: [...document.querySelectorAll('.rl-way')].map((e) => { const r = e.getBoundingClientRect(); return { b: r.bottom, h: Math.round(r.height), w: Math.round(r.width) }; }),
          add: box('.rl-add'), bar: box('.tabbar'), top: box('.rl-top'), rolls: top.scrollHeight - top.clientHeight > 2,
          seg: !(/** @type {HTMLElement} */ (document.querySelector('.rl-seg')).hidden), wide: document.documentElement.scrollWidth - innerWidth,
        };
      });
      const at = `${tag}, ${ph.name}`;
      assert.deepEqual(errs, [], at);
      assert.equal(g.ways.length, 4, at);
      assert.equal(g.ways[0].h, g.ways[1].h, `пара в ряду одной высоты — ${at}`);
      assert.equal(new Set(g.ways.map((w) => w.w)).size, 1, `места характера одной ширины — ${at}`);
      assert.ok(g.ways[3].b <= g.top.b, `все четыре места характера на первом экране — ${at}`);
      assert.ok(g.add.h >= MIN_TAP && g.add.b <= g.bar.t + 1 && g.add.t >= g.top.b, `«+ Запись» на экране под листом — ${at}`);
      assert.equal(g.seg, g.rolls, `переключатель ровно тогда, когда лист листается — ${at}`);
      assert.ok(g.wide <= 0, at);
      if (g.rolls) {
        const on = () => page.locator('.rl-seg-b.is-on').innerText();
        assert.match(await on(), /Роль/, at);
        await page.locator('.rl-seg-b').nth(1).tap();
        await page.waitForFunction(() => /Записи/.test(document.querySelector('.rl-seg-b.is-on')?.textContent || ''));
        await page.locator('.rl-seg-b').nth(0).tap();
        await page.waitForFunction(() => document.querySelector('.rl-top')?.scrollTop === 0);
        assert.match(await on(), /Роль/, at);
      }
      await close();
    }
  }
});

test('две кнопки не делают одно и то же: у каждой своё окно', { timeout: 120000 }, async () => {
  const { page, errs, close } = await openTalk(browser, full());
  const sel = '.rl button:not(.rl-seg-b)';
  const count = await page.locator(sel).count();
  /** @type {Set<string>} */ const seen = new Set();
  for (let i = 0; i < count; i++) {
    await page.locator(sel).nth(i).evaluate((x) => /** @type {HTMLElement} */ (x).click());
    await page.locator('.drawer.is-in .drawer-title').waitFor();
    const title = (await page.locator('.drawer.is-in .drawer-title').innerText()).trim();
    assert.ok(!seen.has(title), `окно «${title}» открывают две кнопки`);
    seen.add(title);
    await page.locator('.drawer.is-in .drawer-close').click();
    await closed(page);
  }
  assert.ok(seen.size >= 12, `окон открыто: ${seen.size}`);
  assert.deepEqual(errs, []);
  await close();
});

test('характер: пустое место зовёт вписать, недописанное не теряется, заполненное читается и правится', { timeout: 60000 }, async () => {
  const { page, errs, close } = await openTalk(browser, FIXTURE.hero);
  const cell = page.locator('.rl-way[data-about="ideals"]');
  assert.match(await cell.innerText(), /вписать/);
  await cell.tap();
  assert.ok(await page.locator('.rl-ask li').count() >= 2, 'вопросы помогают придумать');
  await page.fill('.rl-ta', 'Свобода важнее');
  await page.tap('.drawer.is-in .drawer-close');
  await closed(page);
  assert.match(await cell.innerText(), /вписать/, 'не сохранено — на листе не появилось');
  await cell.tap();
  assert.equal(await page.inputValue('.rl-ta'), 'Свобода важнее', 'недописанное на месте');
  await page.tap('.rl-anew');
  assert.equal(await page.inputValue('.rl-ta'), '', '«Начать заново» возвращает сохранённое');
  await page.fill('.rl-ta', 'Свобода важнее золота.');
  await save(page);
  await closed(page);
  assert.match(await cell.innerText(), /Свобода важнее золота\./);
  await cell.tap();
  assert.equal(await page.locator('.drawer.is-in textarea').count(), 0, 'заполненное сначала читают');
  await page.locator('.drawer.is-in .go', { hasText: 'Изменить' }).tap();
  await page.fill('.rl-ta', '');
  await save(page);
  await closed(page);
  assert.match(await cell.innerText(), /вписать/, 'стёртое поле снова пустое');
  assert.deepEqual(errs, []);
  await close();
});

test('записи: без имени, своя категория, правка, поиск, удаление', { timeout: 90000 }, async () => {
  const { page, errs, close } = await openTalk(browser, full(7));
  assert.equal(await page.locator('.rl-find').count(), 0, 'семь записей видно и без поиска');
  // пусто — слова, что сделать
  await page.tap('.rl-add');
  await save(page);
  assert.equal(await page.locator('.drawer.is-in .drawer-foot').innerText(), 'Напишите название или текст.');
  // только текст: имя из его начала, категория уже выбрана
  await page.fill('.drawer.is-in [name="text"]', 'Кузнец Торвальд обещал починить меч к пятнице');
  await page.locator('.rl-form .ft-chip', { hasText: 'Своя' }).tap();
  await save(page);
  assert.match(await page.locator('.drawer.is-in .drawer-foot').innerText(), /категорию/);
  await page.fill('.drawer.is-in [name="cat"]', 'Мастера');
  await save(page);
  await closed(page);
  const row = page.locator('.rl-cat[data-cat="Мастера"] .rl-row');
  assert.equal(await row.locator('.rl-row-n').innerText(), 'Кузнец Торвальд обещал починить меч');
  assert.equal(await row.locator('.rl-row-t').innerText(), 'к пятнице');
  assert.match(await row.getAttribute('class') || '', /is-fresh/);
  const seen = await row.evaluate((e) => { const a = e.getBoundingClientRect(), b = /** @type {Element} */ (document.querySelector('.rl-top')).getBoundingClientRect(); return a.top >= b.top && a.bottom <= b.bottom; });
  assert.ok(seen, 'лист докатился до новой записи');
  // поиск по тексту: находится то место, где слово стоит
  await page.fill('.rl-find', 'КЛЮЧ');
  assert.equal(await page.locator('.rl-row').count(), 1);
  assert.match(await page.locator('.rl-row-t').innerText(), /ключ/);
  await page.fill('.rl-find', 'дракон');
  assert.match(await page.locator('.rl-none').innerText(), /другое слово/);
  await page.fill('.rl-find', '');
  assert.equal(await page.locator('.rl-row').count(), 8);
  // правка: другая категория
  await page.locator('.rl-row[data-note="n1"]').tap();
  await page.locator('.drawer.is-in .go', { hasText: 'Изменить' }).tap();
  assert.equal(await page.inputValue('.drawer.is-in [name="n"]'), 'Запись 1');
  await page.locator('.rl-form .ft-chip[data-cat="Места"]').tap();
  await save(page);
  await closed(page);
  assert.equal(await page.locator('.rl-cat[data-cat="Места"] .rl-row[data-note="n1"]').count(), 1);
  // удаление со второго нажатия
  await page.locator('.rl-row[data-note="n1"]').tap();
  await page.tap('.drawer.is-in .rp-del');
  await page.tap('.drawer.is-in .rp-del');
  await closed(page);
  assert.equal(await page.locator('.rl-row').count(), 7);
  assert.deepEqual(errs, []);
  await close();
});

/** Проверить экран сверху и снизу. @param {import('playwright').Page} page @param {string} tag @param {Map<string, string>} bad */
async function scan(page, tag, bad) {
  for (const y of [0, 1e5]) {
    await page.evaluate((v) => { /** @type {HTMLElement} */ (document.querySelector('.rl-top')).scrollTop = v; }, y);
    await page.waitForTimeout(40);
    for (const x of await look(page)) {
      const k = `${x.kind} | ${x.sel}`;
      if (!bad.has(k)) bad.set(k, `${k}: «${x.text}» ${x.v} — ${tag}`);
    }
  }
}

const RACES = bundle.races.flatMap((/** @type {any} */ r) => (r.subs?.length ? r.subs.map((/** @type {any} */ s) => [r.id, s.id]) : [[r.id, undefined]]));
for (let part = 0; part < 2; part++) {
  test(`любая раса и предыстория правил: метки и плитки «вне боя» целиком (часть ${part + 1} из 2)`, { timeout: 300000 }, async () => {
    /** @type {Map<string, string>} */ const bad = new Map();
    const n = Math.max(RACES.length, bundle.backgrounds.length);
    for (let i = part; i < n; i += 2) {
      const h = full(3);
      const [race, sub] = RACES[i % RACES.length];
      const bg = bundle.backgrounds[i % bundle.backgrounds.length];
      h.build = { ...h.build, race, bg: bg.id };
      if (sub) h.build.sub = sub; else delete h.build.sub;
      const { page, errs, close } = await openTalk(browser, h);
      const tag = `${race}${sub ? '/' + sub : ''}, ${bg.n}`;
      assert.deepEqual(errs, [], tag);
      assert.equal(await page.locator('.rl-who .p2-tag').count(), 3, tag);
      if (bg.feats?.length) assert.ok(await page.locator('.rl-help .ft-card').count() >= 1, `умение предыстории на листе — ${tag}`);
      await scan(page, tag, bad);
      await close();
    }
    assert.deepEqual([...bad.values()], [], 'находки обхода рас и предысторий');
  });
}

test('герои всех 13 классов на 1, 11 и 20 уровне: ничего не обрезано, всё под палец', { timeout: 300000 }, async () => {
  /** @type {Map<string, string>} */ const bad = new Map();
  for (const cls of bundle.classes) {
    const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id);
    /** @type {[string, any][]} */ const list = [];
    [1, 11, 20].forEach((lvl, i) => walk(subs[i % subs.length].id, bundle, (l, hero) => { if (l === lvl) list.push([`${cls.n} ${lvl}`, { ...structuredClone(hero), who: { ...full(9).who, name: 'Герой' } }]); }, cls.id));
    for (const [tag, hero] of list) {
      const { page, errs, close } = await openTalk(browser, hero);
      assert.deepEqual(errs, [], tag);
      await scan(page, tag, bad);
      await close();
    }
  }
  assert.deepEqual([...bad.values()], [], 'находки обхода «Отыгрыша» 2.0');
});
