// ТО ЖЕ САМОЕ НА «БОЕ». Умение или заклинание без броска нажали прямо на листе: играет та же сцена, что в шторке (panel.js,
// panel-own.js), с той же нажатой плиткой. Своих рисунков здесь нет и быть не должно: одно дело — один эффект, где бы ни
// стояла плитка (Алексей 2026-12-26: «был один, который просто будет сделан так, чтобы он действовал на плитку»).
//
// Эффект последний в списке: у чего есть своё большое событие листа (призыв, облик, отдых, лечение), то и играет.

import { stage, oldParts, holdParts, press, warm, seen, nowRow } from './kit.js';
import { hpOf } from './body.js';
import { SCENE, bleeds, counts, deedOf, giver, gone, landed, named, oneBlow, quit, spent, standIn, strikes, tileFor, waits } from './panel.js';
import { pressed } from './ties.js';
import { PART_WAYS } from './parts/index.js';
import { PART_META } from './parts/rolls.js';
import { KIN_ACTS } from './item-kin.js';
import { put, stay } from './stay.js';

/** Свой рисунок у дела есть. @param {any} cmd */
const mine = (cmd) => !!PART_WAYS[cmd.spell || cmd.act];
/** Дело отдыха («Благословение кузни», транс эльфа) применяют в окне «Отдых»: плитки на «Бое» у него нет. @param {any} a */
const atRest = (a) => { const w = [a?.when ?? []].flat(); return w.length > 0 && w.every((/** @type {string} */ x) => x.startsWith('rest-')); };
const PARTS = '.ft-card, .ft-now, .tk-slot, .ps-bar', KINDS = ['act', 'wait', 'pay'];

/** Применённое к удару в окне броска, которое кубиков не прибавило: команда для своей сцены. Остальное играет сам бросок.
 * @param {any} item пункт окна (tray-boost.js) @param {any} spec бросок */
export const addedTo = (item, spec) => { const c = item?.mute && item.patch?.add?.[0]; return c && PART_WAYS[c.act] ? { t: 'use', act: c.act, with: spec.cmd?.with, added: true } : null; };

/** Умение, отмеченное на самом заклинании («Сопротивление стихии предка», «Лунные дары»): своя сцена после окна с кубиками.
 * У заклинания своя сцена на плитке или концентрация: играет она, одно нажатие — один эффект. @param {any} cmd @param {boolean} dice @param {any} rules */
export const rider = (cmd, dice, rules) => {
  const s = cmd.t === 'cast' && rules.spells.get(cmd.spell);
  if (!s || s.conc || (PART_WAYS[cmd.spell] && (!dice || counts(cmd, rules)))) return null;
  const id = (cmd.opts?.with || []).find((/** @type {string} */ x) => PART_WAYS[x] && !(dice && PART_META[x])); // вещь, что бьёт бусинами в сами кубики, на плитке второй раз не играет
  return id ? { t: 'use', act: id, with: cmd.spell, opts: { type: s.dmg?.[0]?.t }, added: true } : null;
};

/** Дело нажали под итогом заклинания, в том же окне («Мрачная жатва»: заклинание убило): какое это заклинание. @param {any} cmd @param {any} rules @returns {string} */
const below = (cmd, rules) => (cmd.t === 'use' && mine(cmd) && [rules.acts.get(cmd.act)?.a?.when].flat().includes('cast-dmg') && cmd.opts?.spell) || '';

