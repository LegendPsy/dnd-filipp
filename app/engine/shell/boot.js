// Запуск приложения. Первое, что выполняется на телефоне.
// 1. Если на телефоне уже ждёт скачанная новая версия, включаем её и перезапускаемся
//    (до того, как что-то показали: игрок видит сразу новое, без уведомлений).
// 2. Узнаём по адресу, что открыть: главную, создание (?make=1) или героя (?h=…).
// 3. Показываем экран.
import { VERSION } from './version.js';
import { applyWaitingUpdate, registerWorker } from './update.js';
import { readRoute } from './route.js';

async function start() {
  const root = document.getElementById('app');
  if (!root) throw new Error('В index.html нет <main id="app">');

  if (await applyWaitingUpdate()) return; // страница сейчас перезагрузится

  const route = readRoute(location);
  if (route.make) {
    const { openMake } = await import('../ui/open.js');
    openMake(root);
  } else if (route.heroId) {
    const { openSheet } = await import('../ui/open.js');
    if (!(await openSheet(root, route.heroId))) {
      const { mountHome } = await import('../ui/home.js');
      mountHome(root, { version: VERSION, route, note: 'Этого героя нет на телефоне. Открой ссылку ещё раз, когда будет сеть: он придёт с сервера.' });
    }
  } else {
    const { mountHome } = await import('../ui/home.js');
    mountHome(root, { version: VERSION, route });
  }

  document.documentElement.dataset.ready = '1';
  registerWorker();
}

start().catch((err) => {
  document.documentElement.dataset.ready = 'error';
  console.error(err);
});
