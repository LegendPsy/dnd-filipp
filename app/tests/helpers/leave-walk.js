// Обход «сделал дело — где окно?» (Алексей 2026-12-25: нажимать крестик, чтобы увидеть сделанное, «ужасно неудобно»).
// Выполняется в странице стенда: открывает каждое окно экрана, нажимает в нём всё нажимаемое, отвечает на вопросы, а когда
// нажатие изменило героя, записывает, что решило правило (engine/ui/leave.js, событие app-played) и что стало с окном,
// и отменяет сделанное стрелкой «↶». Новые окна и новые кнопки попадают под обход сами.
/* eslint-disable */
// @ts-nocheck

/** До загрузки страницы: слушать, что сыграно и почему окно ушло или осталось. */
export function listenPlayed() {
  globalThis.APP_TRAY_OFF = true;
  globalThis.__played = [];
  addEventListener('app-played', (e) => { if (e.detail.cmd.t !== 'undo') globalThis.__played.push({ t: e.detail.cmd.t, id: e.detail.cmd.act || e.detail.cmd.spell || '', leave: e.detail.leave }); }, true);
}

/**
 * @param {{ screen: string, per: number, deep: number, ms: number, know: [string, number][] }} o экран: вкладка листа,
 *   'side' (левая шторка) или 'magic' (правая); per — сколько кнопок одного вида нажимать в одном окне; deep — сколько
 *   нажатий вглубь; ms — сколько времени есть; know — что уже нажато (продолжение на чистой странице)
 * @returns {Promise<{deeds: any[], windows: number, more: boolean, know: [string, number][]}>}
 */
