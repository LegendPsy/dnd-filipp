// УЧЕБНАЯ ТРЕВОГА, участок «Отдых, время, запасы, состояния, «Персонаж»» (2027-01-02): код портили нарочно и смотрели,
// заметят ли проверки. Здесь то, чего не замечал никто. После нажатия сверяется сам герой, а не только вид окна.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { ctxOf, heroOf, levels, openStand } from '../helpers/alarm-stand.js';
import { hero as hero24 } from '../rules/feats24-hero.js';
import { restGain, longSpan } from '../../engine/ui/rest.js';
import { endsOf } from '../../engine/ui/ends.js';
import { defGroups, profGroups, profList, quietList } from '../../engine/ui/tabs/character.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { [server, browser] = await Promise.all([startServer(), launch()]); });
after(async () => { await browser?.close(); await server?.close(); });
/** @param {any} hero @param {string} [tab] */
const open = (hero, tab) => openStand({ browser, appUrl: server.appUrl }, hero, tab);

const BOOK = ['identify', 'mage-armor', 'magic-missile', 'shield', 'sleep', 'thunderwave', 'detect-magic', 'feather-fall', 'burning-hands', 'charm-person', 'alarm', 'grease', 'fog-cloud', 'color-spray'];
const PREP = BOOK.slice(0, 7); // 5 уровень + Интеллект 16 (+3) = 8 мест, одно свободно
const LV = levels('wizard', 5).map((x, i) => ({ ...x, picks: i ? { 'wizard-spellbook': BOOK.slice(4 + i * 2, 6 + i * 2), ...(i === 3 ? { asi: { ab: { con: 2 } }, 'wizard-cantrips': ['ray-of-frost'] } : {}) } : { 'wizard-spellbook': BOOK.slice(0, 6), 'wizard-skills': ['arcana', 'history'], 'wizard-cantrips': ['fire-bolt', 'light', 'mage-hand'] } }));
/** Волшебник 5 уровня, у которого выбрано всё. @param {any} [state] @param {any} [o] */
const mage = (state = {}, o = {}) => heroOf(LV, { ...o, build: { picks: { 'human-language': ['elvish'], 'acolyte-langs': ['dwarvish', 'giant'] }, ...o.build }, state: { hp: { cur: 20, temp: 0 }, prep: { wizard: PREP }, book: { wizard: BOOK }, ...state } });

// ——— что вернётся и что закончится ———

test('«Вернётся»: хиты, кости, круги, истощение, заряды и ячейки договора названы верными числами', () => {
  const wand = { uid: 'w', id: 'wand-of-magic-missiles', ch: 3 };
  const full = ctxOf(mage()).sheet.hp.max;
  // потрачено три кости из пяти: долгий отдых возвращает половину уровня, две
  const c = ctxOf(mage({ hp: { cur: 10, temp: 0 }, slots: { used: { 1: 2, 3: 1 } }, exh: 2, hd: { 6: 3 } }, { items: [wand] }));
  assert.deepEqual(restGain(c, 'long').back, [`хиты 10 → ${full}`, 'кости хитов +2', 'ячейки I, III круга', 'истощение 2 → 1', 'заряды: Волшебная палочка снарядов']);
  const lock = heroOf(levels('warlock', 5), { state: { hp: { cur: 5, temp: 0 }, res: { 'pact-slots': 1 } } });
  assert.deepEqual(restGain(ctxOf(lock), 'short').back, ['ячейки договора']);
});

test('«Закончится»: эффект, состояние, облик, призванный и временные хиты названы, а то, что осталось, нет', () => {
  const c = ctxOf(mage());
  const was = { act: [{ id: 'mage-armor', src: 'spell' }, { id: 'shield', src: 'spell' }], cond: [{ id: 'prone' }, { id: 'poisoned' }], form: { id: 'brown-bear' }, sum: [{ uid: 'a', id: 'wolf', name: 'Клык' }, { uid: 'b', id: 'owl' }], hp: { temp: 7 } };
  const left = { act: [{ id: 'shield', src: 'spell' }], cond: [{ id: 'poisoned' }], sum: [{ uid: 'b', id: 'owl' }], hp: { temp: 0 } };
  assert.deepEqual(endsOf(c, was, left), ['«Доспехи мага»', '«Сбитый с ног»', 'облик «Бурый медведь»', '«Клык»', 'временные хиты 7']);
  assert.deepEqual(endsOf(c, was, was), []);
});

