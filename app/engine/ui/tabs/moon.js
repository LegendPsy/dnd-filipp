// ЛУНА (Лунное чародейство): полоса на «Бое» и окно (показ одобрен Алексеем 2026-12-25). Сверху три фазы, под ними всё, что
// даёт нажатая: даровое заклинание, дешёвая метамагия, сила фазы, заклинания и феномен. Смотреть можно любую, меняет фазу
// кнопка внизу. Какие заклинания и школы у фазы, читаем из правил, здесь только слова.
import { SCHOOLS } from '../../format/dict.js';
import { stripBar } from '../kit.js';
import { fixPart, resFixes } from '../fix.js';
import { tray, settle } from '../picks.js';
import { tile } from '../tile.js';
import { listWords } from '../words.js';
import { openPinned } from './fight.js';
import { el, useBtn, svg, note, foot, head, win, go, pickGrid, keep, meter, acts, actOf, hasFeat, lvlOf, low, relabel } from './own-kit.js';

const MODE = 'lunar-phase', FEAT = 'lunar-embodiment', BOONS = 'lunar-boons';
/** «Лунная сила» (14 уровень) словами. @type {Record<string, string>} */
const POWER = {
  full: 'Можно зажечь лунный свет: в нём вы и друзья лучше ищете и замечаете.',
  new: 'Преимущество на Скрытность. В темноте по вам атакуют с помехой.',
  crescent: 'Сопротивление некротической энергии и излучению.',
};

/** Луна в этой фазе. @param {string} ph @param {string} [cls] */
const moonPic = (ph, cls = '') => svg('ow-moon' + (cls ? ' ' + cls : ''), '0 0 48 48', `<circle class="d" cx="24" cy="24" r="18"/>${
  ph === 'full' ? '<circle class="l" cx="24" cy="24" r="18"/><path class="c" d="M17 17a3.5 3.5 0 1 0 .1 0M30 27a4.5 4.5 0 1 0 .1 0M29 14a2 2 0 1 0 .1 0"/>'
    : ph === 'crescent' ? '<path class="l" d="M24 6a18 18 0 0 1 0 36 23 23 0 0 0 0-36z"/>' : '<circle class="r" cx="24" cy="24" r="18"/>'}`);

const moonNow = (/** @type {any} */ ctx) => ctx.hero.state?.modes?.[MODE];

/**
 * Фазы по правилам: имя, даровое заклинание, заклинания фазы с их уровнями, школы «Лунных даров».
 * @param {any} ctx @returns {{list: Array<{id: string, n: string, free: string, spells: Array<{id: string, at: number}>, schools: string[]}>, change: number}}
 */
function phases(ctx) {
  const f = ctx.rules.features.get(FEAT).f, mode = f.modes.find((/** @type {any} */ m) => m.id === MODE);
  const free = (/** @type {string} */ ph) => f.spells.find((/** @type {any} */ s) => s.how === 'innate' && s.if === `mode:${MODE}=${ph}`).id;
  // в правилах заклинания фаз лежат подряд, и первым в каждой фазе стоит её даровое
  const firsts = new Set(mode.opts.map((/** @type {any} */ o) => free(o.id)));
  /** @type {Map<string, any[]>} */
  const by = new Map();
  /** @type {any[]} */
  let part = [];
  for (const s of f.spells) {
    if (s.how !== 'known') continue;
    if (firsts.has(s.id)) by.set(s.id, (part = []));
    part.push(s);
  }
  return {
    change: mode.change?.at || 0,
    list: mode.opts.map((/** @type {any} */ o) => ({
      id: o.id, n: o.n, free: free(o.id), spells: by.get(free(o.id)) || [],
      schools: (/school:([\w|]+)/.exec(ctx.rules.acts.get(`${BOONS}-${o.id}`)?.a?.if || '')?.[1] || '').split('|').filter(Boolean),
    })),
  };
}

/** «ограждения и прорицания»: школы в родительном падеже. @param {string[]} ids */
const schoolWords = (ids) => listWords(ids.map((id) => { const w = SCHOOLS[id].toLowerCase(); return w.slice(0, -1) + (w.endsWith('е') ? 'я' : 'и'); }));

