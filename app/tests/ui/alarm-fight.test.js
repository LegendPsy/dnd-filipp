// Учебная тревога, участок «Бой» (2027-01-02): код «Боя» нарочно портили по одному месту, и эти поломки не замечала ни одна
// проверка: кнопка нажималась, окно отвечало как надо, а в герое записывалось не то. Поэтому здесь после нажатия сверяется
// сам герой (journal.hero), а слова окна только там, где они и есть итог.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { openUse, NOTICE } from '../helpers/notice.js';
import { openRight } from '../helpers/magic.js';
import { PHONES } from '../helpers/phones.js';
import { standRules } from '../../stand/sheet/rules.js';
import { apply } from '../../engine/core/apply.js';
import { featHero, two } from '../helpers/feat-heroes.js';
import { DRUID14 } from '../../samples/druid14.js';
import { SORC5 } from '../../samples/sorc5.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];

/**
 * Герой одного класса. @param {string} cls @param {number} n уровень @param {string} sub @param {number} at на каком уровне подкласс
 * @param {any[]} items @param {any} [more] поверх build
 */
const heroOf = (cls, n, sub, at, items, more = {}) => ({
  fmt: 1, id: 'alarm-' + cls, edition: '2014', books: 'all', who: { name: 'Проба' },
  build: {
    gen: 'array', base: { str: 15, dex: 14, con: 13, int: 10, wis: 12, cha: 8 }, race: 'human', bg: 'acolyte', picks: {},
    lv: Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(i === at - 1 ? { sub } : {}), picks: {} })), ...more,
  },
  state: { hp: { cur: 40, temp: 0 } }, bag: { items },
});
const FIGHTER = () => heroOf('fighter', 5, 'champion', 3, [{ uid: 'a1', id: 'longbow', eq: 'both', rdy: true }, { uid: 'a2', id: 'arrow', n: 20 }, { uid: 'a3', id: 'longsword', rdy: true }]);

const FOES = [{ id: 'f1', n: 'Орк', hp: { cur: 100, max: 100 } }, { id: 'f2', n: 'Гоблин', hp: { cur: 100, max: 100 } }];
const warlock = () => {
  const h = heroOf('warlock', 5, 'the-fiend', 1, []);
  Object.assign(h.build.lv[0].picks, { 'warlock-cantrips': ['eldritch-blast', 'mage-hand'], 'warlock-spells': ['hex', 'hellish-rebuke'] });
  return { ...h, state: { ...h.state, foes: structuredClone(FOES) } };
};

/** Герой, с которым это уже случилось. @param {any} hero @param {any[]} cmds */
function withActs(hero, cmds) {
  const rules = standRules();
  let h = structuredClone(hero);
  for (const c of cmds) {
    const r = apply(h, c, rules);
    assert.equal(r.no, undefined, `${c.t}: ${r.no?.n}`);
    h = r.hero;
  }
  return h;
}

/**
 * Открыть «Бой» с этим героем; кубики без 1 и 20, чтобы ответ не менялся сам (crit: к20 всегда 20).
 * @param {any} hero @param {(p: {page: import('playwright').Page, st: () => Promise<any>, log: () => Promise<any[]>, d: import('playwright').Locator, go: (t: string|RegExp) => Promise<void>}) => Promise<void>} fn @param {boolean} [crit]
 */
async function onFight(hero, fn, crit = false) {
  const ctx = await browser.newContext(PHONES[1].options);
  await ctx.addInitScript(({ h, crit }) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = crit ? 19 : 10 + (k++ % 7);
      return a;
    };
  }, { h: hero, crit });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  const d = page.locator('.drawer.is-in').last();
  await fn({
    page, d,
    st: () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state),
    log: () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log || []),
    // кнопка по словам: в открытом окне, хоть главная, хоть тихая, хоть плитка
    go: async (t) => { await page.locator('.drawer button:visible', { hasText: t }).first().click(); },
  });
  assert.deepEqual(errors, []);
  await ctx.close();
}

