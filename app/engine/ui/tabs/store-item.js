// ХРАНЯЩИЙ ЗАКЛИНАНИЯ ПРЕДМЕТ (изобретатель, 11 уровень): окно вещи и окно «Сменить или снять» (показ одобрен Алексеем
// 2026-12-25). Вход: плитка заклинания на «Бое», карточка самой вещи и мастерская. Какая вещь годится, что меняется и
// счёт раз ведёт ядро (core/artificer.js storeItems, storeSet), слова для плиток лежат в ui/own.js.
import { storeItems } from '../../core/artificer.js';
import { castOf, onClassList } from '../../format/hero.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { storeIt, storeName, storing } from '../own.js';
import { apply } from '../../core/apply.js';
import { LEAVE } from '../leave.js';
import { findBox } from '../fields.js';
import { modeSwitch } from '../modes.js';
import { leftOf } from '../res.js';
import { roman } from '../words.js';
import { nameOf } from './bag.js';
import { seatPic } from './infuse.js';
import { sayMarked } from './parts.js';
import { el, useBtn, note, foot, head, win, go, pickGrid, row, rows, pips, low, relabel } from './own-kit.js';

const CLS = 'artificer';
const plainWord = (/** @type {string} */ t) => t.trim().toLowerCase().replace(/ё/g, 'е');

/** Строка «что хранит» для мастерской; предмета у героя ещё нет — null. @param {any} ctx */
export function storeRow(ctx) {
  const s = storing(ctx);
  return s && row(storeName(ctx), '', s.id ? `${s.n}: ${s.r.left} из ${s.r.max}` : 'пусто, можно вложить', () => storeSheet(ctx), s.id ? 'is-on' : '');
}

/** «Хранит заклинание» на карточке самой вещи. @param {any} ctx @param {HTMLElement} box @param {any} it */
export function storeOnItem(ctx, box, it) {
  const s = storing(ctx);
  if (!s || storeIt(ctx)?.uid !== it.uid) return;
  box.append(head('Хранит заклинание'), rows([s.id
    ? row(s.n, `${s.r.left} из ${s.r.max}`, 'Любой, кто держит эту вещь, может его наложить. Ячейка не нужна.', () => storeSheet(ctx), 'is-on')
    : row('Пусто', '', 'Нажмите, чтобы вложить заклинание.', () => storeSet(ctx))]));
}

/** Окно вещи: наложить самому или отметить, что наложил друг. @param {any} ctx */
export function storeSheet(ctx) {
  const s = storing(ctx);
  if (!s?.id) { storeSet(ctx); return; }
  const cmd = { t: 'cast', spell: s.id, via: 'res', res: s.res }, rec = ctx.rules.spells.get(s.id), dc = (ctx.sheet.spells || []).find((/** @type {any} */ x) => x.id === s.id && x.res === s.res)?.dc;
  // «на кого» спрашиваем, только когда заклинание можно и на себя, и на другого
  const dry = s.r.left > 0 ? apply(ctx.hero, cmd, ctx.rules, {}) : null, asks = dry?.no?.need?.field === 'self' || !!rec.heal;
  win(ctx, storeName(ctx), 'хранит заклинание', (box, top, out) => {
    let who = asks ? 'other' : 'me';
    const h = el('div', 'ow-hold'), f = foot(''), t = spellTexts[s.id] || {};
    h.append(seatPic(true), el('b', '', s.n), el('small', '', leftOf(s.r.left, s.r.max)), pips(s.res, s.r, 'is-row'));
    const b = useBtn(() => {
      if (who === 'they') { go(ctx, out, { t: 'res.set', res: s.res, used: s.r.max - s.r.left + 1 }); return; }
      go(ctx, out, { ...cmd, ...(asks ? { opts: { self: who === 'self' } } : {}) }, { again: () => storeSheet(ctx) });
    }, { spent: !s.r.left });
    const draw = () => {
      relabel(b, /** @type {Record<string, string>} */ ({ me: 'Наложить', other: 'Наложить на другого', self: 'Наложить на себя', they: 'Отметить: минус один раз' })[who]);
      f.textContent = !s.r.left ? 'Разы кончились. После долгого отдыха вложите это заклинание снова или другое.'
        : who === 'they' ? 'Вещь у друга, и он наложил заклинание сам: его действие, его кубики, ваша сложность.' : `Вещь у вас. Ваше действие, ячейка не нужна.${rec.save && dc ? ` Сложность спасброска ${dc}.` : ''}`;
    };
    box.append(h, modeSwitch([...(asks ? [{ v: 'other', n: 'На другого' }, { v: 'self', n: 'На себя' }] : [{ v: 'me', n: 'Наложу я' }]), { v: 'they', n: 'Наложил друг' }], who, (v) => { who = v; draw(); }, { label: 'Кто и на кого', hide: true, key: 'ow-store-who' }),
      rows([row('Что делает заклинание', '', t.s || '', () => win(ctx, s.n, `${roman(rec.lvl)} круг`, (x) => { sayMarked(x, t.f || t.s || ''); })),
        row('Сменить или снять', '', 'Другое заклинание, другая вещь или пустая вещь. После долгого отдыха.', () => storeSet(ctx))]));
    top.append(b, f);
    draw();
  }, { stay: { 'res.set': LEAVE } }); // друг наложил сам: разом меньше, больше тут делать нечего
}

