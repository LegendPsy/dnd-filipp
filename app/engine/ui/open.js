// Создание и лист героя внутри приложения: правила 2014, сохранение на телефоне и копия на сервере (engine/store).
//   openMake(root)        — экраны создания; «Создать героя» сохраняет героя и открывает его лист (?h=<код>).
//                           Не записался (кончилось место) — говорим, черновик цел
//   openSheet(root, id)   — лист героя; если игрок ещё не выбрал «Играю / Смотрю», сначала этот вопрос

import { makeTables } from '../../rules/table.js';
import { quick } from '../../rules/2014/create/quick.js';
import { createHero, openHero, bindPage } from '../store/session.js';
import { putRoom, readLocal } from '../store/local.js';
import { me } from '../store/account.js';
import { dropHere, isGone, sendGone } from '../store/gone.js';
import { makeParty } from '../store/party.js';
import { makePost, joinMoves } from '../store/post.js';
import { makeLive } from '../store/live.js';
import { mountCreate } from './create/make.js';
import { desksOf } from './create/desks.js';
import { mountSheet } from './sheet.js';
import { savedLook, skinClass, wearLook } from './skin.js';
import { heartReady } from './live/born.js';
import { toBase } from './win-back.js';
import { makeLearn } from './learn/host.js';
import { DRAFT_KEY } from './home.js';
import { el, btn } from './tabs/parts.js';
import { goldBtn, softBtn } from './buttons.js';
import { heroCloud, isSample } from './samples.js';
import { heroLine, mainClass } from './hero-words.js';
import { sureAsk } from './ask-box.js';
import { askTwo } from './two-heroes.js';
import { saveWords } from './settings.js';
import { bare, same } from '../core/journal.js';
import { askFresh } from '../shell/fresh.js';
import { refit, PIC_HEAVY } from './portrait.js';

/** Где лежит герой: телефон и сервер. @param {import('../store/session.js').Env['onChange']} [onChange] */
const envOf = (onChange) => ({ kv: localStorage, tab: sessionStorage, cloud: heroCloud(localStorage), onChange });

/** Герой для «Настроек»: где сохранён. @param {import('../store/session.js').Session} s @param {() => void} play @returns {import('./settings.js').SaveInfo} */
const saveOf = (s, play) => ({
  id: s.id,
  account: () => !!me(localStorage),
  status: () => (s.mode === 'play' || s.readonly ? s.status() : { ...s.status(), server: 'view' }),
  flush: () => s.flush(),
  play,
});

/** Не вошёл, а герой только здесь. */
const ENTER_WORDS = 'Чтобы он не потерялся вместе с устройством и открывался на других, войдите через Google в главном меню.';

/** Карточка на весь экран: имя героя и слова под ним. @param {HTMLElement} root @param {import('../store/session.js').Session} s @param {string} words */
function askCard(root, s, words) {
  root.replaceChildren();
  root.classList.add('is-sheet');
  const box = el('div', 'sheet ask ' + skinClass()), card = el('div', 'ask-card');
  card.append(el('h1', 'ask-q', s.journal.hero.who?.name || 'Герой'), el('p', 'ask-s', words));
  box.append(card);
  root.append(box);
  return card;
}

/** Герой, чей лист ещё ни разу не открывали: на нём один раз сыграет «Герой готов». */
const BORN_KEY = 'app-hero-born';

