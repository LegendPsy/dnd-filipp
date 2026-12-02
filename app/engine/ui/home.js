// Пустой экран каркаса: панель в общем облике и эмблема.
// Настоящие экраны (вкладки, карточки, бой) делаются в этапе C поверх живой панели.

/**
 * @param {HTMLElement} root <main id="app">
 * @param {{ version: string, route: import('../shell/route.js').Route }} ctx
 */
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
