// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/hero-link.js
import { el } from './tabs/parts.js';
import { softBtn } from './buttons.js';
import { codeGroups } from './home.js';
async function copy(t) {
    try {
        await globalThis.navigator.clipboard.writeText(t);
        return true;
    }
    catch (_a) {
        return false;
    }
}
export function shareLink(save) {
    const link = save.link(), url = el('div', 'set-link', link);
    url.hidden = true;
    const share = softBtn('Отправить ссылку на героя', async () => {
        var _a, _b, _c;
        const nav = (globalThis.navigator);
        if (nav === null || nav === void 0 ? void 0 : nav.share) {
            try {
                await nav.share({ title: 'Герой', url: link });
                share.textContent = 'Ссылка отправлена';
                (_a = save.kept) === null || _a === void 0 ? void 0 : _a.call(save);
                return;
            }
            catch (e) {
                if (((_b = (e)) === null || _b === void 0 ? void 0 : _b.name) === 'AbortError')
                    return;
            }
        }
        const ok = await copy(link);
        share.textContent = ok ? 'Ссылка скопирована' : 'Скопируйте ссылку ниже';
        url.hidden = ok;
        if (ok)
            (_c = save.kept) === null || _c === void 0 ? void 0 : _c.call(save);
    }, 'set-share');
    return [share, url];
}
export function copyCode(save) {
    const code = el('div', 'set-code', codeGroups(save.id));
    code.setAttribute('aria-label', 'Код героя');
    const cp = softBtn('Скопировать код', async () => {
        var _a;
        const ok = await copy(save.id);
        cp.textContent = ok ? 'Код скопирован' : 'Перепишите код выше';
        if (ok)
            (_a = save.kept) === null || _a === void 0 ? void 0 : _a.call(save);
    }, 'set-copy');
    return [code, cp];
}
