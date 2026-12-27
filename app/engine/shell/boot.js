// Запуск приложения. Первое, что выполняется на телефоне.
// 1. Если на телефоне уже ждёт скачанная новая версия, включаем её и перезапускаемся
//    (до того, как что-то показали: игрок видит сразу новое, без уведомлений).
//    Самое первое открытие: сначала скачиваем приложение целиком (whole.js).
// 2. Узнаём по адресу, что открыть: главную, создание (?make=1), героя (?h=…) или тестового героя (?sample=…).
// 3. Показываем экран.
// 4. Следим за возвращениями в приложение и подтягиваем новую версию (fresh.js).
import { VERSION } from './version.js';
import { applyWaitingUpdate, registerWorker } from './update.js';
import { wholeApp } from './whole.js';
import { watchFresh } from './fresh.js';
import { readRoute } from './route.js';
import { keepFullHeight } from './viewport.js';

async function start() {
  const root = document.getElementById('app');
  if (!root) throw new Error('В index.html нет <main id="app">');

  if (await applyWaitingUpdate()) return; // страница сейчас перезагрузится
  // iOS на экране «Домой»: после клавиатуры страница остаётся ниже экрана — возвращаем полную высоту
  keepFullHeight(root);

  await wholeApp(); // самое первое открытие: сначала всё приложение на телефон, потом показ

  const route = readRoute(location);
  /** Приглашение в партию едет дальше вместе с героем. */
  const party = route.party ? '&party=' + route.party : '';
  /** Тестовый герой есть, а записать его некуда. */
  let full = false;
  if (route.sample) {
    // тестовый герой: копия сохраняется как обычный герой, дальше открывается его лист
    const [{ makeSample, SAMPLES }, { makeCloud }] = await Promise.all([import('../ui/samples.js'), import('../store/cloud.js')]);
    const id = await makeSample(route.sample, { kv: localStorage, tab: sessionStorage, cloud: makeCloud() });
    if (id) {
      location.replace('?h=' + id + party);
      return;
    }
    full = route.sample in SAMPLES;
  }
  if (route.make) {
    const { openMake } = await import('../ui/open.js');
    openMake(root, route.party);
  } else if (route.heroId) {
    const { openSheet } = await import('../ui/open.js');
    if (!(await openSheet(root, route.heroId, route.party))) {
      const { mountHome } = await import('../ui/home.js');
      mountHome(root, {
        version: VERSION, route, code: route.heroId,
        note: 'Этого героя нет на телефоне, и с сервера он не пришёл. Проверьте код или откройте ещё раз, когда будет интернет.',
      });
    }
  } else {
    const { mountHome } = await import('../ui/home.js');
    mountHome(root, { version: VERSION, route, ...(full ? { note: 'Этот герой не открылся: на устройстве кончилось место. Уберите ненужных героев и попробуйте ещё раз.' } : {}) });
  }

  document.documentElement.dataset.ready = '1';
  registerWorker();
  // приложение снова на экране (айфон будит его из памяти): спросить сервер и подтянуть новую версию
  watchFresh({ make: !!route.make });
}

start().catch((err) => {
  document.documentElement.dataset.ready = 'error';
  console.error(err);
});