export async function walkLeave({ screen, per, deep, ms, know: k0 }) {
  const sheet = globalThis.APP_SHEET, zero = JSON.stringify(sheet.journal.hero.state), t0 = performance.now();
  const frames = (n) => new Promise((ok) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : ok()); f(); });
  const wait = (n) => new Promise((ok) => setTimeout(ok, n));
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest('[hidden], [inert]') && getComputedStyle(e).visibility !== 'hidden'; };
  const TAP = 'button:not(:disabled), [role="button"]:not([data-desc]):not([data-tip])';
  const sig = (e) => [e.tagName, ...[...e.classList].filter((c) => !/^(is|has)-/.test(c)).slice(0, 2)].join('.');
  const words = (e) => (e.getAttribute('aria-label') || e.textContent || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const same = (s) => s.replace(/[\d+−-]+/g, '#');
  const card = () => { const l = document.querySelector('.drawer-layer'); return l && !l.hidden && l.classList.contains('is-open') ? l.querySelector('.drawer.is-in') : null; };
  const ask = () => document.querySelector('.app-notice:not(.is-off)');
  const title = () => card()?.querySelector('.drawer-title')?.textContent || '';
  const root = () => document.querySelector(screen === 'side' ? '.side-layer .side' : screen === 'magic' ? '.mg2-layer' : '.sheet');
  const outer = () => [...root().querySelectorAll(TAP)].filter((e) => seen(e) && !e.matches('.mg-coin') && !e.closest('.drawer-layer, .tabs, nav') && (screen === 'side' || screen === 'magic' || !e.closest('.side-layer, .mg2-layer')));
  const inner = () => { const n = ask(); return [...(n || card()).querySelectorAll(TAP)].filter((e) => seen(e) && !e.matches('.drawer-close, .drawer-up, .drawer-more, .go-fold, .card-mk, .mg-coin') && !/начальное меню|^Удержи/.test(e.textContent)); };
  const know = new Map(k0), deeds = [];
  let windows = 0;
  /** Закрыть всё и снова открыть шторку, если идём из неё. */
  const calm = async () => {
    ask()?.querySelector('.ask-no, .app-notice-x')?.click();
    sheet.ctx.drawer.hide();
    if (screen === 'side' || screen === 'magic') { if (!root() || !seen(root())) { sheet[screen].open(); await wait(root()?.childElementCount ? 60 : 0); for (let i = 0; i < 20 && outer().length < 4; i++) await wait(50); } }
    await frames(1);
  };
  /** Числа в полях: без них кнопка «Записать» молчит. */
  const fill = () => { for (const f of card()?.querySelectorAll('input[inputmode="numeric"], input[type="number"]') || []) if (!f.value || f.value === '0') { f.value = '1'; f.dispatchEvent(new Event('input', { bubbles: true })); } };
  const go = async (path) => {
    await calm();
    for (let d = 0; d < path.length; d++) {
      const list = d ? inner() : outer(), e = list[path[d].i];
      if (!e || words(e) !== path[d].t) return false;
      if (d === path.length - 1) globalThis.__played.length = 0;
      e.click();
      await frames(2);
      if (d < path.length - 1) fill();
      if (d < path.length - 1 && !card() && !ask()) return false;
    }
    return true;
  };
  const late = () => performance.now() - t0 > ms;
  const visit = async (path) => {
    const where = path.length ? same(title() + (ask() ? ' ?' : '')) : screen;
    const look = () => (path.length ? inner() : outer()).map((e, i) => ({ i, t: words(e), s: `${where} → ${sig(e)}` }));
    const past = new Set();
    let list = look();
    // на самом экране нажатие листает (другой лист шторки, раскрытый ряд): то, что нажимать дальше, смотрим заново
    for (let x = list[0]; x; x = list.find((y) => !past.has(y.s + y.t))) {
      past.add(x.s + x.t);
      if (late()) return false;
      // одинаковые кнопки одного окна: несколько штук, а с разными словами чуть больше
      const key = path.length ? `${x.s} ${same(x.t).slice(0, 18)}` : x.s, n = know.get(key) || 0, m = know.get(x.s) || 0;
      if (n >= (path.length ? 1 : per) || m >= per * 3) continue;
      know.set(key, n + 1);
      if (key !== x.s) know.set(x.s, m + 1);
      const p = [...path, x], log0 = sheet.journal.hero.log?.length || 0;
      const look0 = sheet.ctx.sheet.look?.key || '';
      const dice0 = sheet.journal.hero.log?.at(-1)?.id;
      if (!(await go(p))) { if (globalThis.__played.length) return false; if (!path.length) list = look(); continue; }
      if (globalThis.__played.length) {
        await frames(3);
        const did = globalThis.__played.slice(), dice = sheet.journal.hero.log?.at(-1)?.id !== dice0 || (sheet.journal.hero.log?.length || 0) !== log0, c = card();
        deeds.push({
          way: `${screen}: ${p.map((y) => `«${y.t}»`).join(' → ')}`, win: where, btn: x.t, cmds: did.map((y) => y.t + (y.id ? ':' + y.id : '')).join(' '), leave: did.at(-1).leave, dice,
          stays: !!c || !!ask(), title: c ? title() : '', more: [...(c?.querySelectorAll('[data-more], [data-pend]') || [])].map((e) => e.dataset.more || e.className).join('; '), ask: !!ask(),
          magic: !!document.querySelector('.mg2-layer.is-open'), look: (sheet.ctx.sheet.look?.key || '') !== look0,
        });
        await calm();
        for (let u = 0; u < did.length + 2 && JSON.stringify(sheet.journal.hero.state) !== zero && sheet.ctx.canUndo; u++) sheet.ctx.play({ t: 'undo' });
        sheet.ctx.redraw();
        await frames(2);
        if (JSON.stringify(sheet.journal.hero.state) !== zero || !outer()[p[0].i] || words(outer()[p[0].i]) !== p[0].t) return false;
      } else if ((card() || ask()) && p.length < deep) {
        windows += 1;
        fill();
        if (!(await visit(p))) return false;
      }
      if (!path.length) { await calm(); list = look(); }
    }
    return true;
  };
  await calm();
  const all = await visit([]);
  return { deeds, windows, more: !all, know: [...know] };
}
