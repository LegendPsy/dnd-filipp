// ВТОРОЕ ОКНО СЕРЕДИНЫ (Алексей 2027-01-02, только компьютер: «из одного широкого окна по центру сделать 2 поуже… у нас на
// экране не 3, а 4 окна»; на «Бое» в нём «основные действия, запасы, состояние и тому подобное»). То, что на телефоне живёт за кнопкой, здесь лежит на листе: «Запасы», «Общие действия», «Состояния».
//
// ЗАКОН: блок открыт — его кнопки на экране нет (одно дело не показываем двумя кнопками). Не вошёл по высоте — он снова
// за своей кнопкой, на прежнем месте. Первыми стоят запасы, последними состояния: последний и уходит первым.
// Плитки те же, что в окнах (stocksGrid, basicTiles, condTile): своего вида здесь нет, только сетка (wide.css, .op-*).
import { CONDITIONS } from '../format/dict.js';
import { condCheck } from './cond-check.js';
import { el, btn } from './tabs/parts.js';
import { soft } from './foot.js';
import { partHead } from './heads.js';
import { condTile } from './kit.js';
import { settle } from './picks.js';
import { onName } from './desc.js';
import { condSheet } from './tabs/character.js';
import { stocksGrid } from './tabs/character2.js';
import { basicTiles } from './tabs/fight.js';
import { illsSheet } from './tabs/ills.js';

/** @typedef {'stocks' | 'basics' | 'conds'} OpenId */

/** «Состояния»: нажал — включилось, нажал ещё раз — снялось, ошибся — «Отменить» на портрете. @param {any} ctx */
function condsGrid(ctx) {
  const grid = el('div', 'op-conds');
  const ids = Object.keys(CONDITIONS).filter((id) => id !== 'exhaustion');
  const now = new Set((ctx.hero.state?.cond || []).map((/** @type {any} */ c) => c.id)), exh = ctx.hero.state?.exh || 0;
  const { notes } = condCheck(ctx.hero, ctx.rules, ids, { on: now, exh });
  for (const id of ids) {
    const held = !!notes[id]?.held && !now.has(id);
    const t = condTile(id, (e) => {
      if (onName(e)) return;
      if (held) { condSheet(ctx); return; }
      const on = new Set(now);
      if (on.has(id)) on.delete(id); else on.add(id);
      const chk = condCheck(ctx.hero, ctx.rules, ids, { on, exh });
      // не включится или надо учесть — решают в окне, там сказано почему
      if (on.has(id) && chk.notes[id]?.no) { condSheet(ctx); return; }
      for (const cmd of chk.cmds) if (ctx.play(cmd).no) { ctx.redraw(); condSheet(ctx); return; }
      ctx.redraw();
    }, { on: now.has(id) || held, held, n: soft(CONDITIONS[id]) });
    grid.append(t);
  }
  const more = (/** @type {string} */ n, /** @type {boolean} */ on, /** @type {() => void} */ go) => {
    const b = btn('cond-tile op-go' + (on ? ' is-on' : ''), go);
    b.append(el('b', 'cond-tile-n', n));
    grid.append(b);
  };
  more(exh ? `Истощение ${exh}` : 'Истощение', !!exh, () => condSheet(ctx));
  more('Яды и болезни', !!ctx.hero.state?.ills?.length, () => illsSheet(ctx));
  return grid;
}

/** @type {Record<OpenId, {n: string, foot: string, make: (ctx: any) => HTMLElement}>} */
const BLOCKS = {
  stocks: { n: 'Запасы', foot: '.foot-stocks', make: (ctx) => stocksGrid(ctx) },
  basics: { n: 'Общие действия', foot: '', make: (ctx) => { const g = el('div', 'ft-acts op-basics'); g.append(...basicTiles(ctx)); return settle(g); } },
  conds: { n: 'Состояния', foot: '.foot-cond', make: condsGrid },
};

/**
 * Блоки для середины листа, в порядке важности.
 * @param {any} ctx @param {OpenId[]} ids
 */
export function openBlocks(ctx, ids) {
  const box = el('div', 'op');
  const parts = ids.map((id) => {
    const sec = el('section', 'op-b');
    sec.dataset.open = id;
    sec.append(partHead(BLOCKS[id].n, { s: true }), BLOCKS[id].make(ctx));
    box.append(sec);
    return { id, sec, keys: /** @type {HTMLElement[]} */ ([]) };
  });
  /** Кнопка, которая не нужна, пока блок открыт. @param {OpenId} id @param {HTMLElement | null} key */
  const hide = (id, key) => { if (key) parts.find((p) => p.id === id)?.keys.push(key); };
  return {
    box,
    all: ids.length,
    hide,
    /** Открыть первые k блоков, остальные — за своими кнопками. @param {number} k */
    show(k) {
      parts.forEach((p, i) => {
        p.sec.hidden = i >= k;
        for (const b of p.keys) b.hidden = i < k;
      });
      box.hidden = !k;
    },
    /** Нижний ряд героя: его кнопки уступают открытым блокам. @param {HTMLElement} row */
    foot(row) {
      for (const p of parts) if (BLOCKS[p.id].foot) hide(p.id, row.querySelector(BLOCKS[p.id].foot));
      row.classList.add('is-open');
      return row;
    },
  };
}

/** Открыть столько блоков, сколько входит; окно сменило размер — пересчитать. @param {ReturnType<typeof openBlocks>} open @param {() => boolean} fits */
function fitOpen(open, fits) {
  const fit = () => {
    if (!open.box.isConnected) { removeEventListener('resize', fit); return; }
    for (let k = open.all; k >= 0; k--) { open.show(k); if (!k || fits()) return; }
  };
  fit();
  requestAnimationFrame(fit);
  document.fonts?.ready.then(() => requestAnimationFrame(fit));
  addEventListener('resize', fit);
}

/**
 * Второе окно «Боя»: запасы, общие действия, состояния. Не вошло по высоте — последний блок снова за своей кнопкой, и
 * «Бой» по-прежнему нигде не листается.
 * @param {HTMLElement} pane куда @param {any} ctx @param {HTMLElement} fight первое окно: в нём кнопки открытого
 */
export function mountFightSide(pane, ctx, fight) {
  const open = openBlocks(ctx, ['stocks', 'basics', 'conds']);
  pane.append(open.box);
  open.hide('basics', fight.querySelector('.ft-top3 > .ft-basic'));
  const row = /** @type {HTMLElement | null} */ (fight.querySelector('.foot-row.is-hero'));
  if (row) open.foot(row);
  fitOpen(open, () => open.box.offsetHeight <= pane.clientHeight - 20);
}

/** «Персонаж»: под числами запасы и состояния, пока столбец не начал листаться. @param {HTMLElement} pane @param {any} ctx */
export function mountHeroUnder(pane, ctx) {
  const top = /** @type {HTMLElement | null} */ (pane.querySelector('.p2-top')), row = /** @type {HTMLElement | null} */ (pane.querySelector('.p2-now > .foot-row'));
  if (!top || !row) return;
  const open = openBlocks(ctx, ['stocks', 'conds']);
  top.append(open.box);
  open.foot(row);
  fitOpen(open, () => top.scrollHeight <= top.clientHeight + 1);
}
