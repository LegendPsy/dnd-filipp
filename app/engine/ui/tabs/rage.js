// ЯРОСТЬ (показ одобрен Алексеем 2026-12-24): в конце хода вопрос «Ярость держится?» — только если приложение само не
// видело ни атаки, ни урона. Ответов три, кнопка одна; урон здесь не записывают (его слова: «пускай просто ты выбираешь…
// и все»), забытый впишут через сердце. Правило и счёт — core/rage.js.
import { el, useBtn, sayMarked } from './parts.js';
import { deedBtn } from '../kit.js';
import { modeSwitch } from '../modes.js';
import { factBox } from '../nums.js';
import { actsOf } from '../drawer.js';
import { costOpen, turnState } from '../tile.js';
import { actText } from '../../../texts/ru/describe.js';
import { RAGE, rageAsks, rageHolds, raging } from '../../core/rage.js';
import { noLine } from './fight.js';
import { liftText } from '../lifts.js';

const p = (/** @type {HTMLElement} */ box, /** @type {string} */ t, c = 'drawer-text') => { const x = el('p', c, t); box.append(x); return x; };
const frenzy = (/** @type {any} */ ctx) => (ctx.hero.state?.act || []).some((/** @type {any} */ a) => a.id === 'frenzy');

/** Что приложение видело само с конца прошлого хода. @param {any} ctx @returns {string} */
function seen(ctx) {
  const f = ctx.hero.state?.turn?.fury;
  return !f ? '' : f.atk ? 'вы атаковали' : 'вас ранили';
}

/** Слова у монеты хода, пока Ярость идёт: один раз, сразу после конца хода. @param {any} ctx */
export function furySay(ctx) {
  const s = ctx.ui.fury || '';
  ctx.ui.fury = '';
  return s;
}

/**
 * Конец хода героя в Ярости. true — открыто окно с вопросом, ход ещё не окончен.
 * @param {any} ctx @returns {boolean}
 */
export function askRage(ctx) {
  if (!raging(ctx.hero.state) || !ctx.hero.state.turn?.me || rageHolds(ctx.sheet)) return false;
  if (!rageAsks(ctx.hero, ctx.sheet)) { ctx.ui.fury = `Ярость держится: ${seen(ctx)}`; return false; }
  /** @type {'atk'|'hurt'|'no'|undefined} */
  let ans;
  ctx.drawer.show({
    title: 'Ярость держится?', sub: 'конец вашего хода',
    body: (/** @type {HTMLElement} */ box) => {
      p(box, 'Ярость гаснет, если с конца прошлого хода вы никого не атаковали и вас не ранили. Здесь ни того, ни другого не записано. Как было за столом?');
      const note = el('p', 'drawer-text rage-note'), out = el('p', 'ft-note');
      const go = deedBtn('Закончить ход', () => {
        if (!ans) { out.textContent = 'Отметьте, как было, и ход закончится.'; return; }
        const r = ctx.play({ t: 'turn.end', rage: ans !== 'no' });
        if (r.no) { noLine(ctx, out, r.no, () => askRage(ctx)); return; }
        ctx.ui.fury = ans === 'no' ? 'Ярость кончилась' : 'Ярость держится';
        ctx.redraw();
        ctx.drawer.hide();
      });
      const draw = () => {
        out.textContent = '';
        go.textContent = !ans ? 'Закончить ход' : ans === 'no' ? 'Ярость кончилась, закончить ход' : 'Ярость держится, закончить ход';
        note.textContent = !ans ? '' : ans === 'atk' ? 'Промах тоже считается.' : ans === 'hurt' ? 'Любой урон считается.'
          : frenzy(ctx) ? 'Вместе с яростью кончится бешенство: добавится степень истощения.' : 'Использование ярости не вернётся.';
      };
      box.append(modeSwitch([{ v: 'atk', n: 'Я атаковал врага' }, { v: 'hurt', n: 'Меня ранили' }, { v: 'no', n: 'Ни того, ни другого' }], undefined,
        (v) => { ans = v; draw(); }, { label: 'Как было', hide: true, key: 'rage', cols: 1 }), note);
      const stick = el('div', 'ft-sticky');
      stick.append(go, out);
      box.append(stick);
      draw();
    },
  });
  return true;
}

/** Окно уже идущей Ярости вместо обычной карточки: держится ли сейчас и как прекратить. @param {any} ctx @param {any} a @returns {boolean} открыто ли */
export function rageOpen(ctx, a) {
  if (a.id !== RAGE || !raging(ctx.hero.state)) return false;
  const hold = rageHolds(ctx.sheet), why = seen(ctx), fight = !!turnState(ctx);
  ctx.drawer.push({
    title: 'Ярость', sub: 'действует',
    body: (/** @type {HTMLElement} */ box) => {
      box.append(factBox([[hold ? 'Держится' : 'В этот ход', hold ? 'сама, пока вы в сознании' : why ? `держится: ${why}` : fight ? 'ещё ничего не записано' : 'боя нет']]));
      if (!hold) p(box, 'Чтобы она не погасла, до конца своего хода атакуйте врага, промах тоже считается. Или пусть вас ранят. Если приложение не видело ни того, ни другого, в конце хода оно спросит.');
      const t = actText(a), better = liftText(ctx, a);
      if (better) sayMarked(box, better);
      if (t?.f || t?.s) sayMarked(box, t.f || t.s);
      const out = el('p', 'ft-note');
      actsOf(box).append(useBtn(() => {
        const r = ctx.play({ t: 'act.leave', id: RAGE });
        if (r.no) { noLine(ctx, out, r.no, () => rageOpen(ctx, a)); return; }
        ctx.redraw();
        ctx.drawer.hide();
      }, { label: 'Прекратить ярость', spent: fight && !costOpen(ctx, 'bonus') }),
      el('p', 'drawer-foot', `${fight ? 'Бонусное действие. ' : ''}Использование не вернётся.${frenzy(ctx) ? ' Кончится и бешенство: добавится степень истощения.' : ''}`), out);
    },
  });
  return true;
}