test('долгий отдых: у человека 8 часов, у эльфа 4', () => {
  assert.equal(longSpan(ctxOf(mage()).sheet), '8 часов');
  assert.equal(longSpan(ctxOf(mage({}, { build: { race: 'elf', sub: 'high' } })).sheet), '4 часа');
});

// ——— окно «Отдых» ———

test('короткий отдых: тратится столько костей, сколько выбрали', async () => {
  const s = await open(mage({ hp: { cur: 1, temp: 0 } }));
  await s.open('.rest-moon');
  await s.tap('[data-rest="short"].ft-card');
  for (let i = 0; i < 3; i++) await s.tap('[aria-label$="на одну больше"]');
  await s.tap('.nw-pane:not(.is-off) .go');
  await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.hd?.[6]);
  const st = (await s.now()).state;
  assert.equal(st.hd[6], 3);
  assert.ok(st.hp.cur >= 1 + 3 * 2, `три кости с +1: ${st.hp.cur}`);
  await s.done();
});

test('Ходок туманов: вдали от ночлега отдых без спасброска, рядом со спасброском', async () => {
  for (const far of [true, false]) {
    const h = hero24('mist-walker');
    h.state = { ...h.state, hp: { cur: 5, temp: 0 } };
    const s = await open(h);
    await s.open('.rest-moon');
    await s.tap('[data-rest="short"].ft-card');
    if (far) await s.tap('[data-modes="far"] .mode-sw-b', 'Дальше');
    await s.tap('.nw-pane:not(.is-off) [aria-label$="на одну больше"]');
    await s.tap('.nw-pane:not(.is-off) .go');
    await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log?.length);
    const log = (await s.now()).log;
    assert.equal(log.some((/** @type {any} */ e) => e.kind === 'save'), !far, far ? 'вдали спасброска нет' : 'рядом спасбросок есть');
    await s.done();
  }
});

test('заклинания на день: выбранное записано, сверх счёта не взять; луна зовёт после каждого отдыха, пока окно не открыли', async () => {
  const s = await open(mage());
  const sign = () => s.page.locator('.foot-row .rest-moon').getAttribute('aria-label');
  const mine = async () => [...(await s.now()).state.prep.wizard].sort();
  // до отдыха: выбор и сам отдых одной кнопкой
  await s.open('.rest-moon');
  await s.tap('.rest-prep .nw-b', 'Отдохнуть и сменить');
  await s.tap('.ft-card', 'Падение пёрышком');
  await s.tap('.ft-card', 'Огненные ладони'); // девятое: мест восемь
  await s.tap('.go', 'Отдохнуть с этими');
  assert.deepEqual(await mine(), [...PREP, 'feather-fall'].sort());
  assert.equal((await s.now()).state.hp.cur, ctxOf(mage()).sheet.hp.max, 'и отдых был');
  assert.match(await sign() || '', /есть что сделать/);
  // после отдыха: сменить отдельно, окно само закрылось
  await s.open('.rest-moon');
  await s.tap('.rest-prep .nw-b', /^Сменить/);
  await s.tap('.ft-card', 'Опознание');
  await s.tap('.ft-card', 'Огненные ладони');
  await s.tap('.go', 'Готово');
  assert.deepEqual(await mine(), [...PREP.slice(1), 'feather-fall', 'burning-hands'].sort());
  assert.equal(await s.page.locator('.drawer-layer.is-open').count(), 0, 'выбрали, и окно закрылось');
  assert.equal(await sign(), 'Отдых', 'окно открывали: звать больше не о чем');
  await s.open('.rest-moon');
  await s.tap('.nw-pane:not(.is-off) .go');
  assert.match(await sign() || '', /есть что сделать/, 'новый отдых зовёт снова');
  await s.done();
});

test('выбор на день не сделан: луна говорит об этом; выбранный вариант записан', async () => {
  const s = await open(heroOf(levels('warlock', 10, 'fiend', 0), { state: { hp: { cur: 40, temp: 0 } } }));
  assert.equal(await s.page.locator('.foot-row .rest-moon').getAttribute('aria-label'), 'Отдых: есть несделанный выбор');
  await s.open('.rest-moon');
  await s.tap('[data-pick="fiendish-resilience"] .nw-b');
  await s.page.locator('.app-notice button', { hasText: 'Огонь' }).first().click();
  await s.page.waitForTimeout(350);
  assert.equal((await s.now()).state.modes['fiendish-resilience'], 'fire');
  // отдохнули: можно сменить, и записан новый вид урона
  await s.play({ t: 'rest.short' });
  await s.shut();
  await s.open('.rest-moon');
  await s.tap('[data-pick="fiendish-resilience"] .nw-b', 'Сменить');
  await s.page.locator('.app-notice button', { hasText: 'Холод' }).first().click();
  await s.page.waitForTimeout(350);
  assert.equal((await s.now()).state.modes['fiendish-resilience'], 'cold');
  await s.done();
});

