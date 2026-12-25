// «Отозвать существо» (Алексей 2026-12-23: «должна быть всегда в доступе, на виду»). Одно окно с коротким вопросом:
// кто уйдёт, что это будет стоить и как позвать снова. Что именно случится, зависит от того, чем существо призвано,
// поэтому ответ собирает recallPlan — по правилам, а не по виду кнопки:
//   концентрация      — отпустить её: уходят все, кого она держит;
//   фамильяр          — два пути рядом: спрятать на время (тот же вернётся) или отозвать насовсем (нужен новый призыв);
//   скакун            — действием; то же заклинание вернёт его здоровым;
//   чужая воля        — нежить и связанные узами не уходят по приказу: их можно только убрать с листа;
//   остальное         — просто уходит.
// Проверка: tests/ui/summon2.test.js.

import { el, say } from './parts.js';
import { deedBtn, softBtn } from '../kit.js';
import { actsOf } from '../drawer.js';
import { costSign, costOpen } from './fight.js';
import { sumList, sumPlay } from './summon.js';
import { sumPick } from './summon2.js';
import { isCannon } from '../own.js';
import { askActs } from '../ask-box.js';

/**
 * Один путь: кнопка, её цена в бою и что будет.
 * @typedef {{n: string, hint: string, cmd: any, cost?: 'action'|'bonus', done: string, soft?: boolean}} RecallWay
 */

/** Имена с числом: «Волк ×8, Рысь». @param {any[]} list */
function whoWords(list) {
  /** @type {Map<string, number>} */
  const m = new Map();
  for (const s of list) m.set(s.n, (m.get(s.n) || 0) + 1);
  return [...m].map(([n, k]) => (k > 1 ? `${n} ×${k}` : n)).join(', ');
}

/**
 * Что будет, если отозвать. @param {any} ctx @param {{s: any, name: string}} x
 * @returns {{say: string, ways: RecallWay[]}}
 */
