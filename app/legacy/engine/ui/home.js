// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home.js
import { currentSkin } from './skin.js';
import { listLocal } from '../store/local.js';
import { enablePress } from './press.js';
import { settingsBlock } from './settings.js';
export const DRAFT_KEY = 'app-create-draft';
export function mountHome(root, ctx) {
    root.replaceChildren();
    root.classList.remove('is-sheet');
    enablePress(document);
    const kv = ctx.kv || globalThis.localStorage;
    const panel = document.createElement('section');
    panel.className = 'panel ' + (currentSkin() === 'diary' ? 'home-diary' : 'home-glass');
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
    const title = document.createElement('h1');
    title.className = 'home-title';
    title.textContent = 'Дневник героев';
    col.append(title, emblem);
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
        for (const h of heroes.slice(0, 6)) {
            const row = document.createElement('div');
            row.className = 'home-row';
            const a = link('home-hero', h.name || 'Герой без имени', '?h=' + encodeURIComponent(h.id));
            a.dataset.l = (h.name || '?').trim().charAt(0).toUpperCase();
            const del = document.createElement('button');
            del.type = 'button';
            del.className = 'home-del';
            del.setAttribute('aria-label', `Удалить героя ${h.name || ''}`.trim());
            del.dataset.press = '';
            let armed = false;
            del.addEventListener('click', async () => {
                if (!armed) {
                    armed = true;
                    row.classList.add('is-armed');
                    del.textContent = 'Удалить?';
                    return;
                }
                del.disabled = true;
                const [{ deleteHero }, { makeCloud }] = await Promise.all([import('../store/session.js'), import('../store/cloud.js')]);
                await deleteHero(h.id, { kv, tab: sessionStorage, cloud: makeCloud() });
                mountHome(root, ctx);
            });
            row.append(a, del);
            list.append(row);
        }
        col.append(list);
    }
    const setGo = document.createElement('button');
    setGo.type = 'button';
    setGo.className = 'home-set';
    setGo.textContent = 'Настройки';
    setGo.dataset.press = '';
    setGo.setAttribute('aria-expanded', 'false');
    setGo.addEventListener('click', () => {
        const was = col.querySelector(':scope > .set');
        if (was) {
            was.remove();
            setGo.setAttribute('aria-expanded', 'false');
            return;
        }
        setGo.after(settingsBlock());
        setGo.setAttribute('aria-expanded', 'true');
    });
    col.append(setGo);
    const version = document.createElement('div');
    version.className = 'version';
    version.textContent = 'сборка ' + ctx.version;
    panel.append(col, version);
    root.append(panel);
}
