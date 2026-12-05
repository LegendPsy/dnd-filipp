// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home.js
import { listLocal } from '../store/local.js';
import { enablePress } from './press.js';
export const DRAFT_KEY = 'app-create-draft';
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
        draft = !!(kv === null || kv === void 0 ? void 0 : kv.getItem(DRAFT_KEY));
    }
    catch (_a) { }
    col.append(emblem);
    if (ctx.note) {
        const n = document.createElement('p');
        n.className = 'home-note';
        n.textContent = ctx.note;
        col.append(n);
    }
    col.append(link('home-go', draft ? 'Продолжить создание героя' : 'Создать героя', '?make=1'));
    const heroes = kv ? listLocal((kv)) : [];
    if (heroes.length) {
        const list = document.createElement('nav');
        list.className = 'home-heroes';
        list.setAttribute('aria-label', 'Герои на этом телефоне');
        for (const h of heroes.slice(0, 6))
            list.append(link('home-hero', h.name || 'Герой без имени', '?h=' + encodeURIComponent(h.id)));
        col.append(list);
    }
    const version = document.createElement('div');
    version.className = 'version';
    version.textContent = 'сборка ' + ctx.version;
    panel.append(col, version);
    root.append(panel);
}
