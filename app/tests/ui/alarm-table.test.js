// УЧЕБНАЯ ТРЕВОГА, участок ««Мастер разрешил», «Правила стола», «Отыгрыш»» (2027-01-02): код портили нарочно и смотрели,
// заметят ли проверки. Здесь то, чего не замечал никто. После нажатия сверяется сам герой, а не только вид окна.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { textsOf } from '../../engine/ui/texts.js';
import { ctxOf, heroOf, levels, openStand, TOP } from '../helpers/alarm-stand.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { [server, browser] = await Promise.all([startServer(), launch()]); });
after(async () => { await browser?.close(); await server?.close(); });
/** @param {any} hero @param {string} [tab] */
const open = (hero, tab) => openStand({ browser, appUrl: server.appUrl }, hero, tab);
/** @typedef {Awaited<ReturnType<typeof open>>} Stand */

/** Воин 4 уровня с «Везунчиком». @param {any} [o] */
const lucky = (o = {}) => heroOf(levels('fighter', 4).map((x, i) => (i === 3 ? { ...x, picks: { asi: { feat: 'lucky' } } } : x)), { ...o, house: { opt: { feats: true }, ...o.house }, state: { hp: { cur: 30, temp: 0 }, ...o.state } });
/** Дверь «Настроек». @param {Stand} s @param {'gm' | 'table'} id */
const door = async (s, id) => { await s.shut(); await s.open('.hero-top .ft-gear'); await s.tap(`.lr-door[data-door="${id}"]`); };
/** Слова на самой двери. @param {Stand} s @param {'gm' | 'table'} id */
const doorSays = async (s, id) => { await s.shut(); await s.open('.hero-top .ft-gear'); return s.words(`.lr-door[data-door="${id}"]`); };
/** @param {Stand} s */
const house = async (s) => (await s.now()).house || {};

// ——— «Мастер разрешил» ———

test('числа от мастера: каждое нажатие прибавляет свой шаг, «по правилам» остаётся числом из книги', async () => {
  const s = await open(lucky()), book = ctxOf(lucky()).sheet;
  const sheet = async () => ctxOf(await s.now()).sheet;
  await door(s, 'gm');
  await s.tap('.pk-row[data-gm="ab"]');
  const more = async (/** @type {string} */ id, n = 1) => { for (let i = 0; i < n; i++) await s.page.locator(`${TOP} .pk-row[data-id="${id}"] .k-step`).last().click(); await s.page.waitForTimeout(150); };
  await more('ac', 2);
  await more('hp.max', 3);
  await more('speed.walk.add', 2);
  await more('init');
  const L = await sheet();
  assert.deepEqual([L.ac - book.ac, L.hp.max - book.hp.max, L.speed.walk - book.speed.walk, L.init - book.init], [2, 3, 10, 1]);
  assert.match(await s.words('.pk-row[data-id="ac"]'), new RegExp(`по правилам ${book.ac}, мастер \\+2`));
  assert.match(await s.words('.pk-row[data-id="speed.walk.add"]'), new RegExp(`по правилам ${book.speed.walk}, мастер \\+10`));
  await s.done();
});

test('характеристика от мастера: не выше 30, «+» у потолка погашен', async () => {
  const h = lucky();
  h.build.gm = [{ k: 'ab', id: 'int', v: 13, at: 4 }];
  const s = await open(h);
  await door(s, 'gm');
  await s.tap('.pk-row[data-gm="ab"]');
  const plus = s.page.locator(`${TOP} .pk-row[data-id="int"] .k-step`).last();
  await plus.click();
  await s.page.waitForTimeout(150);
  assert.equal(ctxOf(await s.now()).sheet.scores.int, 30);
  assert.equal(await plus.isDisabled(), true);
  await s.done();
});

test('навык по кругу: владеет, компетентность, нет; разрешённое забирают вторым нажатием', async () => {
  const s = await open(lucky());
  const L = async () => ctxOf(await s.now()).sheet;
  await door(s, 'gm');
  await s.tap('.pk-row[data-gm="skill"]');
  const arcana = async () => (await L()).skills.arcana.prof;
  assert.equal(await arcana(), 0);
  for (const want of [1, 2, 0]) { await s.tap('.ft-card[data-id="arcana"]'); assert.equal(await arcana(), want); }
  await s.shut();
  await door(s, 'gm');
  await s.tap('.pk-row[data-gm="lang"]');
  await s.page.fill(`${TOP} .fld-find input`, 'эльф');
  const elf = async () => (await L()).langs.includes('elvish');
  await s.tap('.ft-card[data-id="elvish"]');
  assert.equal(await elf(), true);
  await s.tap('.ft-card[data-id="elvish"]');
  assert.equal(await elf(), false);
  await s.done();
});

