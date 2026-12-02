// Запуск приложения. Первое, что выполняется на телефоне.
// 1. Если на телефоне уже ждёт скачанная новая версия, включаем её и перезапускаемся
//    (до того, как что-то показали: игрок видит сразу новое, без уведомлений).
// 2. Узнаём героя по адресу (?h=…).
// 3. Показываем экран.
import { VERSION } from './version.js';
import { applyWaitingUpdate, registerWorker } from './update.js';
import { readRoute } from './route.js';

async function start() {
  const root = document.getElementById('app');
  if (!root) throw new Error('В index.html нет <main id="app">');

  if (await applyWaitingUpdate()) return; // страница сейчас перезагрузится

  const route = readRoute(location);
  const { mountHome } = await import('../ui/home.js');
  mountHome(root, { version: VERSION, route });

  document.documentElement.dataset.ready = '1';
  registerWorker();
}

start().catch((err) => {
  document.documentElement.dataset.ready = 'error';
  console.error(err);
});