/** Окно закрылось само. @param {import('playwright').Page} page */
const gone = (page) => page.waitForSelector('.drawer-layer', { state: 'hidden' });

/** Открыть карточку заклинания из правой шторки. @param {import('playwright').Page} page @param {string} id */
async function openSpell(page, id) {
  await openRight(page);
  await page.locator(`.mg2 [data-spell="${id}"]:visible`).first().click();
}

/** Общее действие: открыть его страницу. @param {import('playwright').Page} page @param {string} name */
async function basic(page, name) {
  await page.locator('.ft-basic').click();
  await page.locator('.drawer .ft-btiles button', { hasText: name }).click();
}

test('подготовка: записано то, что выбрали; «Сработало» тратит реакцию, «Отменить» нет', async () => {
  await onFight(withActs(FIGHTER(), FIGHT), async ({ page, st, go }) => {
    const ready = async () => (await st()).act?.find((/** @type {any} */ a) => a.id === 'ready')?.opts;
    await basic(page, 'Подготов');
    await page.fill('.drawer input', 'гоблин выйдет');
    await page.click('.drawer [data-what="move"]');
    await go(/^Подготовить$/);
    assert.deepEqual(await ready(), { k: 'move', when: 'гоблин выйдет' });
    assert.ok((await st()).turn.used.action, 'подготовка стоит действия');
    // записали — окно закрылось само; подготовленное ждёт в «Общих действиях»
    await gone(page);
    await page.locator('.ft-basic').click();
    await go(/^Сработало$/);
    assert.equal(await ready(), undefined);
    assert.ok((await st()).turn.used.reaction, '«Сработало» стоит реакции');
  });
  await onFight(withActs(FIGHTER(), [...FIGHT, { t: 'ready', what: 'other', when: 'дверь откроется' }]), async ({ page, st, go }) => {
    await page.locator('.ft-basic').click();
    await go(/^Отменить$/);
    assert.equal((await st()).act?.some((/** @type {any} */ a) => a.id === 'ready') ?? false, false);
    assert.ok(!(await st()).turn.used.reaction, 'отмена реакцию не тратит');
  });
});

test('«Подобрать половину»: после боя стрелы возвращаются в сумку', async () => {
  const shot = { t: 'attack', with: 'a1' };
  const hero = withActs(FIGHTER(), [...FIGHT, shot, { t: 'attack', with: 'a1' }, { t: 'fight.end' }]);
  const arrows = (/** @type {any} */ h) => h.bag.items.find((/** @type {any} */ x) => x.id === 'arrow').n;
  assert.equal(arrows(hero), 18);
  await onFight(hero, async ({ page, go }) => {
    await page.locator('.ft-card[data-atk="a1"]').first().click();
    await go('Подобрать половину');
    assert.equal(arrows(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero)), 19);
  });
});

test('«Меня застали врасплох»: первый ход пропадает, и ядро это знает', async () => {
  await onFight(withActs(FIGHTER(), FIGHT), async ({ page, st, go }) => {
    await page.locator('.ft-basic').click();
    await go('Меня застали врасплох');
    assert.equal((await st()).turn.surp, true);
  });
});

test('«Высвободиться»: «Вырвались» снимает «Схваченный»', async () => {
  await onFight(withActs(FIGHTER(), [...FIGHT, { t: 'cond.on', id: 'grappled' }]), async ({ page, st, go }) => {
    await basic(page, 'Высвобо');
    await page.locator('.drawer .roll[data-skill="athletics"]').click();
    await go('Вырвались');
    assert.deepEqual((await st()).cond || [], []);
  });
});

test('Щегольство «Не вышло»: умение на герое не остаётся', async () => {
  const swash = heroOf('rogue', 13, 'swashbuckler', 3, [{ uid: 'a1', id: 'rapier', eq: 'main' }]);
  await onFight(swash, async ({ page, st, go }) => {
    await page.locator('.ft-card', { hasText: 'Щегольство' }).first().click();
    await page.locator('.drawer .roll[data-skill="persuasion"]').click();
    const on = async () => (await st()).act?.length || 0;
    await page.locator('.drawer button', { hasText: 'Не вышло' }).waitFor();
    assert.equal(await on(), 1, 'пока мастер не ответил, умение действует');
    await go('Не вышло');
    assert.equal(await on(), 0);
  });
});

