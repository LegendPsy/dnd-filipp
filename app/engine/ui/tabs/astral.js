// АСТРАЛЬНОЕ ТЕЛО: полоса на «Бое» и окно (показ одобрен Алексеем 2026-12-24). Отмечают руки и лик (1 ци за часть), торс
// приходит сам; с 17 уровня половинки «По частям | Целиком». Под каждой призванной частью то, что она умеет: отсюда же
// бьют и бросают. Лист героя при этом не переворачивается: тело своё. Смысл и рисунок — ui/astral.js, правила — ядро
// (use {opts.also}: руки и лик одним действием; eff.over: пробуждение вместо частей).
import { el, btn, useBtn } from './parts.js';
import { rollTile, softBtn, stripBar } from '../kit.js';
import { modeSwitch } from '../modes.js';
import { fromTo } from '../nums.js';
import { settle } from '../picks.js';
import { markPlace } from '../place.js';
import { tile } from '../tile.js';
import { resLook } from '../res.js';
import { actsOf } from '../drawer.js';
import { listWords, signed } from '../words.js';
import { SKILLS } from '../../format/dict.js';
import { ASTRAL } from '../../core/places.js';
import { ARMS, FACE, WAKE, astralNow, figure, hasAstral, monkLvl, partsN } from '../astral.js';
import { atkCard, hpSheet, noLine } from './fight.js';

const actOf = (/** @type {any} */ ctx, /** @type {string} */ id) => (ctx.sheet.acts || []).find((/** @type {any} */ a) => a.id === id);

/** Полоса на «Бое»: рисунок монаха и что призвано. @param {any} ctx @returns {HTMLElement[]} */
export function astralBars(ctx) {
  if (!hasAstral(ctx)) return [];
  const n = astralNow(ctx), on = partsN(n), pic = el('i', 'as-mini');
  pic.innerHTML = figure(n);
  return [stripBar('Астральное тело', [el('span', 'as-st' + (on ? ' is-on' : ''), on || 'не призвано')], () => astralSheet(ctx), { say: `Астральное тело: ${on || 'не призвано'}. Открыть`, cls: 'is-ast', pic })];
}

/** Своё окно вместо обычной карточки умения. @param {any} ctx @param {any} a @returns {boolean} открыто ли */
export function astralOpen(ctx, a) {
  if (!ASTRAL.includes(a.id) || !hasAstral(ctx)) return false;
  astralSheet(ctx);
  return true;
}

/** Место плитки под частью: без подложки, часть сама уже рамка. @param {string} k @param {HTMLElement} t */
const spot = (k, t) => { const g = markPlace(el('div', 'as-spot ft-new'), `astral.${k}`); g.append(t); return settle(g); };

/** Что призванная часть умеет прямо сейчас: плитки, которые бьют и бросают отсюда же. @param {any} ctx @param {'arms'|'face'|'body'} k */
function partDo(ctx, k) {
  const g = el('div', 'as-do'), S = ctx.sheet, adv = ctx.adv ? { adv: ctx.adv } : {};
  const skill = (/** @type {'insight'} */ id) => rollTile('skill', SKILLS[id].n, S.skills[id].v, () => ctx.play({ t: 'roll.check', ab: SKILLS[id].ab, skill: id, ...adv }), { prof: S.skills[id].prof });
  const rolls = el('div', 'k-rolls is-two');
  if (k === 'arms') {
    const a = (S.attacks || []).find((/** @type {any} */ x) => x.kind === 'unarmed');
    if (a) g.append(spot('arms', atkCard(ctx, a)));
    rolls.append(skill(/** @type {any} */ ('athletics')), rollTile('save', 'Спасбросок Силы', S.saves.str.v, () => ctx.play({ t: 'roll.save', ab: 'str', ...adv }), { prof: S.saves.str.prof }));
  }
  if (k === 'face') rolls.append(skill('insight'), skill(/** @type {any} */ ('intimidation')));
  if (rolls.childElementCount) g.append(rolls);
  const less = k === 'body' ? actOf(ctx, 'deflect-energy') : null;
  if (less) g.append(spot('body', tile(ctx, { kind: 'act', act: less }, () => hpSheet(ctx, 'hurt'))), el('p', 'ps-note', 'Впишите урон, и отражение можно включить там же.'));
  return g;
}