/** Полоса на «Бое». @param {any} ctx @returns {HTMLElement[]} */
export function moonBar(ctx) {
  if (!hasFeat(ctx, FEAT)) return [];
  const m = moonNow(ctx), n = phases(ctx).list.find((x) => x.id === m)?.n || 'фаза не выбрана';
  return [stripBar('Луна', [el('span', 'as-st is-on', n)], () => moonSheet(ctx), { cls: 'is-moon', pic: moonPic(m || 'new', 'is-mini'), say: `Луна: ${n}. Открыть` })];
}

/** Окно «Луна». @param {any} ctx @param {{at?: string, fix?: boolean}} [o] at — какую фазу смотрим; fix — открыто из «Запасов» */
export function moonSheet(ctx, o = {}) {
  const now = moonNow(ctx), L = lvlOf(ctx, 'sorcerer'), all = phases(ctx), of = (/** @type {string} */ id) => all.list.find((x) => x.id === id) || all.list[0];
  // фазу уже выбрали сегодня: сменить её можно за единицу, и то лишь с 6 уровня
  const paid = !!now && !(ctx.hero.state?.modesOpen || []).includes(MODE), shut = paid && L < all.change;
  let ph = o.at || now || all.list[0].id;
  win(ctx, 'Луна', now ? `сегодня ${low(of(now).n)}` : 'выберите фазу', (box, top, out) => {
    const say = el('div', 'ow-stack'), foots = foot(''), pay = el('div');
    const b = useBtn(() => go(ctx, out, { t: 'mode.set', mode: MODE, opt: ph }, { again: () => moonSheet(ctx, { ...o, at: ph }) }));
    const draw = () => {
      const x = of(ph), on = ph === now, sp = ctx.rules.spells.get(x.free), used = ctx.sheet.res?.[x.free], boons = ctx.sheet.res?.[BOONS];
      const list = tray('own.moon', x.spells.filter((s) => L >= s.at).map((s) => tile(ctx, { kind: 'spell', rec: ctx.rules.spells.get(s.id), sp: ctx.sheet.spells.find((/** @type {any} */ y) => y.id === s.id) }, () => { openPinned(ctx, { k: 'spell', id: s.id, ...(s.id === x.free ? { pay: x.free } : {}) }); })));
      list.dataset.stay = '';
      say.replaceChildren(
        keep(`Даром раз в день: «${sp?.n}»`, used && !used.left ? 'Сегодня уже было. Вернётся после долгого отдыха.' : 'Без ячейки, пока на небе эта фаза.', on),
        ...(boons ? [keep('Метамагия дешевле на 1', `Для заклинаний школ ${schoolWords(x.schools)}. Осталось ${boons.left} из ${boons.max}.`, on)] : []),
        ...(hasFeat(ctx, 'lunar-empowerment') ? [keep('Сила фазы', POWER[ph], on)] : []),
        head('Заклинания этой фазы'), settle(list), note('Знаете их всегда, в любую фазу.'),
        ...(on && ph === 'full' && actOf(ctx, 'lunar-empowerment-light') ? [acts(ctx, 'own.moon-light', ['lunar-empowerment-light'])] : []),
        ...(on && actOf(ctx, `lunar-phenomenon-${ph}`) ? [head('Лунный феномен'), acts(ctx, 'own.moon-deed', [`lunar-phenomenon-${ph}`])] : []));
      b.hidden = on || shut;
      relabel(b, `${now ? 'Сменить на' : 'Выбрать'} ${low(x.n)}`);
      pay.replaceChildren(...(!on && paid && !shut ? [meter(ctx, 'sorcery-points', -1, 'Единицы чародейства')] : []));
      foots.textContent = on ? 'Эта фаза сейчас. Нажмите другую, чтобы посмотреть, что даёт она.'
        : shut ? `На сегодня фаза выбрана. Сменить её можно после долгого отдыха, а с ${all.change} уровня и среди дня за единицу чародейства.`
          : paid ? 'Бонусное действие. После долгого отдыха фазу выбирают даром.' : 'После долгого отдыха фазу выбирают даром.';
    };
    box.append(pickGrid(all.list.map((x) => ({ v: x.id, pic: moonPic(x.id), n: x.n, s: x.id === now ? 'сейчас' : '' })), ph, (v) => { ph = v; draw(); }, { cls: 'is-moon', label: 'Фаза луны' }), say);
    if (o.fix) fixPart(ctx, box, resFixes(ctx, BOONS), () => moonSheet(ctx, { ...o, at: ph }));
    top.append(pay, b, foots);
    draw();
  });
}