/** «Действует сейчас»: выбрать плитку и нажать кнопку её панели. @param {import('playwright').Page} page @param {string} key @param {string|RegExp} n */
async function now(page, key, n) {
  if (!await page.locator('.drawer .nw').count()) await page.locator('.ft-now').first().click();
  await page.locator('.drawer .nw').waitFor();
  const tile = page.locator(`[data-now="${key}"]`);
  if (await tile.count()) await tile.click();
  await page.locator('.nw-pane:not(.is-off) button', { hasText: n }).first().click();
}

test('Лунный луч: «Спасся» вдвое меньше, «Провалил спасбросок» целиком', async () => {
  await onFight(withActs(DRUID14, [{ t: 'cast', spell: 'moonbeam', slot: 2 }]), async ({ page, log }) => {
    for (const [btn, half] of /** @type {[string, boolean][]} */ ([['Провалил спасбросок', false], ['Спасся', true]])) {
      await now(page, 'act:moonbeam', btn);
      await page.locator('.drawer', { hasText: /Лунный луч: урон \d+/ }).waitFor();
      const total = (await log()).filter((e) => e.kind === 'dmg').at(-1).total;
      const say = Number(/урон (\d+)/.exec(await page.locator('.drawer', { hasText: /Лунный луч: урон/ }).innerText())?.[1]);
      assert.equal(say, half ? Math.floor(total / 2) : total, btn);
      await page.waitForTimeout(300);
    }
  });
});

test('«Встать», «Источник страха не виден», болезнь «Снять»: всё записано в герое', async () => {
  const hero = withActs(FIGHTER(), [...FIGHT, { t: 'cond.on', id: 'prone' }, { t: 'cond.on', id: 'frightened', by: 'Дракон' }, { t: 'ill.on', n: 'Чихотка' }]);
  await onFight(hero, async ({ page, st }) => {
    await now(page, 'cond:frightened', 'Источник страха не виден');
    assert.equal((await st()).cond.find((/** @type {any} */ c) => c.id === 'frightened').far, true);
    await page.waitForTimeout(400);
    await now(page, 'ill:Чихотка', 'Снять');
    assert.deepEqual((await st()).ills || [], []);
    await page.waitForTimeout(400);
    await now(page, 'cond:prone', 'Встать');
    assert.deepEqual((await st()).cond.map((/** @type {any} */ c) => c.id), ['frightened']);
  });
});

test('«Встать» схваченному: скорость 0, герой остаётся лежать, и окно говорит почему', async () => {
  await onFight(withActs(FIGHTER(), [...FIGHT, { t: 'cond.on', id: 'grappled' }, { t: 'cond.on', id: 'prone' }]), async ({ page, st }) => {
    await now(page, 'cond:prone', 'Встать');
    await page.locator('.drawer', { hasText: 'Скорость 0: встать нельзя' }).waitFor();
    assert.deepEqual((await st()).cond.map((/** @type {any} */ c) => c.id).sort(), ['grappled', 'prone']);
  });
});

test('ждущий спасбросок концентрации: Сл считается от записанного урона, не 10', async () => {
  const hero = withActs(DRUID14, [{ t: 'cast', spell: 'moonbeam', slot: 2 }, { t: 'hp.damage', n: 26, later: true }]);
  await onFight(hero, async ({ page, st, log }) => {
    assert.equal((await st()).concDue.length, 1);
    await now(page, 'act:moonbeam', 'Бросить спасбросок за урон');
    const e = (await log()).filter((x) => x.kind === 'conc').at(-1);
    assert.equal(e.dc, 13, JSON.stringify(e));
    assert.equal((await st()).concDue?.length || 0, 0);
  });
});

