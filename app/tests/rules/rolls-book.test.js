// Все броски умений и чисел героя против книги (план Алексея 2026-12-24, часть 1): герои 13 классов, все уровни.
// Ожидаемое — в tests/sources/rolls/book-<набор>.js, оно выписано из книг и ничего не берёт из приложения.
// Набор правил — строка таблицы EDITIONS: правила 2024 получат свою книгу и пройдут те же проверки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { toDice } from '../../engine/format/formula.js';
import { heroPlan } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { journal, play } from '../../engine/core/journal.js';
import { rules2014 } from '../../rules/2014/index.js';
import { blankSorcerer } from './helpers.js';
import { BOOK_2014 } from '../sources/rolls/book-2014.js';

const EDITIONS = [{ book: BOOK_2014, bundle: rules2014 }];
/** Два набора характеристик: все модификаторы разные (перепутать нельзя), во втором Харизма высокая, а Мудрость ниже нуля. */
const SCORES = [
  { str: 16, dex: 14, con: 10, int: 18, wis: 19, cha: 8 },
  { str: 8, dex: 18, con: 14, int: 12, wis: 7, cha: 20 },
];
const AB = /** @type {const} */ (['str', 'dex', 'con', 'int', 'wis', 'cha']);
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

for (const { book, bundle } of EDITIONS) {
  const data = bundle();
  const rules = makeRules(data);
  const say = (/** @type {string} */ s) => `${s} (правила ${book.edition})`;

  /**
   * Герой одного класса: холмовой дварф (+2 Телосложение, +1 Мудрость), выбор — только тот, что назван.
   * @param {string} cls @param {number} n @param {string|undefined} sub @param {Record<string, number>} base @param {string} [opt] вариант (приём, выстрел, дисциплина)
   */
  const make = (cls, n, sub, base, opt) => {
    /** @type {any} */
    const h = blankSorcerer('wild-magic');
    Object.assign(h.build, { race: 'dwarf', sub: 'hill', base: { ...base } });
    h.build.lv = Array.from({ length: n }, () => ({ cls, hp: 'avg', picks: {} }));
    h.build.lv[0].hp = 'max';
    const at = rules.classes.get(cls).sub.at;
    if (sub && n >= at) h.build.lv[at - 1].sub = sub;
    if (opt) {
      heroPlan(h, rules).slice(1).forEach((/** @type {any[]} */ q, /** @type {number} */ i) => {
        for (const d of q) {
          const own = d.from?.opts?.find((/** @type {any} */ o) => o.id === opt || (o.acts || []).some((/** @type {any} */ a) => a.id === opt));
          if (own) h.build.lv[i].picks[d.id] = [own.id];
          if (d.from?.grp && (rules.groups.get(d.from.grp) || []).some((/** @type {any} */ o) => (o.id ?? o) === opt)) h.build.lv[i].picks[d.id] = [opt];
        }
      });
    }
    h.bag.items = [{ uid: 'blade', id: 'rapier', eq: 'main' }, { uid: 'bow', id: 'shortbow' }];
    h.state.hp.cur = 1;
    return h;
  };
  /** Модификаторы этого героя по книге. @param {Record<string, number>} base @param {string} cls @param {number} n */
  const mods = (base, cls, n) => {
    const s = /** @type {Record<string, number>} */ ({ ...base, con: base.con + 2, wis: base.wis + 1 });
    if (cls === 'barbarian' && n === 20) { s.str += 4; s.con += 4; }
    return Object.fromEntries(AB.map((a) => [a, Math.floor((s[a] - 10) / 2)]));
  };
  /** Кости и прибавка: '2d6+3' → «2d6+3» одним видом. @param {string} f @param {boolean} [crit] */
  const norm = (f, crit) => {
    /** @type {Record<string, number>} */
    const dice = {};
    let k = 0;
    for (const p of f.replace(/\s/g, '').replace(/-/g, '+-').split('+').filter(Boolean)) {
      const m = /^(\d+)d(\d+)$/.exec(p);
      if (m) dice[m[2]] = (dice[m[2]] || 0) + Number(m[1]) * (crit ? 2 : 1); else k += Number(p);
    }
    return [...Object.entries(dice).map(([d, n]) => `${n}d${d}`), ...(k ? [String(k)] : [])].join('+') || '0';
  };
  /** Что легло на стол в этом событии броска. @param {any} e */
  const thrown = (e) => norm([...(e.dice || []).map((/** @type {any} */ x) => `1d${x.d}`), String(e.mod || 0)].join('+'));
  /** Команда с ответами на вопросы ядра: берётся первый ответ. @param {any} j @param {any} cmd @param {(n: number) => number} face @param {(c: any, f: string, v: any) => void} put */
  const go = (j, cmd, face, put) => {
    for (let i = 0; i < 9; i++) {
      const r = play(j, cmd, rules, { src: (n) => face(n || 1) - 1 });
      if (r.no?.code !== 'need' || !r.no.need?.from?.length) return r;
      const v = r.no.need.from[0];
      put(cmd, r.no.need.field, v && typeof v === 'object' ? v.id : v);
    }
    throw new Error('вопросы не кончаются: ' + JSON.stringify(cmd));
  };
  /** Умение-вариант: какой вариант взять, чтобы оно было. */
  const optOf = new Map(data.options.flatMap((/** @type {any} */ o) => (o.acts || []).map((/** @type {any} */ a) => [a.id, o.id])));

  // ——— умения: кости, крит, цена, «Отменить» ———
  for (const [id, b] of Object.entries(book.acts)) {
    test(say(`${id}: кости, цена и «Отменить» на всех уровнях`), () => {
      const actId = id;
      const onRest = [].concat(rules.acts.get(id)?.a?.when ?? []).some((w) => w === 'rest-short');
      const kind = b.kind;
      for (const base of SCORES) for (const L of LEVELS.filter((l) => l >= b.from)) {
        const m = mods(base, b.cls, L);
        let h = make(b.cls, L, b.sub, base, optOf.get(actId) ?? actId);
        if (b.bow) h.bag.items = [{ uid: 'blade', id: 'shortbow', eq: 'both' }, { uid: 'arrows', id: 'arrow', n: 20 }];
        // только выбранным оружием кэнсэя: рапира — его выбор
        if (b.kensei) heroPlan(h, rules).slice(1).forEach((/** @type {any[]} */ q, /** @type {number} */ i) => { for (const d of q) if (d.id === 'kensei-melee') h.build.lv[i].picks[d.id] = ['kensei-m-rapier']; });
        if (b.wear) h.bag.items = [...(h.bag.items || []), { uid: 'worn', id: b.wear, eq: 'armor' }];
        if (b.magic) h.bag.items = [{ uid: 'blade', id: 'plus-1-weapon', base: 'rapier', eq: 'main' }];
        if (b.mail) h.bag.items.push({ uid: 'mail', id: 'chain-mail', eq: 'armor' });
        if (b.mode) h = play(journal(h), { t: 'mode.set', mode: b.mode[0], opt: b.mode[1] }, rules, {}).journal.hero;
        if (b.gain) for (const res of b.gain) h.state.res = { ...(h.state.res || {}), [res]: -1 };
        if (b.beast) h = play(journal(h), { t: 'form.enter', creature: 'wolf', via: 'wild-shape' }, rules, {}).journal.hero;
        if (onRest) h.state.rest = { k: 'short', hd: 1 };
        // только в бою: в конце своего хода (Защищающий дух)
        if (b.fight) h = play(play(journal(h), { t: 'fight.start' }, rules, {}).journal, { t: 'turn.start' }, rules, {}).journal.hero;
        const where = `${id}, ${L} уровень`;
        let j = journal(h);
        for (const [x, pick] of (b.before || []).map((/** @type {any} */ v) => [v].flat())) {
          const atk = x === 'tentacle-of-the-deeps';
          const r = go(j, atk ? { t: 'attack', with: x, mode: 'hit' } : { t: 'use', act: x, opts: pick ? { pick } : {} }, () => 1, (c, f, v) => { c.opts[f] = v; });
          assert.equal(r.no, undefined, `${where}: ${x}: ${r.no?.n}`);
          j = journal(r.journal.hero);
        }
        const sheet = derive(j.hero, rules);
        const more = /** @type {any} */ ({ L, pb: book.pb(L), ...m, max: sheet.hp.max, n: b.n ?? 0, slot: b.slot ?? 0 });
        const opts = { ...(b.n ? { n: b.n } : {}), ...(b.slot ? { slot: b.slot } : {}) };
        for (const crit of b.hit ? [false, true] : [false]) {
          const was = structuredClone(j.hero);
          const row = b.fist ? 'unarmed' : 'blade';
          const r = b.hit
            ? go(j, { t: 'attack', with: row, mode: crit ? 'crit' : 'dmg', add: [...(b.also || []).map((/** @type {string} */ act) => ({ act })), { act: actId, opts }] }, () => 1, (c, f, v) => { const a = c.add.at(-1); a.opts[f] = v; })
            : b.atk ? go(j, { t: 'attack', with: actId, mode: 'hit' }, () => 1, () => { throw new Error('вопрос к атаке'); })
              : b.less ? go(j, { t: 'hp.damage', n: 200, dodge: true, by: actId, opts, ...(b.less === 'fall' ? { type: 'blunt' } : {}) }, () => 1, (c, f, v) => { c.opts[f] = v; })
                : go(j, { t: 'use', act: actId, opts }, () => 1, (c, f, v) => { c.opts[f] = v; });
          assert.equal(r.no, undefined, `${where}: ${r.no?.n}`);
          let events = r.events;
          if (b.atk) events = play(r.journal, { t: 'attack', with: actId, mode: 'dmg' }, rules, { src: () => 0 }).events;
          const all = events.filter((/** @type {any} */ e) => e.t === 'roll' && e.of === actId);
          const mine = all.filter((/** @type {any} */ e) => e.kind === kind);
          const want = norm(b.f(more), crit && !b.apart);
          if (want === '0') assert.ok(mine.every((/** @type {any} */ e) => thrown(e) === '0'), `${where}: в книге урона ещё нет`);
          // times — сколько раз книга велит бросить и выбрать («Мистическая связь»: два броска рассказа)
          else assert.deepEqual(mine.map(thrown), [...(b.arrow ? [norm(b.arrow(more))] : []), ...Array(b.times?.(more) ?? 1).fill(want)], `${where}${crit ? ', крит' : ''}`);
          for (const k of ['heal', 'thp']) if (b[k] && k !== kind) assert.deepEqual(all.filter((/** @type {any} */ e) => e.kind === k).map(thrown), [norm(b[k](more))], `${where}: ${k}`);
          // отдельный урон в сумму удара не входит (с уровня both — входит и он)
          if (b.hit && want !== '0') {
            const inSum = (r.out.dmg || []).includes(mine[0].id);
            assert.equal(inSum, !b.apart || (b.both !== undefined && L >= b.both), `${where}: входит ли в сумму удара`);
          }
          if (b.pay) {
            // счёт «раз в ход» — не запас
            const perTurn = (/** @type {string} */ k) => ['turn', 'each-turn', 'round'].includes(sheet.res[k]?.on);
            const paid = Object.fromEntries(Object.entries(r.journal.hero.state.res || {}).map(([k, v]) => [k, Number(v) - (was.state.res?.[k] || 0)]).filter(([k, v]) => v && !perTurn(String(k))));
            const slots = Object.values(r.journal.hero.state.slots?.used || {}).reduce((/** @type {number} */ s, v) => s + Number(v), 0);
            const { slot = 0, ...res } = typeof b.pay === 'function' ? b.pay(more) : b.pay;
            assert.deepEqual(paid, Object.fromEntries(Object.entries(res).filter(([, v]) => v)), `${where}: что потрачено`);
            assert.equal(slots, slot, `${where}: ячейки`);
          }
          const back = play(r.journal, { t: 'undo' }, rules).journal.hero;
          const bare = (/** @type {any} */ x) => { const { log, ...rest } = x; return rest; };
          assert.deepEqual(bare(back), bare(was), `${where}: «Отменить» вернуло не всё`);
        }
      }
    });
  }

  // ——— числа к20: спасброски, проверки, навыки, инициатива, атаки ———
  test(say('к20 у 13 классов на всех уровнях: спасброски, проверки, навыки, инициатива, атаки, Сл заклинаний'), () => {
    assert.deepEqual(Object.keys(book.saves).sort(), [...rules.classes.keys()].sort(), 'классы');
    for (const cls of Object.keys(book.saves)) for (const base of SCORES) for (const L of LEVELS) {
      const h = make(cls, L, undefined, base);
      const sheet = derive(h, rules);
      const m = mods(base, cls, L);
      const pb = book.pb(L);
      const at = `${cls} ${L}`;
      assert.equal(sheet.pb, pb, at);
      const num = (/** @type {any} */ q) => rollInfo(sheet, q).mod;
      for (const a of AB) {
        // Алмазная душа монаха с 14 уровня — владение всеми спасбросками; Скользкий ум плута с 15 — Мудрость;
        // аура защиты паладина с 6 — + Харизма (не меньше 1)
        const prof = book.saves[/** @type {keyof typeof book.saves} */ (cls)].includes(a) || (cls === 'monk' && L >= 14) || (cls === 'rogue' && L >= 15 && a === 'wis');
        const aura = cls === 'paladin' && L >= 6 ? Math.max(1, m.cha) : 0;
        assert.equal(num({ kind: 'save', ab: a }), m[a] + (prof ? pb : 0) + aura, `${at}: спасбросок ${a}`);
        // Мастер на все руки барда со 2 уровня — половина мастерства вниз
        const half = cls === 'bard' && L >= 2 ? Math.floor(pb / 2) : 0;
        assert.equal(num({ kind: 'check', ab: a }), m[a] + half, `${at}: проверка ${a}`);
      }
      assert.equal(num({ kind: 'conc' }), num({ kind: 'save', ab: 'con' }), `${at}: концентрация`);
      assert.equal(num({ kind: 'init' }), m.dex + (cls === 'bard' && L >= 2 ? Math.floor(pb / 2) : 0), `${at}: инициатива`);
      for (const [s, a] of Object.entries(book.skills)) {
        const has = sheet.prof.skills.includes(s);
        assert.equal(num({ kind: 'skill', skill: s }), m[a] + (has ? pb : cls === 'bard' && L >= 2 ? Math.floor(pb / 2) : 0), `${at}: ${s}`);
      }
      // рапира (фехтовальное): большая из Силы и Ловкости; мастерство — у кого есть владение
      const knows = ['bard', 'rogue', 'fighter', 'paladin', 'ranger', 'barbarian'].includes(cls);
      const blade = sheet.attacks.find((/** @type {any} */ x) => x.uid === 'blade');
      const best = Math.max(m.str, m.dex);
      assert.equal(num({ kind: 'attack', attack: blade }), best + (knows ? pb : 0), `${at}: рапира, попадание`);
      assert.equal(norm(String(blade.dmg)), norm(`1d8+${best}`), `${at}: рапира, урон`);
      // рапира — не оружие монаха, с ней в руке Боевые искусства не работают: удар без оружия смотрим с пустыми руками
      const fist = derive({ ...h, bag: { ...h.bag, items: [] } }, rules).attacks.find((/** @type {any} */ x) => x.with === 'unarmed');
      const f = cls === 'monk' ? `1d${book.martial(L)}+${best}` : `${Math.max(0, 1 + m.str)}`;
      assert.equal(norm(String(fist.dmg)), norm(f), `${at}: удар без оружия`);
      assert.equal(num({ kind: 'attack', attack: fist }), (cls === 'monk' ? best : m.str) + pb, `${at}: удар без оружия, попадание`);
      const ca = book.cast[/** @type {keyof typeof book.cast} */ (cls)];
      const sc = sheet.spellcasting.find((/** @type {any} */ x) => x.cls === cls);
      if (ca && sc) {
        assert.equal(sc.dc, 8 + pb + m[ca], `${at}: Сл заклинаний`);
        assert.equal(sc.atk, pb + m[ca], `${at}: атака заклинанием`);
      }
    }
  });

  test(say('обычное оружие: кость, вид урона, двумя руками; на крите кости вдвое, прибавка один раз'), () => {
    for (const [id, [d, t, vers]] of Object.entries(book.weapons)) {
      const w = rules.items.get(id)?.weapon;
      assert.deepEqual([w?.d, w?.t, w?.vers], [d, t, vers], id);
      if (w.range !== 'melee') continue;
      const h = make('fighter', 5, undefined, SCORES[0]);
      h.build.lv[0].picks['fighting-style'] = [];
      h.bag.items = [{ uid: 'x', id, eq: 'main' }];
      const mod = Number(norm(String(derive(h, rules).attacks.find((/** @type {any} */ x) => x.uid === 'x').dmg)).split('+')[1] || 0);
      for (const two of vers ? [false, true] : [false]) {
        h.bag.items[0].eq = two ? 'both' : 'main';
        for (const mode of ['dmg', 'crit']) {
          const r = play(journal(h), { t: 'attack', with: 'x', mode }, rules, { src: () => 0 });
          const e = r.events.find((/** @type {any} */ x) => x.kind === 'dmg');
          assert.equal(thrown(e), norm(`${two ? vers : d}`, mode === 'crit') + (mod ? `+${mod}` : ''), `${id}, ${mode}`);
        }
      }
    }
  });

  test(say('крит: с какого числа на к20 и сколько костей; единица всегда мимо'), () => {
    for (const [cls, sub, race, L, from, n] of book.crits) {
      const h = make(cls, L, sub, SCORES[0]);
      if (race !== 'dwarf') { h.build.race = race; delete h.build.sub; }
      h.bag.items = [{ uid: 'x', id: 'greataxe', eq: 'both' }];
      const at = `${race} ${cls} ${sub ?? ''} ${L}`;
      for (let v = 1; v <= 20; v++) {
        const e = play(journal(h), { t: 'attack', with: 'x', mode: 'hit' }, rules, { src: () => v - 1 }).events.find((/** @type {any} */ x) => x.kind === 'attack');
        assert.equal(Boolean(e.crit), v >= from, `${at}: выпало ${v}`);
        assert.equal(Boolean(e.fumble), v === 1, `${at}: выпало ${v}, промах`);
      }
      const dmg = play(journal(h), { t: 'attack', with: 'x', mode: 'crit' }, rules, { src: () => 0 }).events.filter((/** @type {any} */ x) => x.kind === 'dmg');
      assert.equal(dmg.flatMap((/** @type {any} */ x) => x.dice).filter((/** @type {any} */ x) => x.d === 12).length, n, `${at}: костей`);
    }
  });

  test(say('преимущество и помеха: две к20, берётся большая или меньшая; вместе гасят друг друга, сколько бы их ни было'), () => {
    const h0 = make('fighter', 5, undefined, SCORES[0]);
    // преимущество: ручное и невидимость; помеха: отравление, испуг, опутан (сколько угодно причин считаются за одну)
    const plus = ['invisible'];
    const minus = ['poisoned', 'frightened', 'restrained'];
    for (const p of [[], plus]) for (const m of [[], minus.slice(0, 1), minus]) for (const hand of [-1, 0, 1]) {
      const h = structuredClone(h0);
      h.state.cond = [...p, ...m].map((id) => ({ id }));
      const vals = [4, 14];
      let i = 0;
      const e = play(journal(h), { t: 'attack', with: 'blade', mode: 'hit', adv: hand }, rules, { src: () => vals[i++ % 2] }).events.find((/** @type {any} */ x) => x.kind === 'attack');
      const up = p.length > 0 || hand > 0;
      const down = m.length > 0 || hand < 0;
      const want = up === down ? [5] : [5, 15];
      const at = `${[...p, ...m].join('+') || 'без состояний'}, рукой ${hand}`;
      assert.equal(e.dice.length, want.length, `${at}: сколько к20`);
      assert.equal(e.total - e.mod, up === down ? 5 : up ? 15 : 5, `${at}: какая взята`);
    }
  });

  test(say('заклинания не из SRD: кости на каждом круге ячейки и на каждой ступени заговора'), () => {
    for (const [id, [lvl, d, add, every = 1]] of Object.entries(book.spells)) {
      const rec = rules.spells.get(id);
      assert.equal(rec?.lvl, lvl, `${id}: круг`);
      const dmg = rec.dmg || rec.later?.dmg || rec.eff.acts.find((/** @type {any} */ a) => a.dmg).dmg;
      for (let up = 0; up <= (lvl ? 9 - lvl : 3); up++) {
        const want = norm([d, ...Array.from({ length: Math.floor(up / every) }, () => add || '0')].join('+'));
        const got = dmg.map((/** @type {any} */ x) => {
          const plan = toDice(x.d, (/** @type {string} */ n) => (n === 'slot' ? lvl + up : n === 'tier' ? up + 1 : NaN));
          return [...plan.dice.map((/** @type {any} */ y) => `${y.n}d${y.d}`), String(plan.k || 0)].join('+');
        }).join('+');
        assert.equal(norm(got), want, `${id}: ${lvl ? `ячейка ${lvl + up} круга` : `ступень ${up + 1}`}`);
      }
    }
  });
}
