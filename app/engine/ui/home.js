// Главная: эмблема, «Создать героя» (или «Продолжить создание», если черновик уже есть) и герои этого телефона.
// Создание открывается адресом ?make=1, герой — ?h=<код> (engine/shell/route.js).

import { listLocal } from '../store/local.js';
import { enablePress } from './press.js';

/** Ключ черновика создания на телефоне (общий с экраном создания). */
export const DRAFT_KEY = 'app-create-draft';

/**
 * @param {HTMLElement} root <main id="app">
 * @param {{ version: string, route: import('../shell/route.js').Route, kv?: Storage, note?: string }} ctx
 */
export function mountHome(root, ctx) {
  root.replaceChildren();
  root.classList.remove('is-sheet');
  enablePress(document);
  const kv = ctx.kv || globalThis.localStorage;

  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.dataset.body = 'panel';

  const col = document.createElement('div');
  col.className = 'home';

  const emblem = document.createElement('button');
  emblem.type = 'button';
  emblem.className = 'emblem';
  emblem.setAttribute('aria-label', 'Лист героя');

  /** @param {string} cls @param {string} text @param {string} href */
  const link = (cls, text, href) => {
    const a = document.createElement('a');
    a.className = cls;
    a.textContent = text;
    a.href = href;
    a.dataset.press = '';
    return a;
  };

  let draft = false;
  try {
    draft = !!kv?.getItem(DRAFT_KEY);
  } catch {}
  col.append(emblem);
  if (ctx.note) {
    const n = document.createElement('p');
    n.className = 'home-note';
    n.textContent = ctx.note;
    col.append(n);
  }
  col.append(link('home-go', draft ? 'Продолжить создание героя' : 'Создать героя', '?make=1'));

  const heroes = kv ? listLocal(/** @type {any} */ (kv)) : [];
  if (heroes.length) {
    const list = document.createElement('nav');
    list.className = 'home-heroes';
    list.setAttribute('aria-label', 'Герои на этом телефоне');
    for (const h of heroes.slice(0, 6)) list.append(link('home-hero', h.name || 'Герой без имени', '?h=' + encodeURIComponent(h.id)));
    col.append(list);
  }

  const version = document.createElement('div');
  version.className = 'version';
  version.textContent = 'сборка ' + ctx.version;

  panel.append(col, version);
  root.append(panel);
}