/** «Вложить заклинание», «Сменить или снять»: вещь и заклинание. @param {any} ctx */
function storeSet(ctx) {
  const s = storing(ctx) || { id: '', n: '', res: '', r: { left: 0, max: 0 } }, was = ctx.hero.state?.store?.uid, items = storeItems(ctx.hero, ctx.rules, ctx.sheet);
  const from = ctx.rules.features.get('spell-storing-item').f.choose[0].from.spells, tce = ctx.hero.house?.opt?.tce === true, list = castOf(ctx.rules, CLS)?.list || CLS;
  const all = [...ctx.rules.spells.values()].filter((x) => from.lvl.includes(x.lvl) && x.time === from.time && onClassList(x, list, tce, new Set()))
    .sort((a, b) => a.lvl - b.lvl || a.n.localeCompare(b.n, 'ru'));
  win(ctx, s.id ? 'Сменить или снять' : 'Вложить заклинание', 'после долгого отдыха', (box, top, out) => {
    let uid = was ?? items[0]?.uid ?? 'other', sp = s.id, q = '', off = false;
    const now = el('div', 'ow-hold is-line'), host = el('div'), f = foot(''), name = () => ctx.rules.spells.get(sp)?.n || '';
    const itemN = (/** @type {string} */ u) => { const it = items.find((/** @type {any} */ x) => x.uid === u); return it ? nameOf(ctx, it) : 'Вещь друга'; };
    const b = useBtn(() => go(ctx, out, off ? { t: 'store.set' } : { t: 'store.set', spell: sp, uid }, { again: () => storeSet(ctx) }));
    const here = (/** @type {string} */ u) => !!s.id && u === was;
    const grid = pickGrid([
      ...items.map((/** @type {any} */ it) => ({ v: it.uid, n: nameOf(ctx, it), s: here(it.uid) ? 'заклинание сейчас здесь' : it.eq !== undefined ? 'на вас' : 'в сумке', cls: here(it.uid) ? 'is-here' : '' })),
      { v: 'other', n: 'Вещь друга', s: here('other') ? 'заклинание сейчас здесь' : 'он и наложит', cls: here('other') ? 'is-here' : '' },
    ], uid, (v) => { uid = v; if (off) { off = false; draw(); } say(); }, { cols: 2, cls: 'is-store', label: 'В какую вещь' });
    const say = () => {
      const w = el('div');
      if (off) {
        w.append(el('b', '', 'Пусто'), el('small', '', 'Вещь останется без заклинания.'));
        now.replaceChildren(seatPic(false), w);
        b.hidden = false;
        relabel(b, `Снять: ${low(s.n)}`);
        f.textContent = `Оставшиеся разы (${s.r.left} из ${s.r.max}) пропадут.`;
        return;
      }
      const same = sp === s.id && uid === was;
      w.append(el('b', '', sp ? name() : 'Пусто'), el('small', '', sp ? `${same ? 'сейчас в вещи' : 'ляжет в вещь'}: ${low(itemN(uid))}` : 'Выберите заклинание ниже'));
      now.replaceChildren(seatPic(!!sp), w);
      b.hidden = !sp || same;
      relabel(b, `Вложить: ${low(name())}`);
      f.textContent = !sp ? 'Отметьте вещь и заклинание.' : same ? 'Отметьте другое заклинание или другую вещь.' : s.id && sp !== s.id ? `«${s.n}» уйдёт из вещи, счёт начнётся заново.` : 'Счёт начнётся заново.';
    };
    const draw = () => {
      host.replaceChildren();
      const mark = (/** @type {Element} */ r) => { for (const y of host.querySelectorAll('.as-row')) y.classList.toggle('is-on', y === r); };
      if (s.id && !q) {
        const r = row('Без заклинания', '', 'Снять то, что внутри.', () => { off = true; mark(r); say(); }, off ? 'is-on' : '');
        host.append(rows([r]));
      }
      for (const L of from.lvl) {
        const l = all.filter((x) => x.lvl === L && (!q || plainWord(x.n).includes(q)));
        if (l.length) {
          host.append(head(`${roman(L)} круг`, { count: l.length }), rows(l.map((x) => {
            const r = row(x.n, x.id === s.id ? 'сейчас внутри' : '', spellTexts[x.id]?.s || '', () => { sp = x.id; off = false; mark(r); say(); }, !off && x.id === sp ? 'is-on' : '');
            return r;
          })));
        }
      }
      if (!host.children.length) host.append(note('Такого среди заклинаний изобретателя I и II круга нет.'));
    };
    box.append(now, head('В какую вещь'), grid, note('Подходит оружие, инструменты и то, через что вы колдуете.'), head('Какое заклинание', { count: all.length }),
      note('Подходит любое из списка изобретателя, которое накладывают действием. Готовить его не нужно.'), findBox('Найти заклинание', (t) => { q = plainWord(t); draw(); }).el, host);
    top.append(b, f);
    draw();
    say();
  });
}
