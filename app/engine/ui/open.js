// Создание и лист героя внутри приложения: правила 2014, сохранение на телефоне и копия на сервере (engine/store).
//   openMake(root)        — экраны создания; «Создать героя» сохраняет героя и открывает его лист (?h=<код>)
//   openSheet(root, id)   — лист героя; если игрок ещё не выбрал «Играю / Смотрю», сначала этот вопрос

import { rules2014 } from '../../rules/2014/index.js';
import { quick } from '../../rules/2014/create/quick.js';
import { makeRules } from '../format/check.js';
import { createHero, openHero, bindPage } from '../store/session.js';
import { makeCloud } from '../store/cloud.js';
import { makeParty } from '../store/party.js';
import { makePost } from '../store/post.js';
import { makeLive } from '../store/live.js';
import { mountCreate } from './create/make.js';
import { mountSheet } from './sheet.js';
import { makeLearn } from './learn/host.js';
import { DRAFT_KEY } from './home.js';
import { el, btn } from './tabs/parts.js';
import { goldBtn, softBtn } from './buttons.js';

/** Где лежит герой: телефон и сервер. @param {() => void} [onChange] */
const envOf = (onChange) => ({ kv: localStorage, tab: sessionStorage, cloud: makeCloud(), onChange });

/** Герой, чей лист ещё ни разу не открывали: на нём один раз сыграет «Герой готов». */
const BORN_KEY = 'app-hero-born';

/** @param {HTMLElement} root @param {string | null} [party] код партии, в которую зовут */
export function openMake(root, party) {
  /** @type {{d: any, cur: string} | null} */
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
  } catch {}
  mountCreate(root, {
    rules: rules2014(),
    quick,
    saved,
    onSave: (s) => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(s));
      } catch { /* место кончилось: черновик живёт в памяти */ }
    },
    onMenu: () => location.assign(location.pathname),
    onDone: (hero) => {
      const s = createHero(hero, envOf());
      s.flush().catch(() => {});
      try {
        localStorage.removeItem(DRAFT_KEY);
        localStorage.setItem(BORN_KEY, s.id); // лист откроется впервые: «Герой готов» (live/born.js)
      } catch {}
      location.replace('?h=' + s.id + (party ? '&party=' + party : ''));
    },
  });
}

/**
 * @param {HTMLElement} root @param {string} id @param {string | null} [party] код из ссылки-приглашения: лист спросит, войти ли в партию
 * @returns {Promise<boolean>} false — героя нет ни на телефоне, ни на сервере
 */
export async function openSheet(root, id, party) {
  const rules = makeRules(rules2014());
  /** Сервер звонит «есть новое»: одна связь на открытого героя, в ней линии партии (ui/party.js) и героя (session.js). */
  const live = makeLive();
  /** Открытый лист; null — на экране вопрос «Играю или смотрю». @type {ReturnType<typeof mountSheet> | null} */
  let sheet = null;
  // героя сменило второе устройство. Пока идёт урок, лист игрока не показываем: он вернётся на место сам
  const env = Object.assign(envOf(() => {
    if (!s || !sheet || learn.busy) return;
    if (s.readonly) show(); // герой из более новой версии приложения: лист открывается заново, только смотреть
    else sheet.swap(s.journal);
  }), { live, calm: () => learn.busy || !sheet || sheet.calm() });
  const learn = makeLearn(root, { rules, show: (tab) => show(tab) });
  const s = await openHero(id, env);
  if (!s) return false;
  bindPage(s, window);
  bindPage(live, window);
  if (document.visibilityState === 'hidden') live.rest();
  const api = makeParty();
  /** Очередь действий с общим партии: одна на героя, лист может открываться заново (урок, новее с сервера). @type {ReturnType<typeof makePost> | null} */
  let post = null;
  /** В просмотре герой не меняется, и очередь стоит. */
  function postNow() {
    if (!s || s.readonly || s.mode !== 'play') {
      post?.stop();
      post = null;
    } else if (!post) {
      post = makePost({ api, hero: s.id, store: { journal: () => s.journal, box: () => s.box(), write: (j, box) => s.commit(j, box) } });
      bindPage(post, window);
    }
    return post || undefined;
  }

  /** @param {string} [tab] после урока: та же вкладка и те же прошлые шаги, чтобы «↶» помнил всё */
  function show(tab) {
    if (!s) return null;
    const { hero, num } = s.journal;
    // приглашение спрашивает один раз: перезагрузка страницы его не повторит
    const invite = party || undefined;
    if (party) history.replaceState(null, '', '?h=' + s.id);
    let born = false;
    try { born = localStorage.getItem(BORN_KEY) === s.id; if (born) localStorage.removeItem(BORN_KEY); } catch {}
    // в просмотре войти нельзя: приглашение ждёт, пока выберут «Играю на сессии»
    if (s.mode === 'play' || s.readonly) party = null;
    sheet = mountSheet(root, {
      ...(born ? { born } : {}),
      // прошлые шаги прежнего открытия лист не показывает, но сколько перешло в партию, герой помнит (store/post.js)
      hero, rules, learn, journal: tab ? s.journal : { hero, past: [], ...(num ? { num, nums: [] } : {}) }, ...(tab || invite ? { tab: invite ? 'party' : tab } : {}), onStep: (j) => { s.commit(j); },
      // правая шторка «Партия»: в режиме «Просто посмотреть» партию видно, но не меняем
      party: { api, post: postNow(), hero: s.id, readonly: s.readonly || s.mode !== 'play', kv: localStorage, live, ver: s.ver, ready: s.ready, invite, flush: () => s.flush(),
        ...(s.readonly || s.mode === 'play' ? {} : { play: () => { s.choose('play'); show('party'); } }) },
      // «Настройки» → «Перенос на другой телефон»: ссылка и код героя, сохранён ли он на сервере
      save: {
        id: s.id,
        link: () => s.link(location.origin + location.pathname),
        status: () => s.status(),
        flush: () => s.flush(),
      },
      onHome: () => {
        // копия на сервер уходит сейчас, потом главная
        s.flush().catch(() => {}).finally(() => location.assign(location.pathname));
      },
    });
    return sheet;
  }

  if (s.mode === null && !s.readonly) {
    root.replaceChildren();
    root.classList.add('is-sheet');
    const box = el('div', 'sheet ask');
    const card = el('div', 'ask-card');
    card.append(el('h1', 'ask-q', s.journal.hero.who?.name || 'Герой'), el('p', 'ask-s', 'Вы сейчас играете на сессии или просто смотрите лист? Когда смотрите, нажатия не сохраняются.'));
    const play = goldBtn('Играю на сессии', () => { s.choose('play'); show(); }, 'ask-go');
    const look = softBtn('Просто посмотреть', () => { s.choose('view'); show(); }, 'ask-look');
    card.append(play, look);
    box.append(card);
    root.append(box);
  } else show();
  return true;
}