test('лечение: «Себя» лечит героя, «Другого» не трогает его хиты, ячейка уходит в обоих случаях', async () => {
  for (const [who, mine] of /** @type {[string, boolean][]} */ ([['Другого', false], ['Себя', true]])) {
    await onFight(withActs(DRUID14, [{ t: 'hp.damage', n: 40 }]), async ({ page, st }) => {
      const was = await st();
      await openSpell(page, 'healing-word');
      await page.locator('.drawer [data-modes="whom"] button', { hasText: who }).click();
      await page.locator('.drawer .r3-row .r3-go').click();
      await page.waitForFunction((n) => (/** @type {any} */ (window).APP_SHEET.journal.hero.log || []).length > n, (was.log || []).length);
      const now = await st();
      assert.equal(now.hp.cur > was.hp.cur, mine, `${who}: было ${was.hp.cur}, стало ${now.hp.cur}`);
    });
  }
});

test('«−5 к атаке, +10 к урону» и «Дикий атакующий»: отмеченное доходит до бросков', async () => {
  const hero = withActs(featHero(two('great-weapon-master', {}, 'savage-attacker'), { items: [{ uid: 'w1', id: 'greatsword', eq: 'both', rdy: true }] }), FIGHT);
  await onFight(hero, async ({ page, go, log }) => {
    await page.locator('.ft-card[data-atk="w1"]').first().click();
    await page.locator('.drawer button', { hasText: '+10 к урону' }).click();
    await go(/^Бросить/);
    await go(/^Попал$/);
    await page.locator('.drawer button', { hasText: 'Дикий атакующий' }).click();
    await go(/^Бросить урон$/);
    await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.some((/** @type {any} */ e) => e.kind === 'dmg'));
    const all = await log(), atk = all.find((e) => e.kind === 'attack'), dmg = all.filter((e) => e.kind === 'dmg');
    assert.ok(atk.parts.some((/** @type {any} */ x) => x.v === -5), JSON.stringify(atk.parts));
    assert.equal(dmg.length, 2, 'кости урона брошены дважды');
    for (const e of dmg) assert.equal(e.mod, 13, JSON.stringify(e));
  });
});

test('крит из окна удара: костей урона вдвое больше', async () => {
  const hero = withActs(featHero([], { items: [{ uid: 'w1', id: 'greatsword', eq: 'both', rdy: true }] }), FIGHT);
  await onFight(hero, async ({ page, go, log }) => {
    await page.locator('.ft-card[data-atk="w1"]').first().click();
    await go(/^Бросить/);
    if (!(await log()).some((e) => e.kind === 'dmg')) await go(/крит/i);
    await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.some((/** @type {any} */ e) => e.kind === 'dmg'));
    assert.equal((await log()).find((e) => e.kind === 'dmg').dice.length, 4);
  }, true);
});

test('Палящий луч с критами: у каждого луча костей вдвое больше', async () => {
  await onFight(withActs(SORC5, FIGHT), async ({ page, go, log }) => {
    await page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').first().click();
    await openUse(page);
    await page.click(`${NOTICE} .slot-tile[data-lvl="2"]`);
    await go(/^Урон 3 лучей разом$/);
    await go(/^Бросить урон/);
    await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.some((/** @type {any} */ e) => e.kind === 'dmg'));
    assert.deepEqual((await log()).filter((e) => e.kind === 'dmg').map((e) => e.dice.length), [4, 4, 4]);
  }, true);
});

