// Рисунки сосуда гения (одобрены Алексеем 2026-12-24): силуэт, грани и огонёк, который горит, когда внутри кто-то есть.
import { artAttr } from './sign-art.js';
/** @type {Record<string, string>} */
const P = {
  lamp: '<path class="b" d="M20 58c2 13 13 20 29 20 17 0 27-9 30-22 4 0 11-3 14-12-7 3-13 2-17 0-8-5-17-7-27-7s-22 4-27 12c-6-1-13-8-15-15-4 11 3 22 13 24z"/><path class="l" d="M22 49c-9-5-15 0-14 6 1 5 7 8 13 6M41 37c1-6 15-6 16 0M49 32v-4M36 78l-5 8h36l-5-8M33 57c10 4 24 4 33 0"/><circle class="g" cx="49" cy="25" r="3"/><path class="f" d="M93 40c-4-6 2-9 0-16 6 5 7 12 0 16z"/>',
  bottle: '<path class="b" d="M42 22h16v16c0 5 18 12 18 28 0 15-10 22-26 22S24 81 24 66c0-16 18-23 18-28z"/><path class="l" d="M39 28h22M27 62c12 5 34 5 46 0M34 80c-4-4-5-9-5-14"/><path class="g" d="M43 10h14l-2 12H45z"/><path class="f" d="M50 78c-8-4-6-11 0-17 6 6 8 13 0 17z"/>',
  urn: '<path class="b" d="M36 30h28c0 6 14 10 14 24 0 13-12 18-16 28H38c-4-10-16-15-16-28 0-14 14-18 14-24z"/><path class="l" d="M32 30h36M27 46c14 5 32 5 46 0M26 60c14 5 34 5 48 0M34 88h32M24 46c-9-2-9-14 5-13M76 46c9-2 9-14-5-13"/><path class="g" d="M38 24h24l-6-8H44z"/><path class="f" d="M50 74c-6-3-5-9 0-13 5 4 6 10 0 13z"/>',
  ring: '<path class="b" fill-rule="evenodd" d="M50 36a26 26 0 1 1 0 52 26 26 0 0 1 0-52zm0 9a17 17 0 1 0 0 34 17 17 0 0 0 0-34z"/><path class="l" d="M36 40l-4-8M64 40l4-8M30 62c0-6 3-11 7-14"/><path class="g" d="M36 14h28l8 11-22 17-22-17z"/><path class="l" d="M28 25h44M43 25l7 16 7-16-7-11z"/><path class="f" d="M50 32c-4-2-3-6 0-9 3 3 4 7 0 9z"/>',
  idol: '<path class="b" d="M50 10c8 0 12 6 12 13 0 5-2 9-5 11 11 2 16 10 16 20 0 7-4 9-9 9l3 17H33l3-17c-5 0-9-2-9-9 0-10 5-18 16-20-3-2-5-6-5-11 0-7 4-13 12-13z"/><path class="l" d="M36 54c6 8 22 8 28 0M45 22h1M54 22h1M46 28c3 2 5 2 8 0M28 88h44M33 80h34"/><path class="g" d="M42 11l8-8 8 8-8 4z"/><path class="f" d="M50 76c-5-3-4-8 0-11 4 3 5 8 0 11z"/>',
  lantern: '<path class="b" d="M32 36h36l5 44H27z"/><path class="l" d="M42 36l-3 44M58 36l3 44M30 58h40M24 86h52M38 18c0-14 24-14 24 0"/><path class="g" d="M28 36l12-16h20l12 16zM25 80h50v6H25z"/><path class="f" d="M50 74c-8-4-6-12 0-19 6 7 8 15 0 19z"/>',
};
/** Рисунок сосуда. @param {string} k lamp, bottle, urn, ring, idol, lantern @param {boolean} lit внутри кто-то есть */
export const vesselPic = (k, lit) => `<svg${artAttr(`ves-${k}`)} class="vessel-pic${lit ? ' is-lit' : ''}" viewBox="0 0 100 94" aria-hidden="true">${P[k]}</svg>`;
