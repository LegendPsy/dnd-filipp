// Последняя сверка правил 2014, шаг 5б: существа и общие правила (Бестиарий, Книга игрока, Котёл Таши, книги приключений).
// Каждая исправленная семья: что приложение теперь делает само. Числа остальных сверены в ведомости (tests/sources/ledger).
import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, D, hero, run, FIGHT } from './final-kit.js';
import { apply } from '../../engine/core/apply.js';

const cr = (/** @type {string} */ id) => /** @type {any} */ (rules.creatures.get(id));
const acts = (/** @type {any} */ x) => [...(x.actions || []), ...(x.bonus || []), ...(x.reactions || [])];
const actOf = (/** @type {string} */ id, /** @type {string} */ a) => acts(cr(id)).find((/** @type {any} */ y) => y.id === a);
const sum = (/** @type {any} */ h) => D(h).sum[0];

/** Герой с одним призванным. @param {string} id @param {any} [more] @returns {any} */
function withOne(id, more = {}) {
  const h = hero('druid', 9);
  h.state.sum = [{ uid: 's1', id, via: 'conjure-animals', slot: 5, cls: 'druid', hp: { cur: 30 }, turn: 'own-init', order: 'none', ...more }];
  return h;
}
/** Одна команда призванному, ответ целиком. @param {any} h @param {string} t @param {any} [more] @param {number[]} [vals] @returns {any} */
function tell(h, t, more = {}, vals = []) {
  let i = 0;
  const r = /** @type {any} */ (apply(h, { t: `summon.${t}`, uid: 's1', ...more }, rules, { src: () => (vals[i++] ?? 1) - 1 }));
  assert.equal(r.no, undefined, `${t}: ${r.no?.n}`);
  return r;
}
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => /** @type {any} */ (apply(h, { uid: 's1', ...cmd }, rules, { src: () => 0 })).no;
/** Сколько выпало уроном по видам. @param {any} r @returns {[string, number][]} */
const dealt = (r) => (r.out.rolls || r.out.use.rolls).map((/** @type {string} */ id) => r.hero.log.find((/** @type {any} */ e) => e.id === id)).map((/** @type {any} */ e) => [e.tags[0], e.total]);

// ——— последствия: бросают потом, хода не тратят ———

test('последствия стали кнопками: кость, вид урона, хода не тратят', () => {
  /** @type {[string, string, string, string][]} */
  const list = [
    ['giant-frog', 'giant-frog-acid', '2d4', 'acid'], ['giant-toad', 'giant-toad-acid', '3d6', 'acid'], ['stirge', 'stirge-drink', '1d4 + 3', 'none'],
    ['fire-elemental', 'fire-elemental-heat', '1d10', 'fire'], ['fire-elemental', 'fire-elemental-burn', '1d10', 'fire'],
    ['water-elemental', 'water-elemental-drown', '2d8 + 4', 'blunt'], ['air-elemental', 'air-elemental-crash', '2d6', 'blunt'],
    ['magmin', 'magmin-burn', '1d6', 'fire'], ['annis-hag', 'annis-hag-crush', '9d6 + 5', 'blunt'], ['vrock', 'vrock-spores-harm', '1d10', 'poi'],
    ['bearded-devil', 'bearded-devil-wound', '1d10', 'none'], ['barbed-devil', 'barbed-devil-spikes', '1d10', 'pierce'], ['chain-devil', 'chain-devil-grip', '2d6', 'pierce'],
    ['azer', 'azer-heat', '1d10', 'fire'], ['salamander', 'salamander-touched', '2d6', 'fire'], ['fire-snake', 'fire-snake-heat', '1d6', 'fire'],
    ['specter', 'specter-stuck', '1d10', 'force'], ['shadow-demon', 'shadow-demon-stuck', '1d10', 'force'], ['mummy', 'mummy-rot', '3d6', 'none'],
    ['dust-mephit', 'dust-mephit-sleep-hp', '5d8', 'none'], ['pixie', 'pixie-sleep-hp', '5d8', 'none'], ['homunculus', 'homunculus-sleep', '1d10', 'none'],
  ];
  for (const [id, a, d, t] of list) {
    const x = actOf(id, a);
    assert.ok(x, `${id}: ${a}`);
    assert.deepEqual([x.cost, x.dmg], ['free', [{ d, t }]], a);
  }
});

