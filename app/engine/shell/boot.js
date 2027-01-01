// Запуск приложения. Первое, что выполняется на телефоне.
// 1. Если на телефоне уже ждёт скачанная новая версия, включаем её и перезапускаемся
//    (до того, как что-то показали: игрок видит сразу новое, без уведомлений).
//    Самое первое открытие: сначала скачиваем приложение целиком (whole.js).
// 2. Вернулись от Google (ответ после «#») — заканчиваем вход (ui/account.js).
//    Узнаём по адресу, что открыть: главную, создание (?make=1), героя (?h=…) или тестового героя (?sample=…).
// 3. Показываем экран.
// 4. Следим за возвращениями в приложение и подтягиваем новую версию (fresh.js).
import { VERSION } from './version.js';
import { applyWaitingUpdate, registerWorker } from './update.js';
import { wholeApp } from './whole.js';
import { watchFresh } from './fresh.js';
import { readRoute } from './route.js';
import { keepFullHeight } from './viewport.js';
import { mountWinBack } from '../ui/win-back.js';

async function start() {
  const root = document.getElementById('app');
  if (!root) throw new Error('В index.html нет <main id="app">');

  if (/[?&]door=/.test(location.search)) { // ссылка входа для значка из прежней сборки: её место на своей странице (ui/login-door.js)
    location.replace('../vhod-proba/' + location.search);
    return;
  }
  if (await applyWaitingUpdate()) return; // страница сейчас перезагрузится
  // iOS на экране «Домой»: после клавиатуры страница остаётся ниже экрана — возвращаем полную высоту
  keepFullHeight(root);
  mountWinBack(); // «назад» телефона закрывает окно, а не лист

  await wholeApp(); // самое первое открытие: сначала всё приложение на телефон, потом показ

  if (/[#&]state=/.test(location.hash)) {
    const { cameBack } = await import('../ui/account.js');
    await cameBack(localStorage);
  }
  const route = readRoute(location);
  if (route.make || route.heroId || route.sample) {
    // вход обязателен, а здесь ещё не вошли: сначала вход, потом откроется то, куда шли
    const { mayPlay } = await import('../store/gate.js');
    if (!mayPlay(localStorage)) {
      const { mountHome } = await import('../ui/home.js');
      await mountHome(root, { version: VERSION, route, held: true });
      return started(false);
    }
  }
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
    const opened = await openSheet(root, route.heroId, route.party);
    if (opened !== true) {
      const { mountHome } = await import('../ui/home.js');
      await mountHome(root, {
        version: VERSION, route, code: route.heroId,
        note: opened === 'sign' ? 'Этот герой хранится в аккаунте. Войдите через Google, и он появится среди ваших.'
          : opened === 'other' ? 'Этот герой в другом аккаунте Google, открыть его может только хозяин.'
          : 'Этого героя нет на этом устройстве, и с сервера он не пришёл. Откройте его ещё раз, когда будет интернет.',
      });
    }
  } else {
    const { mountHome } = await import('../ui/home.js');
    await mountHome(root, { version: VERSION, route, ...(full ? { note: 'Этот герой не открылся: на устройстве кончилось место. Уберите ненужных героев и попробуйте ещё раз.' } : {}) });
  }

  started(!!route.make);
}

/** Экран стоит. @param {boolean} make идёт создание героя */
function started(make) {
  document.documentElement.dataset.ready = '1';
  registerWorker();
  // приложение снова на экране (айфон будит его из памяти): спросить сервер и подтянуть новую версию
  watchFresh({ make });
}

start().catch((err) => {
  document.documentElement.dataset.ready = 'error';
  console.error(err);
});
