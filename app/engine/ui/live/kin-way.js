// КАКОЙ ПРЕДОК У ДРАКОНОРОЖДЁННОГО И КАКОЕ ВРЕМЯ ГОДА У ЭЛАДРИНА. Предка выбирают один раз, при создании героя, время года раз в день, а видно
// это в самом эффекте: чешуя красного дракона и чешуя синего разные. Выбор лежит у героя, а не в деле, поэтому и сцена, и живое стекло спрашивают его здесь.

/** Дело → какой выбор расы его красит. @type {Record<string, string>} */
const FROM = { 'chromatic-warding': 'chromatic-ancestry', 'gem-flight': 'gem-ancestry', 'metallic-breath-weapon': 'metallic-ancestry', 'repulsion-breath': 'metallic-ancestry' };

/** Дело → действующее умение, чей выбор его красит: фейский шаг идёт тем временем года, которое сейчас выбрано. @type {Record<string, string>} */
const NOW = { 'fey-step-2022': 'eladrin-season-2022' };

/** Предок или время года героя, если дело от них зависит. @param {any} hero @param {string} id дело @returns {string | undefined} */
export const kinOf = (hero, id) => (FROM[id] ? [hero?.build?.picks?.[FROM[id]]].flat()[0] : NOW[id] ? hero?.state?.act?.find((/** @type {any} */ x) => x.id === NOW[id])?.opts?.way : undefined);