test('«В начале отдыха»: друид Круга снов видит свой Очаг', async () => {
  const s = await open(heroOf(levels('druid', 6, 'circle-of-dreams', 1), { state: { hp: { cur: 30, temp: 0 } } }));
  await s.open('.rest-moon');
  assert.equal(await s.page.locator('.drawer.is-in [data-deeds="start"] [data-act="hearth-of-moonlight-and-shadow"]').count(), 1);
  await s.done();
});

test('«Прошло время»: 10 минут заклинание переживает, 8 часов нет, и окно называет его', async () => {
  const s = await open(mage());
  await s.play({ t: 'cast', spell: 'mage-armor', slot: 1, opts: { self: true } });
  const on = async () => ((await s.now()).state.act || []).some((/** @type {any} */ a) => a.id === 'mage-armor' || a.spell === 'mage-armor');
  assert.equal(await on(), true);
  await s.open('.rest-moon');
  await s.tap('[data-modes="spans"] .mode-sw-b', '10 мин');
  assert.equal(await on(), true);
  await s.open('.rest-moon');
  await s.tap('[data-modes="spans"] .mode-sw-b', '8 часов');
  assert.equal(await on(), false);
  assert.match(await s.words('.fx-time .gr-todo'), /Прошло: 8 часов\. Закончилось: «Доспехи мага»\./);
  await s.done();
});

// ——— запасы рукой ———

test('ячейки рукой: каждая строка правит свой круг, созданные сверх обычных видны', async () => {
  const s = await open(mage({ slots: { used: {}, extra: { 2: 1 } } }), 'fight');
  await s.open('button.tk-slots');
  const row = (/** @type {number} */ i) => s.page.locator('.drawer.is-in .fx-row').nth(i);
  assert.match(await row(1).locator('.rs-left').getAttribute('aria-label') || '', /осталось 4 из 4/, 'три своих и одна созданная');
  await row(1).locator('.k-step').first().click();
  await s.page.waitForTimeout(350);
  assert.deepEqual((await s.now()).state.slots.used, { 2: 1 });
  await s.done();
});

test('ячейки договора колдуна рукой тратятся и возвращаются', async () => {
  const s = await open(heroOf(levels('warlock', 5), { state: { hp: { cur: 30, temp: 0 } } }), 'fight');
  await s.open('button.tk-slots');
  const used = async () => (await s.now()).state.res?.['pact-slots'] || 0;
  await s.tap('.fx-row .k-step');
  assert.equal(await used(), 1);
  await s.page.locator('.drawer.is-in .fx-row .k-step').last().click();
  await s.page.waitForTimeout(350);
  assert.equal(await used(), 0);
  await s.done();
});

test('кости хитов героя двух классов: правится кость того размера, который открыли', async () => {
  const s = await open(heroOf([...levels('wizard', 2), ...levels('fighter', 3).map((x) => ({ ...x, hp: 'avg' }))], { state: { hp: { cur: 20, temp: 0 } } }));
  for (const d of [10, 6]) {
    await s.open('.foot-stocks');
    await s.tap('.p2-st[data-res="hd"]');
    await s.tap(`.p2-st[data-res="hd${d}"]`);
    await s.tap('.fx-row .k-step');
    await s.shut();
    assert.deepEqual((await s.now()).state.hd, d === 10 ? { 10: 1 } : { 6: 1, 10: 1 });
  }
  await s.done();
});

test('переброс за вдохновение: из двух кубиков перебрасывается тот, который нажали', async () => {
  const s = await open({ ...mage({ insp: 1 }), house: { rules: { insp_any: true } } });
  await s.play({ t: 'roll.free', dice: '1d6 + 1d8' });
  const was = (await s.now()).log.at(-1).dice;
  await s.open('.foot-row .insp-star');
  await s.tap('.use-btn', 'Выбрать бросок');
  await s.tap('.pk-row[data-roll]');
  await s.tap('button', /^к8/);
  const h = await s.now(), dice = h.log.at(-1).dice;
  assert.equal(h.state.insp || 0, 0);
  assert.equal(dice[0].v, was[0].v, 'к6 цел');
  assert.equal(dice[0].was, undefined);
  assert.equal(dice[1].was, was[1].v, 'к8 брошен заново');
  await s.done();
});