/** @type {import('./live.js').Effect} */
export const deed = {
  id: 'tile.deed',
  when: ({ a, b, cmds, dice, tap, app, rules }) => {
    const cmd = [...cmds].reverse().find((c) => (c.t === 'cast' || c.t === 'use') && !c.off), under = cmd ? below(cmd, rules) : '', pane = cmd && (!dice || cmd.added || counts(cmd, rules)) && a.tab === b.tab ? seen(app, '.sheet-pane') : null, d = pane && deedOf(a, b, cmd, dice);
    if (!pane || !d || !KINDS.includes(d.kind)) return null;
    // применили внутри удара: пока окно с кубиками открыто, ждёт; своей плитки на листе нет — играет оружие, которым ударили
    if (cmd.added) return named(pane, d, a, b, cmd) ? { d, keep: true } : tileFor(pane, cmd.with) ? { d: { ...d, pool: cmd.with }, keep: true } : null;
    // своя сцена у атаки: ждёт в том же окне, пока не бросят урон
    const keep = strikes(cmd, rules) || waits(cmd, rules, b, cmds);
    // проверку проиграли: умение уже снято
    if (!keep && quit(cmds, cmd.act)) return null;
    // облик со своей сценой (облик ужаса): лист под ней не переворачивать. Только он: вместе с этим закрываются все окна, а проверке ещё ждать ответа
    const flat = mine(cmd) && a.sheet.look?.key !== b.sheet.look?.key;
    // плитка ушла вместе с делом, а нажали её на странице «Умения», уже перерисованной: сцена всё равно играет, от строки «Действует»
    // дело сменило сам лист, а плитке на «Бое» места не хватило (четвёртое откровение плоти): шторка сцену уступила, играть ей тоже от строки
    // нажали под итогом заклинания, а своей плитки на листе нет: играет плитка заклинания, которым ударили
    if (under && !named(pane, d, a, b, cmd) && tileFor(pane, under)) return { d: { ...d, pool: under } };
    // принятый удар («Гробница Левистуса») берут в окне урона: оно закрылось, и сцена тоже идёт от этой строки
    // умение живёт в своём окне (волшебное перо, быстрый ритуал — в «Книге заклинаний»; то, что делают после отдыха, — в окне «Отдых»): окно
    // закрылось, плитки на листе нет, сцена играет от строки «Действует»
    const act = rules.acts.get(cmd.act)?.a, lodged = mine(cmd) && (cmd.soak || act?.spot === 'window' || atRest(act)) && !!nowRow(app);
    if (named(pane, d, a, b, cmd) || gone(b, cmd) || lodged || flat) return { d, flat, keep };
    if (tap && tileFor(pane, tap)) return { d: { ...d, pool: tap }, flat };
    // ход потрачен, и плитка дела ушла с «Боя» («Удержать взгляд»): играет плитка умения, которое его дало
    const by = PART_WAYS[d.id] ? giver(pane, rules, d.id) : '';
    return by ? { d: { ...d, pool: by }, flat } : null;
  },
  own: ({ a, b, cmds }, { d }) => spent(a, b, cmds, d.id),
  pre: ({ app, b, cmds }, { d }) => {
    const cmd = [...cmds].reverse().find((c) => c.t === 'use' && !c.off), host = cmd && gone(b, cmd) && KIN_ACTS.has(cmd.act) ? seen(app, '.sheet-pane') : null;
    return { parts: oldParts(app, PARTS), left: host && stay(host, tileFor(host, cmd.act)) };
  },
  post: ({ app, rules, cmds }, { d }, was) => {
    const pane = was.left && seen(app, '.sheet-pane');
    // последнюю вещь израсходовали: её плитка доигрывает сцену и уходит вместе с ней
    const back = pane && !tileFor(pane, d.id) ? put(pane, was.left) : null, h = holdParts(app, was.parts, PARTS), off = () => { h.drop(); back?.drop(); };
    return { drop: off, go: () => {
      // «Мимо»: урона не бросали, и на плитке ничего не случилось
      if (cmds.some((c) => strikes(c, rules) || (oneBlow(c, rules) && cmds.some((x) => x.t === 'attack'))) && !cmds.some(landed)) { off(); return; }
      const host = seen(app, '.sheet-pane'), id = host ? standIn(host, rules, d.id, d.pool || d.id) : '', own = back?.n || (host && tileFor(host, id));
      // призванный уже на листе (дрейк: приложение само открыло «Призванных»): сцена играет в его портрете;
      // умение сделано, и плитка ушла с «Боя» («Он промахнулся»): своя сцена играет от строки «Действует», где оно теперь стоит
      const tile = own || (host && PART_WAYS[d.id] ? seen(app, '.sm2-pic') || nowRow(app) : null);
      if (!host || !tile || (own && !pressed(app, [id]))) { off(); return; }
      const S = stage(app, { end: off }), now = h.list.find((x) => x.n.matches('.ft-now')), turn = now?.turn;
      // строка «Действует» меняется в тот же миг, что и плитка
      if (now && turn) now.turn = () => { if (!now.on) { turn(); press(S, now.n, .5); warm(S, now.n); } };
      SCENE[/** @type {'act' | 'wait' | 'pay'} */ (d.kind)]({ S, g: S.g, host, tile, h, d, rules });
    } };
  },
};

/** Дело само дало хиты или временные хиты, и у него есть свой рисунок (доспех Агатиса, чудо-ягода): играет он, а не общее «прибавилось».
 * Отданные хиты (передача жизни) тоже его, пока герой на ногах. Стоит раньше общих событий сердца. @type {import('./live.js').Effect} */
export const gift = {
  ...deed,
  when: (n) => {
    const cmd = [...n.cmds].reverse().find((c) => (c.t === 'cast' || c.t === 'use') && !c.off), x = hpOf(n.a), y = hpOf(n.b);
    return cmd && mine(cmd) && ((y.temp || 0) > (x.temp || 0) || y.cur > x.cur || (y.cur > 0 && y.cur < x.cur && bleeds(cmd, n.rules))) ? deed.when(n) : null;
  },
};

/** Одно умение сменило другое («Жуткий сувенир» кончился, и начался транс), и у нового свой рисунок: играет он, а не общее «закончилось». @type {import('./live.js').Effect} */
export const turned = {
  ...deed,
  when: (n) => { const cmd = [...n.cmds].reverse().find((c) => c.t === 'use' && !c.off); return cmd && mine(cmd) && n.rules.acts.get(cmd.act)?.a?.ends ? deed.when(n) : null; },
};

/** Дело само подняло героя с нуля хитов (пылающее возрождение): играет его сцена, а не общие «встал», «очнулся» и «существо ушло».
 * Плитки на «Бое» может и не быть: тогда играет та, что нажата в шторке, или строка «Действует». Стоит раньше их всех. @type {import('./live.js').Effect} */
export const rescue = {
  ...deed,
  when: (n) => {
    const cmd = [...n.cmds].reverse().find((c) => c.t === 'use' && !c.off), up = cmd && !n.dice && mine(cmd) && hpOf(n.a).cur <= 0 && hpOf(n.b).cur > 0, d = up ? deedOf(n.a, n.b, cmd) : null;
    return d ? deed.when(n) || { d, flat: true } : null;
  },
};