/** @param {HTMLElement} root @param {string | null} [party] код партии, в которую зовут */
export function openMake(root, party) {
  /** @type {import('./create/make.js').Saved | null} */
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
  } catch {}
  /** Черновик на телефон; места мало — без портрета, его легко выбрать ещё раз. @param {import('./create/make.js').Saved} x @returns {'весь' | 'без портрета' | ''} */
  const keep = (x) => {
    if (putRoom(localStorage, DRAFT_KEY, JSON.stringify(x))) return 'весь';
    if (x.d?.portrait && putRoom(localStorage, DRAFT_KEY, JSON.stringify({ ...x, d: { ...x.d, portrait: null } }))) return 'без портрета';
    return ''; // черновик живёт, только пока открыта страница
  };
  /** @type {ReturnType<typeof keep>} */
  let kept = 'весь';
  const rules = makeTables().of({});
  mountCreate(root, {
    rules, desks: desksOf(localStorage, rules),
    quick,
    saved,
    onSave: (x) => { kept = keep(x); },
    onMenu: () => location.assign(location.pathname),
    onDone: (hero) => {
      const s = createHero(hero, envOf());
      if (!s) {
        return 'На этом устройстве кончилось место, герой не записан. ' + (kept
          ? `Ваши ответы целы${kept === 'весь' ? '' : ', только портрет придётся выбрать ещё раз'}: нажмите «В меню», уберите ненужных героев и вернитесь.`
          : 'Не закрывайте эту страницу: уберите ненужных героев на главной с другой вкладки и нажмите ещё раз.');
      }
      try {
        localStorage.removeItem(DRAFT_KEY);
        localStorage.setItem(BORN_KEY, s.id); // лист откроется впервые: «Герой готов» (live/born.js)
      } catch {}
      const to = '?h=' + s.id + (party ? '&party=' + party : '');
      history.replaceState(history.state, '', to); // страницу перезагрузят — откроется уже герой
      const what = hero.build.lv.length > 1 ? `Герой ${hero.build.lv.length} уровня готов и записан` : 'Герой записан';
      const card = askCard(root, s, what + (me(localStorage) ? ' в ваш аккаунт: он появится на всех ваших устройствах.' : ' на этом устройстве. ' + ENTER_WORDS));
      card.append(goldBtn('Открыть лист героя', () => {
        s.flush().catch(() => {});
        // записи окон создания остались бы под листом, и «назад» с него открывал бы пустое создание
        toBase().then(() => location.replace(to));
      }, 'ask-open'));
      return '';
    },
  });
}

/**
 * @param {HTMLElement} root @param {string} id @param {string | null} [party] код из ссылки-приглашения: лист спросит, войти ли в партию
 * @returns {Promise<boolean | import('../store/cloud.js').Own>} false — героя нет ни на телефоне, ни на сервере (или его здесь
 *   удалили и ещё не вернули); 'sign' — он в аккаунте, а здесь не вошли; 'other' — в чужом
 */