// ——— состояния, яды и болезни ———

test('«Состояния»: «Применить» снимает, включает и меняет истощение; кнопка внизу говорит о нём', async () => {
  const s = await open(mage({ cond: [{ id: 'prone' }, { id: 'frightened' }], exh: 1 }));
  await s.open('.foot-cond');
  await s.tap('[data-cond="prone"] .cond-tile-n');
  await s.tap('[data-cond="poisoned"] .cond-tile-n');
  await s.page.locator('.drawer.is-in .cond-exh .k-step').last().click();
  await s.page.waitForTimeout(350);
  await s.tap('.cond-apply');
  const st = (await s.now()).state;
  assert.deepEqual(st.cond.map((/** @type {any} */ c) => c.id).sort(), ['frightened', 'poisoned']);
  assert.equal(st.exh, 2);
  assert.match(await s.page.locator('.foot-row .foot-cond').getAttribute('aria-label') || '', /Истощение 2/);
  await s.done();
});

test('«Яды и болезни»: снимается тот, который нажали; новый записан со своим названием', async () => {
  const s = await open(mage({ cond: [{ id: 'poisoned', by: 'укус паука' }, { id: 'poisoned', by: 'дротик' }] }));
  const poisons = async () => ((await s.now()).state.cond || []).map((/** @type {any} */ c) => c.by);
  // дело сделано, окно закрывается само: каждый раз открываем заново
  const ills = async () => { await s.shut(); await s.open('.foot-cond'); await s.tap('button', 'Яды и болезни'); };
  await ills();
  await s.page.locator('.drawer.is-in .ills .pk-row').filter({ hasText: /дротик/i }).locator('button').click();
  await s.page.waitForTimeout(350);
  assert.deepEqual(await poisons(), ['укус паука']);
  await ills();
  await s.page.fill('.drawer.is-in .ills-new input', 'Грибы');
  await s.tap('.go', 'Записать');
  assert.deepEqual(await poisons(), ['укус паука', 'Грибы']);
  await ills();
  await s.tap('[data-modes="ill"] .mode-sw-b', 'Болезнь');
  await s.page.fill('.drawer.is-in .ills-new input', 'Лихорадка');
  await s.tap('.go', 'Записать');
  const sick = await s.now();
  assert.match(JSON.stringify(sick.state), /Лихорадка/);
  assert.deepEqual(await poisons(), ['укус паука', 'Грибы'], 'болезнь не яд');
  await ills();
  await s.page.locator('.drawer.is-in .ills .pk-row').filter({ hasText: /Лихорадка/i }).locator('button').click();
  await s.page.waitForTimeout(350);
  assert.doesNotMatch(JSON.stringify((await s.now()).state), /Лихорадка/);
  await s.done();
});

// ——— числа «Персонажа» ———

test('владения: доспехи своим словом, виды оружия посчитаны честно, двойное мастерство сказано', () => {
  const v = (/** @type {any} */ h) => Object.fromEntries(profList(ctxOf(h)).map((x) => [x.id, x.v]));
  assert.deepEqual(v(mage()), { weapons: '5', armor: 'Нет' });
  // всё простое (14 видов) и ещё четыре воинских
  assert.deepEqual(v(heroOf(levels('bard', 5))), { weapons: '18', armor: 'Лёгкие' });
  assert.deepEqual(v(heroOf(levels('cleric', 5, 'light-domain', 0))), { weapons: 'Простое', armor: 'Средние' });
  const rune = heroOf([...levels('fighter', 2), { cls: 'fighter', hp: 'avg', sub: 'rune-knight', picks: { 'rune-carver': ['fire-rune', 'frost-rune'], 'rune-carver-runes': ['fire-rune', 'frost-rune'], runes: ['fire-rune', 'frost-rune'] } }]);
  const c = ctxOf(rune);
  assert.ok(c.sheet.prof.toolsExp.length, 'у рыцаря рун с руной огня двойное мастерство');
  for (const id of c.sheet.prof.toolsExp) assert.ok(profGroups(c)[0][1].includes(`${c.rules.items.get(id).n} (бонус мастерства вдвое)`), id);
});

