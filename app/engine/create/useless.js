// Что герою уже не нужно: одно правило для создания героя и для нового уровня.

/**
 * Владение, язык или сопротивление, которое у героя есть; боевой стиль, приём, воззвание или метамагия, взятые другим
 * классом или чертой («You can't take a Fighting Style option more than once», PHB, гл. 3); компетентность во владении,
 * которого у него нет (ядро её не посчитает). Лист — без ответа на сам этот выбор.
 * @param {any} f откуда выбор (Choice.from) @param {Array<{id: string}>} cands @param {any} sh лист
 * @returns {Map<string, string>} id варианта → почему
 */
export function uselessOf(f, cands, sh) {
  /** @type {Map<string, string>} */
  const no = new Map();
  for (const c of cands) {
    if (f.skills && (sh.skills?.[c.id]?.prof ?? 0) >= 1) no.set(c.id, 'уже владеете');
    else if (f.langs && sh.langs?.includes(c.id)) no.set(c.id, 'уже знаете');
    else if (f.tools && sh.prof?.tools?.includes(c.id)) no.set(c.id, 'уже владеете');
    else if (f.dmg && sh.defense?.res?.includes(c.id)) no.set(c.id, 'уже есть');
    else if (f.grp && sh.feats?.some((/** @type {any} */ x) => x.kind === 'option' && x.id === c.id)) no.set(c.id, 'уже есть');
    else if (f.opts) {
      const mods = f.opts.find((/** @type {any} */ o) => o.id === c.id)?.mods || [];
      for (const m of mods) {
        // вариант сам даёт и владение, и компетентность (Домен знаний): владение раньше не нужно
        const own = (/** @type {string} */ k) => mods.some((/** @type {any} */ x) => x.k === k);
        const sk = /^skill\.exp\.([a-z]+)$/.exec(m.k)?.[1];
        if (sk && (sh.skills?.[sk]?.prof ?? 0) < 1) { if (!own(`skill.prof.${sk}`)) no.set(c.id, NEED_PROF); }
        else if (sk && sh.skills[sk].prof >= 2) no.set(c.id, 'уже удвоен');
        const up = /^skill\.up\.([a-z]+)$/.exec(m.k)?.[1];
        if (up && (sh.skills?.[up]?.prof ?? 0) >= 2) no.set(c.id, 'уже удвоен');
        const tl = /^tool\.exp\.([a-z-]+)$/.exec(m.k)?.[1];
        if (tl && !sh.prof?.tools?.includes(tl)) { if (!own(`prof.tool.${tl}`)) no.set(c.id, NEED_PROF); }
        else if (tl && sh.prof?.toolsExp?.includes(tl)) no.set(c.id, 'уже удвоен');
        const pr = /^skill\.prof\.([a-z]+)$/.exec(m.k)?.[1];
        if (pr && mods.length === 1 && (sh.skills?.[pr]?.prof ?? 0) >= 1) no.set(c.id, 'уже владеете');
      }
    }
  }
  return no;
}

/** Компетентность выбирают из того, чем уже владеют. */
export const NEED_PROF = 'сначала нужно владение';

/** Выбор компетентности (удвоить владение, которое уже есть): его спрашивают после всех навыков и инструментов. @param {any} f */
export const wantsProf = (f) => !!f?.opts?.some((/** @type {any} */ o) => (o.mods || []).some((/** @type {any} */ m) => {
  const x = /^(skill|tool)\.exp\.(.+)$/.exec(m.k);
  return !!x && !o.mods.some((/** @type {any} */ y) => y.k === (x[1] === 'skill' ? `skill.prof.${x[2]}` : `prof.tool.${x[2]}`));
}));