export async function openSheet(root, id, party) {
  if (isGone(localStorage, id)) return false;
  /** Справочник столов: набор правил собирается под стол этого героя, когда герой прочитан (rules/table.js). */
  const tables = makeTables();
  /** Сервер звонит «есть новое»: одна связь на открытого героя, в ней линии партии (ui/party.js) и героя (session.js). */
  const live = makeLive();
  /** Открытый лист; null — на экране вопрос «Играю или смотрю». @type {ReturnType<typeof mountSheet> | null} */
  let sheet = null;
  /** Уроки: собираются вместе с правилами героя, когда он прочитан. @type {ReturnType<typeof makeLearn> | null} */
  let learn = null;
  // героя сменило второе устройство. Пока идёт урок, лист игрока не показываем: он вернётся на место сам
  const env = Object.assign(envOf((_, beside) => {
    if (!s || !sheet || learn?.busy) return;
    if (s.readonly) askOld(root, s, show); // герой из более новой версии приложения: только смотреть
    else sheet.swap(s.journal, beside);
  }), { live, join: /** @type {NonNullable<import('../store/session.js').Env['join']>} */ ((j, box, other) => joinMoves(j, box, other, tables.of(j.hero))), calm: () => !!learn?.busy || !sheet || sheet.calm(), onFork: () => askWhich(), onGone: () => askBack(), onRefuse: (/** @type {import('../store/cloud.js').Own} */ own) => { refused = own; } });
  /** @type {import('../store/cloud.js').Own | false} */
  let refused = false;
  const s = await openHero(id, env);
  if (!s) return refused;
  const rules = tables.of(s.journal.hero);
  learn = makeLearn(root, { get rules() { return tables.of(s.journal.hero); }, show: (tab) => show(tab) }); // стол могли сменить, пока лист открыт: урок учит по нынешнему
  await lighten(s);
  // удалённые без связи: сервер узнаёт о них и отсюда, на главную заходят редко
  const tellGone = () => { void sendGone(env); };
  tellGone();
  window.addEventListener('online', tellGone);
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
      post = makePost({ api, hero: s.id, store: { journal: () => s.now(), box: () => s.box(), write: (j, box) => s.commit(j, box) } });
      bindPage(post, window);
    }
    return post || undefined;
  }

  /** Шаг не записывается: говорим один раз, той же запиской, что и любой отказ (refuse.js), когда на листе спокойно. */
  let told = false;
  function tellLost() {
    if (!s || told) return;
    const { phone, server, limit, own } = s.status();
    if (phone && server !== 'refused' && limit !== 'room') return; // «слишком часто» пройдёт само: об этом только «Настройки»
    if (!env.calm()) { setTimeout(tellLost, 400); return; }
    told = true;
    root.querySelector('.sheet')?.dispatchEvent(new CustomEvent('app-refused', { detail: { no: { code: 'unsaved', go: 'unsaved', n: saveWords(server, phone, limit, own) } } }));
  }

  /**
   * ПРОСМОТР НИЧЕГО НЕ ТЕРЯЕТ МОЛЧА. «Просто посмотреть» не сохраняет нажатия, а лист при этом даёт и уровень взять целиком: через
   * перезагрузку его нет, и герой снова прежний (2027-01-02). Поэтому первое же изменение спрашивает, сохранить ли его; ответили
   * «просто смотрю» — дальше спрашивает только то, что меняет самого героя (уровень, решение мастера). Броски не в счёт.
   */
  let seen = s.journal.hero, asked = false, asking = false;
  function tellView() {
    if (!s || s.mode === 'play' || !s.viewChanged || asking) return;
    const { hero } = s.journal, grew = hero.build !== seen.build && !same(hero.build, seen.build);
    if (!grew && (asked || same(bare(hero), bare(seen)))) return;
    if (same(bare(hero), bare(s.saved()))) return; // отменили своё же
    asking = true;
    const ask = () => {
      const at = root.querySelector('.hero-top');
      if (!at || !env.calm()) { setTimeout(ask, 400); return; }
      asking = false;
      if (s.mode === 'play') return;
      asked = true;
      seen = s.journal.hero;
      if (s.readonly) { // запись новее приложения: сохранить отсюда нельзя
        root.querySelector('.sheet')?.dispatchEvent(new CustomEvent('app-refused', { detail: { no: { code: 'unsaved', go: 'unsaved', n: saveWords('old') } } }));
        return;
      }
      sureAsk(/** @type {HTMLElement} */ (at), {
        title: 'Сохранить изменения?', ...(grew ? { sub: heroLine(s.journal.hero) } : {}), yes: 'Играю, сохранить', no: 'Просто смотрю',
        text: 'Вы открыли лист, чтобы посмотреть. Если не сохранить, изменения пропадут, когда лист закроется.',
        run: () => { s.choose('play', { keep: true }); show(sheet?.tab); tellLost(); },
      });
    };
    ask();
  }
  /** Из просмотра в игру: изменённое в просмотре не выбрасываем без спроса. @param {string} [tab] */
  function toPlay(tab = sheet?.tab) {
    if (!s) return;
    const go = (/** @type {boolean} */ keep) => { s.choose('play', { keep }); show(tab); tellLost(); };
    const at = root.querySelector('.hero-top'), from = s.saved();
    if (!at || !s.viewChanged || same(bare(s.journal.hero), bare(from))) { go(false); return; }
    sureAsk(/** @type {HTMLElement} */ (at), {
      title: 'Оставить изменения?', ...(same(s.journal.hero.build, from.build) ? {} : { sub: heroLine(s.journal.hero) }), yes: 'Оставить', no: 'Вернуть как было',
      text: 'Вы меняли лист, пока просто смотрели его.',
      run: () => go(true), stop: () => go(false),
    });
  }

  /** Героем играли в двух местах сразу, и листы разошлись: спросить, какой оставить, когда на листе спокойно (СД-6). */
  function askWhich() {
    const two = s && sheet && s.mode === 'play' && !learn?.busy ? s.other() : null;
    const at = root.querySelector('.hero-top');
    if (!s || !two || !at) return; // выберут «Играю» или закончат урок — спросит show
    if (!env.calm()) { setTimeout(askWhich, 400); return; }
    askTwo(/** @type {HTMLElement} */ (at), { here: s.journal.hero, two, rules, pick: (take) => s.pick(take) });
  }

  /** Героя удалили на другом устройстве: спросить, когда на листе спокойно. Уйти в меню можно и так, шаги отсюда не теряются. */
  function askBack() {
    if (!s) return;
    const at = root.querySelector('.hero-top, .ask-card');
    if (!at || !env.calm()) { setTimeout(askBack, 400); return; }
    sureAsk(/** @type {HTMLElement} */ (at), {
      title: 'Вернуть героя?', sub: s.journal.hero.who?.name, yes: 'Вернуть', no: 'В меню',
      text: 'Его удалили на другом вашем устройстве. Вернуть можно и потом: 30 дней он лежит в меню, в «Удалённых».',
      run: async () => { if (!(await s.back())) setTimeout(askBack, 3000); },
      stop: () => {
        const hero = readLocal(localStorage, id)?.hero;
        s.close();
        dropHere(id, { kv: localStorage, tab: sessionStorage }, { line: heroLine(hero), cls: mainClass(hero) });
        location.assign(location.pathname);
      },
    });
  }

  /** @param {string} [tab] после урока: та же вкладка */
  function show(tab) {
    if (!s) return null;
    const { hero } = s.journal;
    // приглашение спрашивает один раз: перезагрузка страницы его не повторит
    const invite = party || undefined;
    if (party) history.replaceState(history.state, '', '?h=' + s.id);
    let born = false;
    try { born = localStorage.getItem(BORN_KEY) === s.id; if (born) localStorage.removeItem(BORN_KEY); } catch {}
    // в просмотре войти нельзя: приглашение ждёт, пока выберут «Играю на сессии»
    if (s.mode === 'play' || s.readonly) party = null;
    if (born) {
      // экран загрузки держится, пока не приехал рисунок сердца: лист не стоит пустым, и «Герой готов» видно с начала
      const wait = /** @type {any} */ (window).appLoading?.step('Готовлю лист героя');
      if (wait) heartReady().finally(() => wait.done());
    }
    sheet = mountSheet(root, {
      ...(born ? { born } : {}),
      // прошлые шаги лежат вместе с героем: «↶» возвращает и то, что сделали до перезапуска (СД-7), айфон выгружает приложение сам
      hero, rules, ...(learn ? { learn } : {}), journal: s.journal, ...(tab || invite ? { tab: invite ? 'party' : tab } : {}), onStep: (j) => { s.commit(j); tellLost(); tellView(); },
      // правая шторка «Партия»: в режиме «Просто посмотреть» партию видно, но не меняем
      party: { api, post: postNow(), hero: s.id, readonly: s.readonly || s.mode !== 'play', kv: localStorage, live, ver: s.ver, ready: s.ready, invite, flush: () => s.flush(),
        ...(s.readonly || s.mode === 'play' ? {} : { play: () => toPlay('party') }) },
      // «Настройки» → дверь героя: сохранён ли он на сервере
      save: saveOf(s, () => toPlay()),
      onHome: () => {
        // копия на сервер уходит сейчас, потом главная
        s.flush().catch(() => {}).finally(() => location.assign(location.pathname));
      },
      // открыли заново: в прошлых шагах лежит герой до применения, которое не закончили (store/unfinished.js)
      ...(tab ? {} : { was: s.journal }),
    });
    setTimeout(askWhich, 600); // не ответили в прошлый раз
    return sheet;
  }

  // вид, который игрок выбрал этому герою («Оформление»): лист открывается уже в нём
  await wearLook(savedLook(s.id));
  if (s.readonly) askOld(root, s, show);
  else if (s.mode === null) {
    const card = askCard(root, s, 'Вы сейчас играете на сессии или просто смотрите лист? Когда смотрите, нажатия не сохраняются.');
    const play = goldBtn('Играю на сессии', () => { s.choose('play'); show(); }, 'ask-go');
    const look = softBtn('Просто посмотреть', () => { s.choose('view'); show(); }, 'ask-look');
    card.append(play, look);
    if (!me(localStorage) && s.from !== 'server' && !isSample(id, localStorage)) card.append(el('p', 'ask-s', 'Герой пока только на этом устройстве. ' + ENTER_WORDS));
  } else show();
  return true;
}