test('Мистический заряд по двум целям: урон второго луча отмеченной цели не идёт', async () => {
  const hero = withActs(warlock(), [...FIGHT, { t: 'cast', spell: 'hex', slot: 3, opts: { foe: 'f1', way: 'str' } }]);
  await onFight(hero, async ({ page, go, log, st }) => {
    const foes = async () => Object.fromEntries((await st()).foes.map((/** @type {any} */ f) => [f.id, f.hp.cur]));
    await page.locator('.ft-card[data-atk="eldritch-blast"]').first().click();
    await page.locator('.drawer .mode-sw-b[data-mode="one"]').click();
    await go(/^Использовать$/);
    await go('Бросить луч 1 из 2');
    await page.locator('.drawer [data-modes="mark"] button:visible', { hasText: 'Другой' }).click();
    await go('Бросить луч 2 из 2');
    await go('Попали все');
    await go(/^Урон 2 лучей разом$/);
    const roll = page.locator('.drawer button:visible', { hasText: /^Бросить урон/ });
    if (await roll.count()) await roll.first().click();
    await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.some((/** @type {any} */ e) => e.kind === 'dmg'));
    const dmg = (await log()).filter((e) => e.kind === 'dmg'), rays = dmg.filter((e) => e.tags[0] === 'force');
    assert.equal(rays.length, 2, JSON.stringify(dmg));
    // луч в отмеченного и к6 «Сглаза»; второй луч полетел в другого, о чьих хитах лист не знает
    assert.deepEqual(await foes(), { f1: 100 - dmg.reduce((n, e) => n + e.total, 0) + rays[1].total, f2: 100 });
  });
});

test('Смертельный удар: «Провалила» снимает с цели ещё столько же', async () => {
  const hero = withActs(heroOf('rogue', 17, 'assassin', 3, [{ uid: 'a1', id: 'rapier', eq: 'main', rdy: true }]), FIGHT);
  hero.state.foes = structuredClone(FOES).map((f) => ({ ...f, surp: true }));
  await onFight(hero, async ({ page, go, st }) => {
    await page.locator('.ft-card[data-atk="a1"]').first().click();
    await go(/^Бросить/);
    await go(/^Попал$/);
    const roll = page.locator('.drawer button:visible', { hasText: /^Бросить урон/ });
    if (await roll.count()) await roll.first().click();
    const orc = async () => (await st()).foes[0].hp.cur;
    await page.locator('.drawer button', { hasText: 'Провалила' }).waitFor();
    const once = 100 - await orc();
    assert.ok(once > 0);
    await go('Провалила');
    assert.equal(await orc(), 100 - 2 * once);
  });
});

test('«Меня воскресил мастер»: хитов ровно столько, сколько он назвал', async () => {
  const dead = withActs(FIGHTER(), [{ t: 'hp.damage', n: 500 }]);
  await onFight(dead, async ({ page, go, st }) => {
    await page.locator('.vit-hp').first().click();
    await page.fill('.drawer .fld-num, .drawer input[type="number"]', '7');
    await go('Меня воскресил мастер');
    assert.equal((await st()).hp.cur, 7);
  });
});

test('«Меня стабилизировали»: кубик не бросается, провалов не прибавилось', async () => {
  const down = withActs(FIGHTER(), [{ t: 'hp.damage', n: 40 }]);
  await onFight(down, async ({ page, go, st, log }) => {
    assert.equal((await st()).hp.cur, 0);
    const n = (await log()).length;
    await page.locator('.vit-hp').first().click();
    await go('Меня стабилизировали');
    assert.equal((await log()).length, n);
    assert.ok(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.sheet.death?.stable ?? /** @type {any} */ (window).APP_SHEET.journal.hero.state.stable), JSON.stringify(await st()));
  });
});

test('брошено два одинаковых: «Поднять» возвращает оба', async () => {
  const hero = withActs(heroOf('fighter', 5, 'champion', 3, [{ uid: 'a1', id: 'handaxe', eq: 'main', rdy: true }, { uid: 'a2', id: 'handaxe', eq: 'off', rdy: true }]),
    [...FIGHT, { t: 'attack', with: 'a1', throw: true }, { t: 'attack', with: 'a2', throw: true }]);
  const away = (/** @type {any} */ h) => h.bag.items.filter((/** @type {any} */ x) => x.away).length;
  assert.equal(away(hero), 2);
  await onFight(hero, async ({ page }) => {
    await page.locator('.ft-card[data-atk="a1"]').first().click();
    await page.locator('.drawer button', { hasText: /^Поднят/ }).first().click();
    assert.equal(away(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero)), 0);
  });
});