/** Окно «Астральное тело». @param {any} ctx */
export function astralSheet(ctx) {
  const lvl = monkLvl(ctx), n = astralNow(ctx), ki = ctx.sheet.res.ki, wis = signed(ctx.sheet.mod?.wis ?? 0), ac = ctx.sheet.ac;
  // кость Боевых искусств и сложность — из самого умения, как их посчитало ядро
  const arms = actOf(ctx, ARMS), die = /d(\d+)/.exec(String(arms.dmg?.[0]?.d || ''))?.[1] || '4', dc = arms.save?.dc;
  const can = { arms: !n.arms, face: !!actOf(ctx, FACE) && !n.face, wake: !!actOf(ctx, WAKE) && !n.wake };
  const pick = { arms: can.arms, face: can.face && ki.left > 1 };
  let whole = can.wake && !can.arms && !can.face;
  ctx.drawer.push({
    title: 'Астральное тело', sub: n.arms || n.face ? 'держится 10 минут' : 'бонусное действие',
    body: (/** @type {HTMLElement} */ box) => {
      const root = el('div', 'as-w'), fig = el('div', 'as-pic'), rows = el('div', 'as-rows'), warn = el('p', 'pw-at'), out = el('p', 'drawer-foot');
      root.dataset.stay = '';
      out.setAttribute('aria-live', 'polite');
      const meter = fromTo({ n: 'Очки ци', sign: el('i', `pip ${resLook('ki', ki.src)}`), kind: 'pool' });
      // полетели кости (руки, появляясь, ранят врагов) — окно закроет бросок
      const play = (/** @type {any} */ cmd) => {
        const q = ctx.play(cmd);
        if (q.no) { noLine(ctx, out, q.no, () => out.replaceChildren()); return; }
        ctx.redraw();
        if (!(q.events || []).some((/** @type {any} */ e) => e.t === 'roll')) ctx.drawer.hide();
      };
      const use = useBtn(() => {
        if (whole) play({ t: 'use', act: WAKE });
        else play({ t: 'use', act: pick.arms ? ARMS : FACE, ...(pick.arms && pick.face ? { opts: { also: [FACE] } } : {}) });
      }, { label: ' ' });
      const draw = () => {
        /** @type {import('../astral.js').Parts} */
        const x = { arms: n.arms || ((whole || pick.arms) && 'go'), face: n.face || ((whole || pick.face) && 'go'), wake: n.wake || whole };
        x.body = lvl >= 11 && !!x.arms && !!x.face && (n.body || 'go');
        fig.innerHTML = figure(x);
        rows.replaceChildren();
        /** @param {string} name @param {string} text @param {string} price @param {boolean | 'go' | undefined} st @param {{tap?: (() => void) | null, more?: Node}} [o] */
        const row = (name, text, price, st, o = {}) => {
          const b = o.tap ? btn('as-row', o.tap) : el('div', 'as-row');
          b.classList.toggle('is-on', st === true);
          b.classList.toggle('is-go', st === 'go');
          if (o.tap) b.setAttribute('aria-pressed', String(st === 'go'));
          b.append(el('b', '', name), el('small', '', st === true ? 'сейчас с вами' : price), el('span', '', text));
          if (o.more) b.append(o.more);
          rows.append(b);
        };
        const part = (/** @type {'arms'|'face'} */ k) => (can[k] && !whole ? () => { pick[k] = !pick[k]; draw(); } : null);
        const price = whole ? '' : '1 ци';
        row('Руки', `Бьют силовым полем, от Мудрости: 1к${die} ${wis}. В свой ход достают на 10 футов. В проверках и спасбросках Силы вместо неё Мудрость.`, price, x.arms, { tap: part('arms'), more: n.arms ? partDo(ctx, 'arms') : undefined });
        if (actOf(ctx, FACE)) row('Лик', 'Видите в любой темноте на 120 футов. Проницательность и Запугивание с преимуществом. Голос слышит один или все в 600 футах.', price, x.face, { tap: part('face'), more: n.face ? partDo(ctx, 'face') : undefined });
        if (lvl >= 11) row('Торс', `Реакцией уменьшает урон стихий, звука и силового поля на 1к10 ${wis}. Раз в ход удар руками сильнее на 1к${die}.`, whole ? '' : 'сам, когда есть руки и лик', x.body, { more: n.body ? partDo(ctx, 'body') : undefined });
        if (x.wake) row('Пробуждение', `Класс доспеха ${n.wake ? ac : `${ac} → ${ac + 2}`}. Действием «Атака» три удара руками вместо двух.`, '', n.wake || 'go');
        const cost = whole ? 5 : Number(pick.arms) + Number(pick.face), poor = cost > ki.left;
        meter.set('Очки ци', ki.left, poor ? ki.left : ki.left - cost, ki.max);
        warn.hidden = whole || !pick.arms;
        warn.textContent = `Появляясь, руки ранят врагов в 10 футах на 2к${die}. Спасает спасбросок Ловкости, сложность ${dc}.`;
        const what = listWords([pick.arms ? 'руки' : '', pick.face ? 'лик' : ''].filter(Boolean));
        /** @type {HTMLElement} */ (use.querySelector('.use-btn-t')).textContent = poor ? `Нужно ${cost} ци, есть ${ki.left}` : whole ? 'Пробудить целиком за 5 ци' : cost ? `Призвать ${what} за ${cost} ци` : 'Отметьте, что призвать';
        use.disabled = !cost || poor;
      };
      root.append(fig);
      if (can.wake && (can.arms || can.face)) root.append(modeSwitch([{ v: false, n: 'По частям', by: '1 ци за часть' }, { v: true, n: 'Целиком', by: 'пробудить, 5 ци' }], whole, (v) => { whole = v; draw(); }, { label: 'Как призвать', hide: true, key: 'astral' }));
      root.append(rows);
      box.append(root);
      draw();
      const top = actsOf(box);
      if (!n.wake && (can.arms || can.face || can.wake)) top.append(warn, meter.el, use, out);
      const now = ASTRAL.filter((id) => (ctx.hero.state?.act || []).some((/** @type {any} */ a) => a.id === id));
      if (now.length) top.append(softBtn('10 минут прошли', () => play({ t: 'act.end', id: now[0], ...(now.length > 1 ? { also: now.slice(1) } : {}) })));
    },
  });
}