export function recallPlan(ctx, x) {
  const s = x.s;
  const uid = s.uid;
  const st = ctx.hero.state || {};
  const spell = ctx.rules.spells.get(s.via);
  const viaN = spell?.n || ctx.rules.acts.get(s.via)?.a?.n || '';
  const by = viaN ? `«${viaN}»` : 'тот же призыв';
  const kin = (ctx.sheet.sum || []).filter((/** @type {any} */ y) => y.via === s.via && !y.free);
  const loose = spell?.summon?.loose;
  /** @type {RecallWay} */
  const off = { n: 'Убрать с листа', hint: 'Если мастер сказал, что он ушёл или погиб.', cmd: { t: 'summon.end', uid }, done: `${x.name}: убран с листа.` };

  if (s.missing) return { say: 'Он исчезнет с листа.', ways: [{ ...off, n: 'Отозвать', hint: '', done: `${x.name}: отозван.` }] };
  // не слушается: отозвать нельзя, решает мастер
  if (s.free || s.wild) return { say: 'Он вам больше не подчиняется, отозвать его нельзя. Когда он уйдёт, решает мастер.', ways: [off] };
  // поднятая нежить и связанные узами: приказать «исчезни» нельзя
  if (s.ctrl) return { say: `По правилам он не исчезает по вашему слову: останется там, где стоит, но листу больше не нужен. Снова взять его под власть можно заклинанием ${by}.`, ways: [{ ...off, hint: 'Если вы его оставили, он погиб или мастер сказал, что он ушёл.' }] };

  if (st.conc?.id === s.via) {
    const one = kin.length === 1;
    const slot = spell?.lvl ? 'Потраченная ячейка не вернётся. ' : '';
    if (loose?.conc && !s.loose) {
      return {
        say: 'Осторожно: он не исчезнет. Вы перестанете держать концентрацию, он выйдет из-под контроля и может напасть на вас. Когда он уйдёт, скажет мастер.',
        ways: [{ n: 'Отпустить концентрацию', hint: `${slot}Действие не тратится.`, cmd: { t: 'conc.drop' }, done: `${x.name}: вышел из-под контроля.` }, { ...off, soft: true }],
      };
    }
    if (loose?.stay && s.loose) {
      return {
        say: 'Он уже не слушается: без концентрации пробудет ещё немного, сколько решит кубик, и всё это время опасен.',
        ways: [{ n: 'Отпустить концентрацию', hint: `${slot}Действие не тратится.`, cmd: { t: 'conc.drop' }, done: 'Концентрация отпущена.' }, { ...off, soft: true }],
      };
    }
    /** @type {RecallWay[]} */
    const ways = [{
      n: one ? 'Отозвать' : `Отозвать всех (${kin.length})`,
      hint: `${one ? '' : `Уйдут: ${whoWords(kin)}. `}${slot}Действие не тратится.`,
      cmd: { t: 'conc.drop' }, done: one ? `${x.name}: отозван.` : 'Все отозваны.',
    }];
    if (!one) ways.push({ n: `Ушёл только ${x.name}`, hint: 'Остальные останутся, концентрация держится.', cmd: { t: 'summon.end', uid }, done: `${x.name}: ушёл.`, soft: true });
    return { say: `${one ? 'Его держит' : 'Их держит'} ваша концентрация на ${by}. Отпустите её, и ${one ? 'он исчезнет' : 'они исчезнут'}.`, ways };
  }

  if (s.kind === 'familiar') {
    /** @type {RecallWay[]} */
    const ways = [];
    if (!s.away) {
      ways.push({ n: 'Спрятать на время', cost: 'action', cmd: { t: 'summon.away', uid }, done: '', soft: true,
        hint: 'Он уходит в другое место, где его не видно и не ранить. Вернёте его, когда захотите: тот же, с теми же хитами, в 30 футах от вас.' });
    }
    ways.push({ n: 'Отозвать насовсем', cost: 'action', cmd: { t: 'summon.end', uid, act: true }, done: `${x.name}: отозван насовсем.`, soft: !s.away, // два равных пути: ни один не навязан цветом
      hint: `Он исчезает. Чтобы он пришёл снова, нужно заново применить ${by}.` });
    return { say: s.away ? 'Сейчас он спрятан. Отозвать его насовсем?' : 'Насовсем или на время?', ways };
  }

  if (s.kind === 'steed') {
    const same = s.via === 'phantom-steed' ? `Новый придёт, когда вы снова наложите ${by}.` : `Снова наложите ${by}, и он вернётся с полными хитами.`;
    return { say: 'Скакун исчезнет.', ways: [{ n: 'Отозвать', cost: 'action', cmd: { t: 'summon.end', uid, act: true }, hint: same, done: `${x.name}: отозван.` }] };
  }

<<<<<<< HEAD
  // купленный скакун никуда не исчезает: он остаётся вещью героя, с листа существ его только убирают
  if (s.kind === 'mount') {
    return { say: 'Он остаётся вашим и ждёт в стороне.', ways: [{ n: 'Увести', cmd: { t: 'summon.end', uid }, hint: `Чтобы снова вывести, откройте его в сумке. Придёт с полными хитами.`, done: `${x.name}: уведён.` }] };
  }

=======
>>>>>>> origin/main
  // пушка: убрать можно каждую отдельно, действием
  if (isCannon(s)) {
    return { say: kin.length > 1 ? 'Вторая пушка останется.' : 'Пушка исчезнет.', ways: [{ n: `Убрать: ${x.name}`, cost: 'action', cmd: { t: 'summon.end', uid, act: true }, hint: 'Новая стоит ячейку, а бесплатная вернётся после долгого отдыха.', done: `${x.name}: пушки больше нет.` }] };
  }

  // цену отзыва называет само правило призыва (эхо — бонусное действие)
  const out = ctx.rules.acts.get(s.via)?.a?.summon?.out;
  const again = `Чтобы призвать снова, примените ${by} ещё раз.`;
  /** @type {RecallWay[]} */
  const ways = [];
  if ((st.act || []).some((/** @type {any} */ a) => a.id === s.via)) {
    ways.push({ n: kin.length > 1 ? `Отозвать всех (${kin.length})` : 'Отозвать', cmd: { t: 'act.end', id: s.via }, hint: again, done: `${kin.length > 1 ? 'Все отозваны' : `${x.name}: отозван`}.` });
  } else {
    ways.push({ n: kin.length > 1 ? `Отозвать всех (${kin.length})` : 'Отозвать', ...(out ? { cost: out } : {}), cmd: { t: 'summon.end', uid, ...(out ? { act: true } : {}), ...(kin.length > 1 ? { all: true } : {}) }, hint: again, done: `${kin.length > 1 ? 'Все отозваны' : `${x.name}: отозван`}.` });
  }
  if (kin.length > 1) ways.push({ n: `Ушёл только ${x.name}`, hint: 'Остальные останутся.', cmd: { t: 'summon.end', uid }, done: `${x.name}: ушёл.`, soft: true });
  return { say: kin.length > 1 ? `Уйдут: ${whoWords(kin)}.` : 'Он исчезнет.', ways };
}

/** Окно «Отозвать существо». @param {any} ctx @param {string} uid */
export function recallSheet(ctx, uid) {
  const x = sumList(ctx).find((y) => y.s.uid === uid);
  if (!x) { sumPick(ctx, uid); return; }
  const p = recallPlan(ctx, x);
  const fight = !!ctx.hero.state?.turn;
  ctx.drawer.show({
    title: 'Отозвать существо?', sub: x.name,
    body: (box) => {
      say(box, p.say);
      const out = el('div', 'ft-note');
      // дело одно — вопрос с двумя ответами; путей два — у каждого своя кнопка, а «оставить» — крестик
      const list = askActs(p.ways.length > 1 ? {} : { no: 'Оставить', onNo: () => ctx.drawer.hide() });
      for (const w of p.ways) {
        const cost = fight ? w.cost : undefined;
        const hint = [cost ? (cost === 'bonus' ? 'Тратит ваше бонусное действие.' : 'Тратит ваше действие.') : '', w.hint].filter(Boolean).join(' ');
        if (hint) {
          const t = el('p', 'drawer-text');
          if (p.ways.length > 1) t.append(el('b', '', `${w.n}. `));
          t.append(hint);
          box.append(t);
        }
        const b = (w.soft ? softBtn : deedBtn)('', () => sumPlay(ctx, out, w.cmd, () => sumPick(ctx, w.cmd.t === 'summon.away' ? uid : '', w.done), () => ctx.redraw()), 'sm2-way');
        const c = cost ? costSign(cost) : null;
        if (c) b.append(c);
        b.append(el('span', '', w.n));
        if (cost && !costOpen(ctx, cost)) b.classList.add('is-spent');
        b.dataset.cmd = w.cmd.t;
        list.append(b);
      }
      actsOf(box).append(list, out);
    },
  });
}