test('уязвимость стоит среди защит: доспех уязвимости, дробящий удар держит, колющий и рубящий ранят вдвое', () => {
  const c = ctxOf(heroOf(levels('fighter', 5), { items: [{ uid: 'a', id: 'armor-of-vulnerability-bludgeoning', eq: 'armor', att: true, cu: true }] }));
  const g = Object.fromEntries(defGroups(c).map((x) => [x.n, x.xs.map((y) => y.d)]));
  assert.deepEqual(g, { Сопротивление: ['blunt'], Уязвимость: ['pierce', 'slash'] });
});

test('числа «Персонажа»: плитки и «Откуда» говорят числа листа', async () => {
  // полурослик-плут: маленький, воровские инструменты; накинута «Длинная поступь»
  const h = heroOf([...levels('rogue', 3, 'arcane-trickster', 2)], { build: { race: 'halfling', sub: 'lightfoot' }, state: { hp: { cur: 20, temp: 0 } } });
  const s = await open(h), L = ctxOf(h).sheet;
  const tile = async (/** @type {string} */ k) => (await s.page.locator(`.p2-cell[data-k="${k}"]`).innerText()).replace(/\s+/g, ' ');
  assert.notEqual(L.passive.insight, L.passive.perception, 'герой выбран так, что числа разные');
  for (const p of ['perception', 'insight', 'investigation']) assert.match(await tile('pas.' + p), new RegExp(`\\b${L.passive[p]}$`), p);
  const mag = L.spellcasting[0];
  assert.match(await tile('dc.' + mag.cls), new RegExp(`\\b${mag.dc}$`));
  assert.match(await tile('atk.' + mag.cls), new RegExp(`\\+${mag.atk}$`));
  await s.open(`.p2-cell[data-k="dc.${mag.cls}"]`);
  assert.match(await s.words(), new RegExp(`Откуда ${mag.dc}: 8, бонус мастерства ${L.pb}, Интеллект \\+${mag.mod}(?!, прочее)`));
  await s.shut();
  await s.open('.p2-cell[data-k="speed"]');
  assert.match(await s.words(), /Размер: Маленький/i);
  await s.shut();
  // проверка Мудрости бросает Мудрость
  await s.open('.p2-cell[data-k="ab.wis"]');
  await s.tap('.rolls button', 'Проверка');
  await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log?.length);
  assert.equal((await s.now()).log.at(-1).ab, 'wis');
  await s.shut();
  // инструмент: бонус мастерства входит в сам бросок
  await s.open('.p2-cell[data-k="prof.tools"]');
  await s.tap('button', 'Бросить: Воровские инструменты');
  await s.tap('.rolls button', 'Ловкость');
  await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log?.length > 1);
  const e = (await s.now()).log.at(-1);
  assert.deepEqual([e.ab, e.tool], ['dex', 'thieves-tools']);
  await s.done();
});

test('сдвинутая скорость: «Откуда» называет прибавку, «обычно» без состояний, виновник назван', async () => {
  const s = await open(heroOf(levels('monk', 5), { state: { hp: { cur: 30, temp: 0 }, exh: 2 } }));
  // монах 5 уровня: 30 и ещё 10; вторая ступень истощения режет пополам
  await s.open('.p2-cell[data-k="speed"]');
  assert.match(await s.words(), /Откуда 20: раса героя 30, помехи −10/);
  assert.match(await s.words('.p2-chg-note'), /Сейчас 20 футов?, обычно 40 футов?\. Меняет: Истощение\./);
  await s.shut();
  await s.done();
});

test('полёт и тёмное зрение: на плитке их собственное число', () => {
  const q = (/** @type {any} */ h) => Object.fromEntries(quietList(ctxOf(h)).map((x) => [x.id, x.v]));
  const bird = q(heroOf(levels('fighter', 1), { build: { race: 'aarakocra' } }));
  assert.equal(bird['speed.fly'], '50');
  assert.equal(q(heroOf(levels('fighter', 1), { build: { race: 'elf', sub: 'drow' } }))['sense.darkvision'], '120');
});

test('защиты: окно говорит, откуда каждая; ярость отмечена как действующая сейчас', async () => {
  const s = await open(heroOf(levels('barbarian', 5), { build: { race: 'dwarf', sub: 'hill' }, state: { hp: { cur: 40, temp: 0 } } }));
  assert.equal(await s.page.locator('.p2-def .is-now').count(), 0);
  await s.play({ t: 'use', act: 'rage' });
  await s.open('.p2-def[data-def="Сопротивление"] .tag-l');
  const t = await s.words();
  assert.match(t, /Яд Откуда: Дварфийская устойчивость/);
  assert.match(t, /Рубящий Откуда: Ярость/);
  assert.match(await s.words('.p2-chg-note'), /Сейчас, пока действует эффект: Дробящий, Колющий, Рубящий\./);
  await s.done();
});