test('кислота жабы: в чужой ход, после своих атак и у ошеломлённой жабы', () => {
  let h = run(withOne('giant-toad'), [...FIGHT]);
  const line = sum(h).acts.find((/** @type {any} */ a) => a.id === 'giant-toad-acid');
  assert.deepEqual([line.cost, line.stays], ['auto', true]);
  h = tell(h, 'cond', { id: 'stunned' }).hero;
  assert.deepEqual(dealt(tell(h, 'use', { act: 'giant-toad-acid' }, [4, 5, 6])), [['acid', 15]]);
  assert.ok(no(h, { t: 'summon.use', act: 'dash' }), 'само действие ошеломлённому нельзя');
});

// ——— урон с условием ———

test('двумя руками: другая кость вместо первой, огонь остаётся', () => {
  const h = withOne('salamander');
  const r = tell(h, 'attack', { with: 'salamander-spear' }, [15]);
  assert.deepEqual(r.out.attack.hits, [{ id: 'two', n: 'двумя руками' }]);
  const one = dealt(tell(r.hero, 'attack', { with: 'salamander-spear', mode: 'dmg' }, [1, 1, 1, 1]));
  const two = dealt(tell(r.hero, 'attack', { with: 'salamander-spear', mode: 'dmg', how: 'two' }, [8, 8, 1, 1]));
  assert.equal(two[0][1], 20, '2к8 + 4');
  assert.deepEqual(two[1], one[1], 'огонь копья тот же');
  for (const [id, a, d] of [['azer', 0, '1d10 + 3'], ['babau', null, '1d8 + 4'], ['wight', null, '1d10 + 2']]) {
    const x = acts(cr(/** @type {string} */ (id))).find((/** @type {any} */ y) => y.onHit);
    assert.equal(x.onHit[0].dmg[0].d, d, `${id} ${a ?? ''}`);
  }
});

test('с преимуществом: прибавку даёт само ядро, без преимущества её нет', () => {
  const h = withOne('darkling');
  const w = acts(cr('darkling')).find((/** @type {any} */ y) => y.onHit).id;
  assert.equal(tell(h, 'attack', { with: w }, [15]).out.attack.how, undefined);
  const r = tell(h, 'attack', { with: w, adv: 1 }, [15, 9]);
  assert.equal(r.out.attack.how, 'adv');
  assert.equal(r.out.attack.hits, undefined, 'спрашивать нечего');
  const plain = dealt(tell(r.hero, 'attack', { with: w, mode: 'dmg' }, [2, 6, 6]));
  const more = dealt(tell(r.hero, 'attack', { with: w, mode: 'dmg', how: 'adv' }, [2, 6, 6]));
  assert.equal(more.length, plain.length + 1);
  assert.deepEqual(more.at(-1), ['pierce', 12]);
});

test('крит: яд спасброска не удваивается, урон самого попадания удваивается', () => {
  const dice = (/** @type {string} */ id, /** @type {string} */ w) => {
    const r = tell(withOne(id), 'attack', { with: w, mode: 'crit' });
    return r.out.rolls.map((/** @type {string} */ e) => r.hero.log.find((/** @type {any} */ x) => x.id === e).dice.length);
  };
  const spider = acts(cr('giant-spider')).find((/** @type {any} */ y) => y.dmg?.some((/** @type {any} */ d) => d.apart));
  assert.deepEqual(dice('giant-spider', spider.id), [2, 2], '1к8 дважды, 2к8 яда один раз');
  const yo = acts(cr('yochlol')).find((/** @type {any} */ y) => y.dmg?.some((/** @type {any} */ d) => d.d === '6d6'));
  assert.deepEqual(dice('yochlol', yo.id), [2, 12]);
});

// ——— общий счёт ———

test('Страж веры: 20 или 10 урона, на 60 исчезает', () => {
  let h = withOne('guardian-of-faith', { via: 'guardian-of-faith' });
  for (const act of ['strike', 'half', 'strike']) h = tell(h, 'use', { act: `guardian-of-faith-${act}` }).hero;
  assert.equal(h.state.sum[0].pool, 50);
  assert.equal(sum(h).acts.find((/** @type {any} */ a) => a.id === 'guardian-of-faith-half').left, 1);
  h = tell(h, 'use', { act: 'guardian-of-faith-half' }).hero;
  assert.equal((h.state.sum || []).length, 0);
});