/** Героя сохранила версия приложения новее этой: сказать сразу, до первого нажатия, что здесь он только для просмотра (СД-8).
 * @param {HTMLElement} root @param {import('../store/session.js').Session} s @param {() => void} show */
function askOld(root, s, show) {
  const card = askCard(root, s, saveWords('old'));
  const line = card.querySelector('.ask-s');
  const go = goldBtn('Обновить приложение', () => {
    go.disabled = true;
    askFresh((x) => {
      if (line) line.textContent = x.state === 'fresh' ? 'Новая версия ещё не вышла для этого устройства. Попробуйте чуть позже, герой цел.' : x.text;
      if (x.state !== 'checking' && x.state !== 'old') go.disabled = false;
    }).catch(() => { go.disabled = false; });
  }, 'ask-go');
  card.append(go, softBtn('Просто посмотреть', () => show(), 'ask-look'));
}

/** Портрет, который сервер не берёт (сделан прежней версией на айфоне), становится легче, и герой наконец уходит на сервер. @param {import('../store/session.js').Session} s */
async function lighten(s) {
  const pic = s.journal.hero.who?.portrait;
  if (typeof pic !== 'string' || pic.length <= PIC_HEAVY) return;
  const less = await refit(pic, 384);
  if (less && less.length < pic.length) s.face(less);
}