test('инициатива бросается инициативой, мастерство называет свой уровень, запас умения правится сам', async () => {
  const s = await open(heroOf(levels('fighter', 5), { state: { hp: { cur: 30, temp: 0 } } }));
  await s.open('.p2-cell[data-k="init"]');
  await s.tap('.rolls button', 'Бросить инициативу');
  await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log?.length);
  assert.equal((await s.now()).log.at(-1).kind, 'init');
  await s.shut();
  await s.open('.p2-cell[data-k="pb"]');
  assert.match(await s.words(), /Откуда \+3: 5 уровень героя/);
  await s.shut();
  await s.open('.foot-stocks');
  await s.tap('.p2-st[data-res="action-surge"]');
  await s.tap('.fx-row .k-step');
  const st = (await s.now()).state;
  assert.deepEqual([st.res, st.hd || {}], [{ 'action-surge': 1 }, {}]);
  await s.done();
});

test('«Состояния»: от чего у героя иммунитет, не включится, и окно говорит об этом заранее', async () => {
  const s = await open(heroOf(levels('monk', 10), { state: { hp: { cur: 50, temp: 0 } } }));
  await s.open('.foot-cond');
  await s.tap('[data-cond="poisoned"] .cond-tile-n');
  assert.equal(await s.words('.cond-sum'), 'Не включится: Отравленный.');
  assert.equal(await s.page.locator('.drawer.is-in .cond-apply').isDisabled(), true);
  assert.deepEqual((await s.now()).state.cond || [], []);
  await s.done();
});

test('скорость: тяжёлый доспех не по Силе объяснён; в облике «Откуда» называет облик', async () => {
  const s = await open(heroOf(levels('fighter', 3), { build: { base: { str: 8, dex: 14, con: 15, int: 13, wis: 12, cha: 10 } }, state: { hp: { cur: 20, temp: 0 } }, items: [{ uid: 'p', id: 'plate-armor', eq: 'armor' }] }));
  await s.open('.p2-cell[data-k="speed"]');
  assert.match(await s.words(), /Откуда 20: раса героя 30, помехи −10/);
  assert.match(await s.words('[data-why="speed-armor"]'), /не хватает Силы/);
  await s.done();
  const d = await open(heroOf(levels('druid', 4), { state: { hp: { cur: 25, temp: 0 } } }));
  await d.play({ t: 'form.enter', creature: 'wolf', via: 'wild-shape' });
  await d.open('.p2-cell[data-k="speed"]');
  assert.match(await d.words(), /Откуда 40: облик «Волк»/);
  await d.done();
});

test('два класса заклинателей: окно сложности называет свой класс; необученному доспехам сказано, чем это грозит', async () => {
  const s = await open(heroOf([...levels('wizard', 2), ...levels('sorcerer', 2).map((x) => ({ ...x, hp: 'avg' }))], { state: { hp: { cur: 15, temp: 0 } } }));
  for (const [cls, n] of [['wizard', 'Волшебник'], ['sorcerer', 'Чародей']]) {
    await s.open(`.p2-cell[data-k="dc.${cls}"]`);
    assert.equal(await s.words('.drawer-sub'), n);
    await s.shut();
  }
  await s.open('.p2-cell[data-k="prof.armor"]');
  assert.match(await s.words(), /не обучен.*колдовать нельзя/);
  await s.done();
});

test('«Отдых», когда отдыхать нельзя или нечем лечиться: вместо кнопки сказано, что делать', async () => {
  const s = await open(mage({ hp: { cur: 0, temp: 0 } }));
  await s.open('.rest-moon');
  assert.equal(await s.page.locator('.drawer.is-in .nw-pane .go', { hasText: 'Отдохнуть' }).count(), 0, 'на нуле хитов отдых не предлагают');
  assert.match(await s.words('.rest-no'), /Сначала вылечите героя/);
  await s.done();
  const d = await open(mage({ hd: { 6: 5 } }));
  await d.open('.rest-moon');
  await d.tap('[data-rest="short"].ft-card');
  assert.match(await d.words('.nw-pane:not(.is-off)'), /Костей хитов не осталось/);
  assert.equal(await d.page.locator('.drawer.is-in .rest-hd').count(), 0);
  await d.done();
});