test('навык забрали раньше, чем взяли компетентность: сказано, что она повисла; разрешение на второй класс забирается', async () => {
  const h = heroOf(levels('rogue', 1, undefined, 0, { 'rogue-skills': ['stealth', 'acrobatics', 'deception', 'perception'], 'rogue-expertise-pick': ['rogue-expertise-stealth', 'rogue-expertise-acrobatics'] }), { state: { hp: { cur: 8, temp: 0 } } });
  h.build.gm = [{ k: 'skill', id: 'stealth', v: 0, at: 1, from: ['pick:rogue-skills'] }, { k: 'cls', id: 'bard', v: 1, at: 1 }];
  const s = await open(h);
  await door(s, 'gm');
  await s.tap('.pk-row[data-gm="cls"]');
  await s.tap('.ft-card[data-id="bard"]');
  await s.tap('.lv-link', 'Забрать разрешение');
  assert.deepEqual((await s.now()).build.gm.map((/** @type {any} */ g) => g.k), ['skill']);
  await door(s, 'gm');
  await s.tap('.pk-row[data-gm="skill"]');
  assert.match(await s.words('.gm-lean'), /^Компетентность удваивает владение, а его нет: Скрытность\.$/);
  await s.tap('.ft-card[data-id="stealth"]');
  assert.ok(ctxOf(await s.now()).sheet.skills.stealth.prof > 0);
  assert.equal(await s.words('.gm-lean'), '', 'вернули навык, и предупреждение ушло');
  await s.done();
});

// ——— «Правила стола» ———

test('домашнее правило включается и выключается, каждое пишется на своё место', async () => {
  const s = await open(lucky());
  await door(s, 'table');
  await s.tap('.pk-row[data-sect="house"]');
  await s.tap('.pk-row[data-rule="hp_avg"]');
  assert.equal((await house(s)).rules?.hp_avg, true);
  assert.match(await s.words('.pk-row[data-rule="hp_avg"]'), /включено/);
  await s.tap('.pk-row[data-rule="hp_avg"]');
  assert.notEqual((await house(s)).rules?.hp_avg, true);
  assert.match(await s.words('.pk-row[data-rule="hp_avg"]'), /выключено/);
  await s.tap('.pk-row[data-rule="multi"]');
  assert.equal((await house(s)).opt?.multi, true);
  await s.tap('.pk-row[data-rule="multi"]');
  assert.notEqual((await house(s)).opt?.multi, true);
  await s.done();
});

test('волна ждёт таблицы: домашнее правило тоже не меняется, сказано почему', async () => {
  const h = heroOf(levels('sorcerer', 3, 'wild-magic', 0), { state: { hp: { cur: 15, temp: 0 }, surge: { table: 'wild-surge', rolls: [], due: true } } });
  const s = await open(h), was = await house(s);
  await door(s, 'table');
  await s.tap('.pk-row[data-sect="house"]');
  await s.tap('.pk-row[data-rule="hp_avg"]');
  assert.deepEqual(await house(s), was);
  assert.match(await s.words('.tb-note'), /Волна дикой магии уже случилась/);
  await s.done();
});

test('раздел книги «Ни одного» снимает только его; плитку снимают и берут обратно; дверь считает книгу исключением', async () => {
  const s = await open(lucky());
  await door(s, 'table');
  await s.tap('.pk-row[data-sect="books"]');
  await s.tap('.pk-row[data-book="xge"]');
  await s.tap('.pk-row[data-part="feat"]');
  await s.tap('[data-modes="book"] [data-mode="no"]');
  const rules = async () => { const c = ctxOf(await s.now()); return { c, no: (/** @type {string} */ k) => c.rules.table.now(c.hero, k) }; };
  let r = await rules();
  const first = r.c.rules.table.items().find((/** @type {any} */ i) => i.book === 'xge' && i.kind === 'feat').k;
  const spell = r.c.rules.table.items().find((/** @type {any} */ i) => i.book === 'xge' && i.kind === 'spell').k;
  assert.deepEqual([r.no(first), r.no(spell)], ['no', 'yes'], 'черт нет, заклинания остались');
  for (const want of ['yes', 'no', 'yes']) {
    await s.tap(`.ft-card[data-key="${first}"] .ft-card-h`);
    r = await rules();
    assert.equal(r.no(first), want);
  }
  assert.match(await doorSays(s, 'table'), /Правила 2014 года, 1 исключение/);
  await s.done();
});

