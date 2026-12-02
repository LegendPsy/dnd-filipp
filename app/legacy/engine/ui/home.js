// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home.js
export function mountHome(root, ctx) {
    root.replaceChildren();
    const panel = document.createElement('section');
    panel.className = 'panel';
    panel.dataset.body = 'panel';
    const emblem = document.createElement('button');
    emblem.type = 'button';
    emblem.className = 'emblem';
    emblem.setAttribute('aria-label', 'Лист героя');
    const version = document.createElement('div');
    version.className = 'version';
    version.textContent = 'сборка ' + ctx.version;
    panel.append(emblem, version);
    root.append(panel);
}
