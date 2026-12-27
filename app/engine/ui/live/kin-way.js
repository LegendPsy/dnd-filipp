// КАКОЙ ПРЕДОК У ДРАКОНОРОЖДЁННОГО. Дело он выбирает один раз, при создании героя, а видно это в каждом его эффекте: чешуя красного дракона
// и чешуя синего разные. Выбор лежит у самого героя, а не в деле, поэтому и сцена, и живое стекло спрашивают его здесь.

/** Дело → какой выбор расы его красит. @type {Record<string, string>} */
const FROM = { 'chromatic-warding': 'chromatic-ancestry', 'gem-flight': 'gem-ancestry', 'metallic-breath-weapon': 'metallic-ancestry', 'repulsion-breath': 'metallic-ancestry' };

/** Предок героя, если дело от него зависит. @param {any} hero @param {string} id дело @returns {string | undefined} */
export const kinOf = (hero, id) => (FROM[id] ? [hero?.build?.picks?.[FROM[id]]].flat()[0] : undefined);