test('страница вещи: «Не берём» записано и сказано, что у героя она останется; очки удачи названы верным числом', async () => {
  const s = await open(lucky());
  await door(s, 'table');
  await s.tap('.pk-row[data-sect="feat"]');
  await s.tap('.ft-card[data-key="feat:lucky"]');
  // 2024: очков удачи столько, сколько бонус мастерства, на 4 уровне два; 2014: три
  for (const [year, n] of [['2024', 2], ['2014', 3]]) {
    await s.tap(`[data-modes="table"] [data-mode="${year}"]`);
    assert.match(await s.words('.tb-mine'), new RegExp(`очков удачи: ${n}\\.`));
  }
  await s.tap('[data-modes="table"] [data-mode="no"]');
  const c = ctxOf(await s.now());
  assert.equal(c.rules.table.now(c.hero, 'feat:lucky'), 'no');
  assert.match(await s.words('.tb-mine'), /У вашего героя это уже есть и останется/);
  assert.ok(c.sheet.feats.some((/** @type {any} */ f) => f.id === 'lucky'));
  await s.done();
});

// ——— «Отыгрыш» ———

test('характер: каждое поле пишется в себя', async () => {
  const s = await open(lucky(), 'talk');
  const want = /** @type {Record<string, string>} */ ({});
  for (const k of ['traits', 'ideals', 'bonds', 'flaws']) {
    await s.open(`.rl-way[data-about="${k}"]`);
    await s.page.fill(`${TOP} textarea`, want[k] = `слова ${k}`);
    await s.tap('.go', 'Сохранить');
    assert.deepEqual((await s.now()).who.about, want);
  }
  await s.done();
});

test('записи: правка меняет ту же запись; прежние заметки перекладываются и удаляются целиком', async () => {
  const old = () => lucky({ who: { about: { notes: 'Старое: ключ у мельника.' }, notes: [{ id: 'n1', cat: 'Люди', n: 'Орм', t: 'Трактирщик' }] } });
  const s = await open(old(), 'talk');
  const who = async () => (await s.now()).who;
  await s.open('.rl-row[data-note="n1"]');
  await s.tap('.go', 'Изменить');
  await s.page.fill(`${TOP} [name="text"]`, 'Трактирщик, должен нам 10 зм');
  await s.tap('.go', 'Сохранить');
  assert.deepEqual((await who()).notes.map((/** @type {any} */ x) => [x.id, x.cat, x.n, x.t]), [['n1', 'Люди', 'Орм', 'Трактирщик, должен нам 10 зм']]);
  await s.open('.rl-row[data-note="old"]');
  await s.tap('.go', 'Изменить');
  await s.tap('[data-modes="cat"] .mode-sw-b', 'Места');
  await s.tap('.go', 'Сохранить');
  const now = await who();
  assert.equal(now.about?.notes || '', '', 'прежнее поле опустело');
  assert.deepEqual(now.notes.slice(1).map((/** @type {any} */ x) => [x.cat, x.t]), [['Места', 'Старое: ключ у мельника.']]);
  await s.done();

  const d = await open(old(), 'talk');
  await d.open('.rl-row[data-note="old"]');
  await d.tap('.rp-del');
  await d.yes();
  const left = (await d.now()).who;
  assert.equal(left.about?.notes || '', '');
  assert.equal(left.notes.length, 1, 'остальные записи целы');
  await d.done();
});

test('языки: разрешённый мастером назван в окне; в облике зверя сказано, что герой не говорит', async () => {
  const h = lucky();
  h.build.gm = [{ k: 'lang', id: 'elvish', v: 1, at: 4 }];
  const s = await open(h, 'talk');
  await s.open('.rl-langs');
  assert.match(await s.words(), /Мастер решил иначе, чем в книге\. Разрешил: Эльфийский/);
  await s.done();
  const d = await open(heroOf(levels('druid', 4), { state: { hp: { cur: 25, temp: 0 } } }), 'talk');
  assert.doesNotMatch(await d.page.locator('.rl-langs').innerText(), /не говорите/);
  await d.play({ t: 'form.enter', creature: 'wolf', via: 'wild-shape' });
  assert.match(await d.page.locator('.rl-langs').innerText(), /не говорите/);
  await d.done();
});

test('«Кто я»: раса, её разновидность, предыстория и мировоззрение рассказаны', async () => {
  const h = lucky({ who: { align: 'cn' }, build: { race: 'elf', sub: 'wood', bg: 'acolyte' } });
  const s = await open(h, 'talk'), W = textsOf(ctxOf(h).rules);
  await s.open('.rl-who .tag-l');
  const t = await s.words(), flat = (/** @type {any} */ x) => (x?.f || x?.s || '').split('\n')[0].replace(/[\s\u00a0]+/g, ' ').trim();
  for (const x of [W.race('elf'), W.race('elf/wood'), W.bg('acolyte')]) { assert.ok(flat(x)); assert.ok(t.includes(flat(x)), flat(x).slice(0, 60)); }
  assert.match(t, /Своя свобода дороже всего/);
  await s.done();
});