test('«Закончить» в свой ход стоит столько, сколько сказано в умении', async () => {
  const angry = withActs(heroOf('barbarian', 5, 'berserker', 3, [{ uid: 'a1', id: 'greataxe', eq: 'both' }]), [...FIGHT, { t: 'use', act: 'rage' }, { t: 'turn.end', rage: true }, { t: 'turn.start' }]);
  await onFight(angry, async ({ page, st }) => {
    assert.ok(!(await st()).turn.used.bonus);
    await now(page, 'act:rage', /^Закончить$/);
    assert.deepEqual((await st()).act || [], []);
    assert.ok((await st()).turn.used.bonus, 'закончить Ярость раньше срока стоит бонусного действия');
  });
});

test('заклинание из палочки: уходит заряд, ячейка цела', async () => {
  const mage = heroOf('wizard', 5, 'evocation', 2, [{ uid: 'a1', id: 'wand-of-web', eq: 'main', att: true }]);
  Object.assign(mage.state, { book: { wizard: ['web', 'shield'] }, prep: { wizard: ['web', 'shield'] } });
  await onFight(mage, async ({ page, st }) => {
    await openSpell(page, 'web');
    await openUse(page);
    await page.locator(`${NOTICE} button`, { hasText: /заряд/i }).first().click();
    await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.act?.some((/** @type {any} */ a) => a.id === 'web'));
    const s = await st(), it = await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.bag.items[0]);
    assert.deepEqual(s.slots || {}, {}, 'ячейки целы');
    assert.ok(JSON.stringify([s, it]).match(/"(charges|used|ch)"/), JSON.stringify([s, it]));
  });
});

test('«Состояния»: снято, поставлено и истощение записаны разом', async () => {
  const hero = withActs(FIGHTER(), [{ t: 'cond.on', id: 'poisoned' }, { t: 'cond.on', id: 'blinded' }]);
  await onFight(hero, async ({ page, st }) => {
    await page.locator('.foot-cond:visible').first().click();
    await page.click('.drawer [data-cond="blinded"]');
    await page.click('.drawer [data-cond="deafened"]');
    await page.locator('.drawer button', { hasText: /^\+$/ }).click();
    await page.click('.drawer .cond-apply');
    const s = await st();
    assert.deepEqual(s.cond.map((/** @type {any} */ c) => c.id).sort(), ['deafened', 'poisoned']);
    assert.equal(s.exh, 1);
  });
});

test('вдохновение по книге: «Бросить с вдохновением» уходит в атаку с «Боя» и тратится', async () => {
  const hero = withActs(FIGHTER(), FIGHT);
  hero.state.insp = 1;
  await onFight(hero, async ({ page, go, st, log }) => {
    await page.locator('.insp-star:visible').first().click();
    await go('Бросить с вдохновением');
    await gone(page);
    await page.locator('.ft-card[data-atk="a3"]').first().click();
    await go(/^Бросить/);
    const e = (await log()).find((x) => x.kind === 'attack');
    assert.equal(e.adv, 1, JSON.stringify(e));
    assert.ok(!(await st()).insp, 'вдохновение потрачено');
  });
});

test('Божественная кара отмечена после попадания: её кости в уроне, ячейка ушла', async () => {
  const pal = withActs(heroOf('paladin', 5, 'oath-of-devotion', 3, [{ uid: 'a1', id: 'longsword', eq: 'main', rdy: true }]), FIGHT);
  await onFight(pal, async ({ page, go, st, log }) => {
    await page.locator('.ft-card[data-atk="a1"]').first().click();
    await go(/^Бросить/);
    await go(/^Попал$/);
    await page.locator('.drawer [data-add="divine-smite"]').click();
    await go(/^Бросить урон$/);
    await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.some((/** @type {any} */ e) => e.kind === 'dmg'));
    const dmg = (await log()).filter((e) => e.kind === 'dmg');
    assert.ok(dmg.some((e) => e.tags[0] === 'rad' && e.dice.length >= 2), JSON.stringify(dmg));
    assert.deepEqual((await st()).slots.used, { 1: 1 });
  });
});