test('единорог: три легендарных очка, в свой ход не тратит, в начале хода возвращаются', () => {
  let h = run(withOne('unicorn'), [...FIGHT]);
  const heal = tell(h, 'use', { act: 'unicorn-heal-self' }, [8, 8]);
  assert.equal(heal.hero.log.at(-1).total, 18);
  assert.ok(no(heal.hero, { t: 'summon.use', act: 'unicorn-shield' }), 'очков больше нет');
  h = tell(h, 'use', { act: 'unicorn-shield' }).hero;
  assert.ok(no(h, { t: 'summon.use', act: 'unicorn-shield' }), 'осталось одно очко');
  h = tell(h, 'attack', { with: 'unicorn-hooves-legend' }, [10]).hero;
  h = run(h, [{ t: 'turn.end' }, { t: 'summon.turn', uid: 's1' }]);
  assert.equal(h.state.sum[0].pool, undefined);
  assert.ok(no(h, { t: 'summon.use', act: 'unicorn-shield' }), 'сейчас его собственный ход');
});

// ——— Неутомимый ———

test('Неутомимый: кабан остаётся на 1 хите, раз до короткого отдыха; большой урон убивает', () => {
  const low = withOne('boar', { hp: { cur: 5 } });
  const r = tell(low, 'hurt', { n: 7 });
  assert.deepEqual([r.hero.state.sum[0].hp.cur, r.out.hardy], [1, true]);
  assert.equal((tell(r.hero, 'hurt', { n: 1 }).hero.state.sum || []).length, 0, 'второй раз не спасает');
  assert.equal((tell(low, 'hurt', { n: 8 }).hero.state.sum || []).length, 0);
  assert.equal(run(r.hero, [{ t: 'rest.short' }]).state.sum[0].uses, undefined);
  assert.equal(cr('giant-boar').traits.find((/** @type {any} */ t) => t.prop?.hardy).prop.hardy, 10);
});

test('Неутомимый у друида в облике кабана', () => {
  let h = hero('druid', 4);
  h = run(h, [{ t: 'use', act: 'wild-shape', opts: { creature: 'boar' } }]);
  h.state.form.hp.cur = 3;
  h = run(h, [{ t: 'hp.damage', n: 5, type: 'fire' }]);
  assert.deepEqual([h.state.form.hp.cur, h.state.form.hardy], [1, true]);
  assert.equal(run(h, [{ t: 'hp.damage', n: 5, type: 'fire' }]).state.form ?? null, null);
});

// ——— условия и описания ———

test('невидимый охотник и жнец бьют с преимуществом сами', () => {
  for (const id of ['invisible-stalker', 'reaper-spirit']) {
    const x = cr(id);
    const w = x.actions.find((/** @type {any} */ a) => a.atk).id;
    const r = tell(withOne(id), 'attack', { with: w }, [3, 17]);
    assert.equal(r.hero.log.at(-1).dice.length, 2, id);
    assert.ok(r.out.attack.why.length, id);
  }
});

test('солнце и яркий свет: помеха записана условием, а не только словами', () => {
  const has = (/** @type {string} */ id, /** @type {string} */ cond) => cr(id).traits.some((/** @type {any} */ t) => (t.mods || []).some((/** @type {any} */ m) => m.k === 'dis.attack' && m.if === cond));
  assert.ok(has('wight', 'light:sun') && has('specter', 'light:sun'));
  assert.ok(has('darkling', 'light:bright|sun'));
});

test('свирель сатира: три мелодии, Мудрость Сл 13, 60 футов', () => {
  assert.deepEqual(['charm', 'fear', 'sleep'].map((k) => actOf('satyr', `satyr-pipes-${k}`)).map((a) => [a.save.ab, a.save.dc, a.range, a.cond[0].id]),
    [['wis', 13, 60, 'charmed'], ['wis', 13, 60, 'frightened'], ['wis', 13, 60, 'unconscious']]);
});

test('костяной дьявол с крюком, лягушка глотает, дубинка дриады', () => {
  const hook = actOf('bone-devil', 'bone-devil-polearm');
  assert.deepEqual([hook.hit, hook.reach, hook.dmg, hook.cond], [8, 10, [{ d: '2d12 + 4', t: 'pierce' }], [{ id: 'grappled' }]]);
  const club = actOf('dryad', 'dryad-club-shillelagh');
  assert.deepEqual([club.hit, club.dmg[0].d], [6, '1d8 + 4']);
  for (const id of ['elephant', 'mammoth', 'triceratops']) assert.match(actOf(id, `${id}-stomp`).note, /лежащему ничком/);
});

test('речь: кто понимает, но не говорит, языков в облике не даёт; йохлол без телепатии', () => {
  for (const id of ['manes', 'lemure', 'rutterkin', 'water-weird', 'giant-eagle']) assert.equal(cr(id).langs, undefined, id);
  assert.ok(!cr('yochlol').traits.some((/** @type {any} */ t) => /Телепатия/.test(t.n)));
  assert.match(cr('bulezau').traits.find((/** @type {any} */ t) => /Телепатия/.test(t.n)).n, /60/);
});
