// Обход переходов «окно из окна» (Алексей 2026-12-23: «и так на каждом окошке, на каждой вкладочке, чтобы везде»).
// crawlWindows выполняется в странице стенда: открывает каждое окно экрана, нажимает в нём всё нажимаемое и смотрит,
// ведёт ли строка «‹ откуда пришли» ровно туда, где нажали. Новые окна попадают под обход сами.
/* eslint-disable */
// @ts-nocheck

/**
 * @param {{ screen: string, per: number, at: any }} o экран: вкладка листа, 'side' (левая шторка) или 'magic' (правая);
 *   per — сколько деталей одного вида нажимать;
 *   at — с какого места продолжить: нажатие, изменившее героя, требует чистой страницы (more: true, at)
 */
export async function crawlWindows({ screen, per, at }) {
  const sheet = globalThis.APP_SHEET;
  const zero = sheet.journal.hero;
  const ms = (n) => new Promise((ok) => setTimeout(ok, n));
  const frames = (n) => new Promise((ok) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : ok()); f(); });
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest('[hidden], [inert]') && getComputedStyle(e).visibility !== 'hidden'; };
  const TAP = 'button, [role="button"], [data-desc], [data-tip]';
  const sig = (e) => [e.tagName, ...[...e.classList].filter((c) => !/^(is|has)-/.test(c)).slice(0, 3)].join('.') + (e.dataset.desc ? ' desc' : '') + (e.dataset.tip ? ' tip' : '');
  const words = (e) => (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const card = () => { const l = document.querySelector('.drawer-layer'); return l && !l.hidden ? l.querySelector('.drawer:not(.is-out)') : null; };
  const title = (c = card()) => c?.querySelector('.drawer-title')?.textContent || '';
  const root = () => (screen === 'side' ? document.querySelector('.side-layer .side') : screen === 'magic' ? document.querySelector('.mg2-layer') : document.querySelector('.sheet'));
  const outer = () => [...root().querySelectorAll(TAP)].filter((e) => seen(e) && !e.closest('.drawer-layer, .tabs, nav') && (screen === 'side' || screen === 'magic' || !e.closest('.side-layer, .mg2-layer')));
  const inner = (c) => [...c.querySelectorAll(TAP)].filter((e) => seen(e) && !e.matches('.drawer-close, .drawer-up, .drawer-more') && !/начальное меню/.test(e.textContent));
  const pick = (list, know, key = '') => list.map((e, i) => ({ i, s: key + sig(e), t: words(e) })).filter((x) => { const n = know.get(x.s) || 0; return n < per; }).filter((x, i, all) => all.slice(0, i).filter((y) => y.s === x.s).length < per - (know.get(x.s) || 0));
  const shut = async () => { document.querySelector('.drawer-layer:not([hidden]) .drawer:not(.is-out) .drawer-close')?.click(); await ms(0); };
  const out = { opened: 0, steps: 0, bad: [], closed: [], replaced: [], more: false };
  const know = new Map(at.know), deep = new Map(at.deep);
  /** Нажатие изменило героя: дальше с чистой страницы, с этого же места. */
  const again = () => { out.more = true; out.at = { know: [...know], deep: [...deep], a: cur }; return out; };
  let cur = at.a;
  if (screen === 'side' || screen === 'magic') { sheet[screen].open(); await ms(400); }
  const nextA = () => { const e = outer().map((x, i) => ({ i, s: sig(x), t: words(x) })).find((x) => (know.get(x.s) || 0) < per && !done.has(x.i)); if (e) { know.set(e.s, (know.get(e.s) || 0) + 1); done.add(e.i); } return e; };
  const done = new Set(at.done);
  const again2 = () => { const r = again(); r.at.done = [...done]; return r; };

  for (cur = cur || nextA(); cur; cur = nextA()) {
    const a = cur;
    const press = async () => { await shut(); const e = outer()[a.i]; if (!e) return null; e.click(); await frames(3); return card(); };
    let c = await press();
    if (sheet.journal.hero !== zero) { cur = undefined; return again2(); }
    if (!c) { if (screen === 'tab' || !root() || root().closest('[hidden]')) { cur = undefined; return again2(); } continue; }
    const A = title(c);
    if (!at.a || at.a.i !== a.i) out.opened += 1;
    for (const b of pick(inner(c), deep, `${A.replace(/[\d+−-]+/g, '#')} → `)) {
      deep.set(b.s, (deep.get(b.s) || 0) + 1);
      c = await press();
      if (!c || title(c) !== A) break;
      const e = inner(c)[b.i];
      if (!e) continue;
      const body = c.querySelector('.drawer-body');
      body.scrollTop = 40;
      const y0 = body.scrollTop, text = body.textContent;
      e.click();
      await frames(2);
      // слово отвечает подсказкой: «Подробнее» — следующая страница
      const more = document.querySelector('.card-hint .card-hint-more');
      if (more && title() === A) { more.click(); await frames(2); }
      const where = `${screen}: «${a.t}» [${A}] → «${b.t}»`;
      const did = sheet.journal.hero !== zero;
      const c2 = card();
      if (!c2) { if (!did) out.closed.push(where); }
      else if (title(c2) !== A) {
        const B = title(c2), up = c2.querySelector('.drawer-up');
        if (did) out.replaced.push(`${where} [${B}]`);
        else if (!up || up.hidden) out.bad.push(`${where} [${B}]: назад не вернуться`);
        else if (up.textContent !== A) out.bad.push(`${where} [${B}]: назад ведёт в «${up.textContent}»`);
        else {
          up.click();
          await frames(2);
          const c3 = card(), b3 = c3?.querySelector('.drawer-body');
          if (title(c3) !== A) out.bad.push(`${where} [${B}] → назад: «${title(c3)}»`);
          else if (b3.textContent !== text) out.bad.push(`${where} [${B}] → назад: страница не та, что была`);
          else if (Math.abs(b3.scrollTop - y0) > 1) out.bad.push(`${where} [${B}] → назад: прокрутка ${y0} → ${b3.scrollTop}`);
          out.steps += 1;
        }
      }
      // герой изменился или ушли на другой экран: дальше с чистой страницы, это же окно
      if (did || !root() || !outer()[a.i] || words(outer()[a.i]) !== a.t) return again2();
    }
  }
  await shut();
  return out;
}
