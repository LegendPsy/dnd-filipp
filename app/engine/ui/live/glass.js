// ВКЛЮЧЕНО И ДЕЙСТВУЕТ: внутри плитки под сплошным матовым стеклом живёт материал её умения (Алексей 2026-12-26: «живой
// материал… очень мне нравится», «первое стекло. Отлично. Потрясающе»). Состояния так не показываем: только плитки.
//
// СЦЕНАРИЙ (причина, носитель, контакт, материал, последствие, возврат)
//  Включил: вещество наливается под стекло из середины плитки неровным краем и живёт, пока действие держится.
//  Кончилось: держать его больше нечему. Ветер входит под стекло с края, снимает вещество по крупинке, крупинки бегут под
//  стеклом за текстом, вылетают наружу у дальнего края и тают на лету. Плитку ветром чуть относит, и она встаёт на место.
//  Ветер дует к середине листа, где есть место. Крупинки у каждого вещества свои: соты, осколки, штрихи, угли, хлопья.
//  Сдувает с той плитки, на которой действие и жило. Плитку закрыло окно: вещество ждёт, пока её снова видно.
//
// КАК УСТРОЕНО. Плитку собирает tile.js и сразу кладёт в неё холст (pane). Рисует один общий WebGL-холст на всё приложение,
// по материалу на программу (glass-mats.js): стекло матовое, поэтому материал считается вдвое мельче
// точки листа, а растягивает его уже браузер. Вуаль стекла считает тот же рисунок, зерно и толщина стекла лежат неподвижно (glass.css).
// Невидимые плитки не рисуются, под окном и дальше шестой вещество стоит. Лист раскладывают заново, и узел плитки меняется,
// поэтому вещество помнит имя умения, а не узел.
// Телефон не дал WebGL: неподвижный цвет (glass.css). «Меньше движения» в телефоне: вещество стоит, сдувания нет.

import { can, clamp, part } from './kit.js';
import { matOf, pickMat } from './glass-mats.js';

/** @typedef {import('./glass-mats.js').Mat} Mat */
/** @typedef {HTMLCanvasElement & {mat?: string, gone?: boolean, done?: boolean, shut?: boolean, lift?: number}} Pane */

const HEAD = `precision highp float; uniform vec2 r; uniform float t; uniform float soft; uniform float grow; uniform float veil; uniform float lift;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.866)),p.x);}
`;
/** Ярче, чем позволяют белые слова, вещество не светит: верх яркости плавно сжат, остальное не тронуто (Mat.calm). */
const CALM = `
vec3 mat(vec2 u){vec3 c=raw(u);float k=(.43-.06*veil)/(1.-veil),q=.7*k,y=sqrt(dot(c*c,vec3(.21,.72,.07)));return y>q?c*(q+(k-q)*(1.-exp((q-y)/(k-q))))/y:c;}`;
const TAIL = `
void main(){vec2 u=gl_FragCoord.xy/r.y;vec3 c=vec3(0.);
 if(soft>0.){for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=mat(u+vec2(float(i),float(j))*soft);c/=9.;}else c=mat(u);
 float a=1.;
 if(grow<1.){float w=r.x/r.y,d=distance(u,vec2(w*.5,.5))/w;a=smoothstep(0.,.18,grow*1.75-d*1.05-fb(u*3.)*.55);c+=(1.-a)*a*1.6*c;}
 float v=veil*grow;
 c=c*a*(1.-v)+vec3(.0667,.0549,.0863)*v;
 if(lift>1.){c*=lift;float y=dot(c,vec3(.21,.72,.07));c=max(mix(vec3(y),c,.75+.25*lift),0.);y=sqrt(dot(c*c,vec3(.21,.72,.07)));if(y>.3)c*=(.3+.14*(1.-exp((.3-y)/.14)))/y;}
 gl_FragColor=vec4(c,a*(1.-v)+v);}`;
// lift (--live-lift скина): стекла нет, вещество светит сквозь материал плитки, поэтому тёмное поднято, а яркое упирается в тот же
// предел, за которым белые слова перестают читаться
/** Общий холст: сторона с запасом на самую широкую плитку. Окно вещества за одну покраску не больше него. */
const W0 = 1024, H0 = 128, GROW = 900;
/** Как часто менять вещество: быстрое (Mat.fast) 30 раз в секунду, спокойное 15: за такой шаг оно меняется на глаз незаметно. */
const QUICK = 32, SLOW = 65;

/** @type {WebGLRenderingContext | null} */
let gl = null;
const pic = typeof document === 'undefined' ? null : document.createElement('canvas');
let dead = false;
/** @typedef {{p: WebGLProgram, u: Record<string, WebGLUniformLocation | null>}} Prog */
/** @type {Map<Mat, Prog | null>} */
const progs = new Map();
/** Стекло без рисования: дальше неподвижный цвет из glass.css. */
const off = () => { dead = true; gl = null; document.documentElement.dataset.nogl = '1'; };

function wake() {
  if (gl || dead || !pic) return !!gl;
  if (!pic.width || pic.width !== W0) {
    pic.width = W0; pic.height = H0;
    // телефон забрал видеопамять (свернули приложение): начать заново, когда вернёт
    pic.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; progs.clear(); begun.clear(); lost = true; });
    pic.addEventListener('webglcontextrestored', () => { lost = false; kick(); });
  }
  if (lost) return false;
  gl = /** @type {WebGLRenderingContext | null} */ (pic.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }));
  if (!gl) { off(); return false; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return true;
}
let lost = false;

/** Отданы телефону на сборку, ответа ещё не спрашивали. @type {Map<Mat, {p: WebGLProgram, f: WebGLShader, at: number}>} */
const begun = new Map();
/** Отдать рисунок материала на сборку и не ждать: телефон собирает её сам, в стороне, а лист за это время не замирает. @param {Mat} m */
function begin(m) {
  const g = /** @type {WebGLRenderingContext} */ (gl);
  let b = begun.get(m);
  if (b || progs.has(m)) return b;
  const p = g.createProgram(), sh = (/** @type {number} */ k, /** @type {string} */ s) => { const x = /** @type {WebGLShader} */ (g.createShader(k)); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); return x; };
  sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
  const f = sh(g.FRAGMENT_SHADER, `${HEAD}vec3 ${m.calm ? 'raw' : 'mat'}(vec2 u){float w=r.x/r.y;\n${m.gl}\n}${m.calm ? CALM : ''}${TAIL}`);
  g.bindAttribLocation(p, 0, 'a');
  g.linkProgram(p);
  begun.set(m, b = { p, f, at: performance.now() });
  return b;
}
/** Сколько ждать телефон, который не умеет сказать, собрал ли он рисунок. */
const WAIT = 400;
/** Рисунок собран, и спросить его можно без остановки. Ещё нет: сборка начата, зайти следующим кадром. @param {Mat} m */
function ready(m) {
  const b = begin(m);
  if (!b || !can()) return true; // «меньше движения»: следующего кадра не будет, собрать сразу
  const g = /** @type {WebGLRenderingContext} */ (gl), x = g.getExtension('KHR_parallel_shader_compile');
  return x ? g.getProgramParameter(b.p, x.COMPLETION_STATUS_KHR) || performance.now() - b.at > 3000 : performance.now() - b.at > WAIT;
}

/** Программа материала, хоть бы и с ожиданием; не собралась — null, на плитке останется неподвижный цвет. @param {Mat} m @returns {Prog | null} */
function progOf(m) {
  const had = progs.get(m);
  if (had !== undefined) return had;
  const g = /** @type {WebGLRenderingContext} */ (gl), { p, f } = /** @type {{p: WebGLProgram, f: WebGLShader}} */ (begin(m));
  begun.delete(m);
  const ok = g.getProgramParameter(p, g.LINK_STATUS);
  if (!ok && !g.isContextLost()) console.warn('Материал плитки не собрался:', g.getShaderInfoLog(f));
  const out = ok ? { p, u: Object.fromEntries(['r', 't', 'soft', 'grow', 'veil', 'lift'].map((x) => [x, g.getUniformLocation(p, x)])) } : null;
  progs.set(m, out);
  return out;
}
/** Общий холст завести заранее, пока лист просто открыт (prepare.js). */
export const warmGlass = () => { if (!dead) wake(); };

/** Вещество w × h в нижнем левом углу общего холста; veil — вуаль стекла поверх. @param {Mat} m @param {number} w @param {number} h @param {number} t @param {number} soft @param {number} grow @param {number} veil @param {number} [lift] */
function paint(m, w, h, t, soft, grow, veil, lift = 1) {
  const g = /** @type {WebGLRenderingContext} */ (gl), q = progOf(m);
  if (!q) return false;
  g.useProgram(q.p);
  g.viewport(0, 0, w, h);
  g.enable(g.SCISSOR_TEST); g.scissor(0, 0, w, h);
  g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
  g.uniform2f(q.u.r, w, h); g.uniform1f(q.u.t, t); g.uniform1f(q.u.soft, soft); g.uniform1f(q.u.grow, grow); g.uniform1f(q.u.veil, veil); g.uniform1f(q.u.lift, lift);
  g.drawArrays(g.TRIANGLES, 0, 3);
  return true;
}

/** @type {HTMLCanvasElement | null} */
let frostPic = null;
/** Матовость стекла: мелкое неподвижное зерно. Лежит на плитке один раз (glass.css) и не перерисовывается вместе с веществом. */
function frost() {
  if (frostPic) return frostPic;
  const c = document.createElement('canvas'), g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
  c.width = c.height = 96;
  const d = g.createImageData(96, 96);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 17; }
  g.putImageData(d, 0, 0);
  document.documentElement.style.setProperty('--lv-frost', `url(${c.toDataURL()})`);
  return (frostPic = c);
}

/** Что загорелось и ещё не показалось (0) или с какого мига наливается. @type {Map<string, number>} */
const fresh = new Map();
const secs = (/** @type {number} */ now) => now / 1000 % 1000;

/** Насколько ярче светит вещество в этом скине. @param {Pane} n */
const liftOf = (n) => parseFloat(getComputedStyle(n).getPropertyValue('--live-lift')) || 1;

/** Кадр под стеклом. @param {Pane} n @param {number} now */
function face(n, now) {
  const id = n.mat || '', m = matOf(id), W = n.clientWidth, H = n.clientHeight;
  if (!W || !H || !wake() || !ready(m)) return false;
  if (fresh.get(id) === 0) fresh.set(id, now);
  const at = fresh.get(id), grow = at === undefined ? 1 : part(now, at, at + GROW);
  const a = clamp(Math.round(W / 2), 8, W0), b = clamp(Math.round(H / 2), 4, H0);
  if (!paint(m, a, b, secs(now), .05, grow, m.veil, n.lift ??= liftOf(n))) return false;
  if (n.width !== a || n.height !== b) { n.width = a; n.height = b; }
  const g = /** @type {CanvasRenderingContext2D} */ (n.getContext('2d'));
  g.globalCompositeOperation = 'copy';
  g.drawImage(/** @type {HTMLCanvasElement} */ (pic), 0, H0 - b, a, b, 0, 0, a, b);
  g.globalCompositeOperation = 'source-over';
  return true;
}

const panes = typeof document === 'undefined' ? null : /** @type {HTMLCollectionOf<Pane>} */ (/** @type {any} */ (document.getElementsByClassName('lv-gl')));
/** Живут не больше шести плиток сразу, у остальных вещество стоит: телефон не греется, а глаз больше и не держит. */
const ALIVE = 6;
/** Как часто смотреть, не закрыло ли плитку окном: под окном вещество стоит. */
const LOOK = 300;
/** До какого мига ждать новое вещество: сцена держит прежний вид плитки, холста на листе ещё нет, и уснуть сейчас значит не показать его. */
let lit = 0;
let raf = 0, nap = 0, quickAt = 0, slowAt = 0, looked = 0;
/** Наливается прямо сейчас: дорисовать до конца, где бы плитка ни была. @param {Pane} n @param {number} now */
const pours = (n, now) => { const at = fresh.get(n.mat || ''); return at !== undefined && (at === 0 || now - at < GROW + 100); };
/** @param {number} now */
function frame(now) {
  raf = 0;
  if (dead || !panes) return;
  const list = [...panes].filter((n) => { if (n.gone || !n.offsetParent) return false; const r = n.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
  if (now - looked > LOOK) { looked = now; for (const n of list) { n.shut = !open(/** @type {HTMLElement} */ (n.parentElement)); n.lift = liftOf(n); } }
  const quick = now - quickAt > QUICK - 4, slow = now - slowAt > SLOW - 4;
  if (quick) quickAt = now;
  if (slow) slowAt = now;
  let live = 0, next = LOOK;
  for (const n of list) {
    const pour = pours(n, now), alive = pour || (!n.shut && live++ < ALIVE), fast = pour || !!matOf(n.mat || '').fast;
    if (!n.done || (alive && (fast ? quick : slow))) n.done = face(n, now);
    if (alive) next = Math.min(next, fast ? QUICK : SLOW);
  }
  // эффект ждёт, пока закроют окно броска (live.js), сколько бы его ни держали открытым
  if (now < lit && document.querySelector('.sheet[data-live]')) lit = Math.max(lit, now + 3000);
  // стоп-кадр: рисовать дальше нечего, новая плитка разбудит сама
  if (list.length && can()) rest(next);
  // ни одной на виду (закрыта вкладка, открыта другая): проверять изредка
  else if (panes.length || calls.size || now < lit) rest(150);
}
/** Проснуться к нужному кадру экрана, а до него не работать вовсе. @param {number} ms */
function rest(ms) { clearTimeout(nap); nap = window.setTimeout(kick, ms - 14); }
export function kick() { clearTimeout(nap); if (!raf && !dead) raf = requestAnimationFrame(frame); }

/** Холст вещества внутрь плитки, которая действует (tile.js). @param {HTMLElement} card @param {string} id @param {string} [way] выбранный вариант (стихия): вещество бывает своё у каждого */
export function pane(card, id, way) {
  if (way) pickMat(id, way);
  const n = /** @type {Pane} */ (document.createElement('canvas'));
  n.className = 'lv-gl';
  n.mat = id;
  frost();
  card.prepend(n);
  kick();
}

/** Плитка сейчас улетит снимком: пока вещество наливается, на снимке одна чёрная подложка. Налить сразу, снимок возьмёт готовое. @param {Element} card */
export function pourNow(card) {
  const n = /** @type {Pane | null} */ (card.querySelector('.lv-gl')), now = performance.now();
  if (!n || !fresh.has(n.mat || '')) return;
  fresh.set(n.mat || '', now - GROW);
  if (wake()) progOf(matOf(n.mat || ''));
  n.done = face(n, now);
}

/** Слепок листа (cloneNode) холсты копирует пустыми: перенести в него вещество стоп-кадром. @param {Element} from @param {Element} to */
export function still(from, to) {
  const a = from.querySelectorAll('.lv-gl'), b = /** @type {NodeListOf<Pane>} */ (to.querySelectorAll('.lv-gl'));
  b.forEach((n, i) => {
    const o = /** @type {Pane | undefined} */ (a[i]);
    n.gone = true; // кадры ему не рисовать
    if (o?.width && o.height) { n.width = o.width; n.height = o.height; n.getContext('2d')?.drawImage(o, 0, 0); }
  });
}

/** Что сейчас действует на герое его собственного. @param {any} hero @returns {Set<string>} */
const litOf = (hero) => { const s = hero.state || {}; return new Set([...(s.act || []), ...(s.conc ? [s.conc] : [])].filter((x) => x.src !== 'other').map((x) => x.id)); };

/** Ждут, когда их сдует. @type {Set<string>} */
const calls = new Set();
/**
 * Следит за героем листа: что загорелось и что кончилось. Звать после каждой команды, до перерисовки.
 * @param {HTMLElement} app
 */
export function mountGlass(app) {
  /** @type {Set<string> | null} */
  let was = null;
  fresh.clear(); calls.clear();
  return {
    /** @param {any} hero @param {boolean} [quiet] шаг назад («Отменить»): вид меняется сразу, без сцен */
    take(hero, quiet = false) {
      const now = litOf(hero), old = was;
      was = now;
      if (!old || !can()) return;
      for (const id of now) if (!old.has(id)) { calls.delete(id); if (quiet) fresh.delete(id); else { fresh.set(id, 0); lit = performance.now() + 9000; if (wake()) begin(matOf(id)); kick(); } }
      for (const id of old) if (!now.has(id)) { fresh.delete(id); if (!quiet) blow(app, id); }
    },
  };
}

/** Плитки этого умения на экране. @param {HTMLElement} app @param {string} id */
const cardsOf = (app, id) => /** @type {HTMLElement[]} */ ([...app.querySelectorAll(`:is(.ft-card, .ps-bar)[data-mat="${CSS.escape(id)}"]`)]).filter((n) => n.getClientRects().length);
/** Плитку видно, а не закрыло окном и не увело за край. @param {HTMLElement} card */
function open(card) {
  const r = card.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return !!t && card.contains(t);
}

/** Кончилось: вещество остаётся на своих плитках и ждёт, пока их видно, тогда его сдувает. @param {HTMLElement} app @param {string} id */
function blow(app, id) {
  calls.add(id);
  const t0 = performance.now();
  /** @type {Pane | null} */ let still = null;
  let ok = 0, none = 0;
  const end = () => { calls.delete(id); for (const n of panes ? [...panes] : []) if (n.gone && n.mat === id) { n.parentElement?.classList.remove('lv-gone'); n.remove(); } };
  const wait = (/** @type {number} */ now) => {
    if (!calls.has(id) || !app.isConnected || now - t0 > 60000 || dead) { end(); return; }
    const list = cardsOf(app, id);
    // плитки нет нигде: с листа её сдуло строкой «Действует» (over.js)
    none = list.length ? 0 : none + 1;
    if (none > 90) { end(); return; }
    // лист ещё не перерисован или прежний вид придержан: вещество в плитке живое
    const off = list.filter((n) => !n.classList.contains('is-lv'));
    for (const n of off) if (!n.classList.contains('lv-gone')) {
      const c = /** @type {Pane} */ (document.createElement('canvas'));
      c.className = 'lv-gl'; c.mat = id; c.gone = true;
      n.prepend(c); n.classList.add('lv-gone');
      if (still?.width) { c.width = still.width; c.height = still.height; c.getContext('2d')?.drawImage(still, 0, 0); } else if (face(c, now)) still = c;
    }
    const seen = off.filter(open);
    ok = seen.length ? ok + 1 : 0;
    if (ok < 6) { requestAnimationFrame(wait); return; }
    calls.delete(id);
    // видимые сдувает, со спрятанных (закрытая шторка) вещество снимается молча
    const fly = seen.flatMap((n) => { const c = /** @type {Pane | null} */ (n.querySelector(':scope > .lv-gl')); if (c) c.gone = false; return c ? [{ n, c }] : []; });
    end();
    for (const { n, c } of fly) { c.gone = true; go(app, n, c, id); }
  };
  requestAnimationFrame(wait);
}

/** Ветер выносит вещество. @param {HTMLElement} app @param {HTMLElement} card @param {Pane} n @param {string} id */
function go(app, card, n, id) {
  const start = performance.now(), m = matOf(id), G = m.grain, c = G.c, W = n.clientWidth, H = n.clientHeight, r = card.getBoundingClientRect();
  const done = () => { sky.remove(); n.remove(); card.classList.remove('lv-gone'); };
  const sky = document.createElement('canvas'), D = Math.min(2, devicePixelRatio || 1), dir = r.left + r.width / 2 < innerWidth / 2 ? 1 : -1, pad = 130;
  // цвет крупинки — чистый цвет вещества в этом месте
  const rw = clamp(Math.round(W), 1, W0), rh = clamp(Math.round(H), 1, H0);
  if (!W || !wake() || !paint(m, rw, rh, secs(start), 0, 1, 0)) { done(); return; }
  const raw = document.createElement('canvas'); raw.width = rw; raw.height = rh;
  const rg = /** @type {CanvasRenderingContext2D} */ (raw.getContext('2d', { willReadFrequently: true }));
  rg.drawImage(/** @type {HTMLCanvasElement} */ (pic), 0, H0 - rh, rw, rh, 0, 0, rw, rh);
  const px = rg.getImageData(0, 0, rw, rh).data, was = document.createElement('canvas'), wg = /** @type {CanvasRenderingContext2D} */ (was.getContext('2d'));
  // крупинки мельче, чем считалось вещество: дальше плитка рисуется в полную чёткость, вместе с зерном стекла
  was.width = Math.round(W * D); was.height = Math.round(H * D);
  wg.imageSmoothingQuality = 'high'; wg.drawImage(n, 0, 0, was.width, was.height);
  wg.fillStyle = /** @type {CanvasPattern} */ (wg.createPattern(frost(), 'repeat')); wg.fillRect(0, 0, was.width, was.height);
  n.width = was.width; n.height = was.height;
  const R = (/** @type {number} */ a, /** @type {number} */ b) => a + Math.random() * (b - a), bits = [];
  for (let y = 0; y < H; y += c) for (let x = 0; x < W; x += c) {
    const i = (Math.min(rh - 1, Math.round(y + c / 2)) * rw + Math.min(rw - 1, Math.round((x + c / 2) * rw / W))) * 4, up = (/** @type {number} */ v) => Math.min(255, v * 1.35 + 24) | 0;
    bits.push({ x, y, go: 420 * (dir > 0 ? x / W : 1 - x / W) + R(0, 130), vx: dir * G.vx * R(.7, 1.5), vy: G.vy * R(.2, 1.8), w: R(-7, 7), s: R(.55, 1.15), p: R(0, 6.28), life: R(620, 980), col: `rgb(${up(px[i])}, ${up(px[i + 1])}, ${up(px[i + 2])})` });
  }
  sky.className = 'lv-sky'; sky.width = (W + pad * 2) * D; sky.height = (H + pad * 2) * D;
  Object.assign(sky.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${W + pad * 2}px`, height: `${H + pad * 2}px` });
  document.body.append(sky);
  const a = /** @type {CanvasRenderingContext2D} */ (n.getContext('2d')), b = /** @type {CanvasRenderingContext2D} */ (sky.getContext('2d'));
  card.animate([{ transform: 'none' }, { transform: `translateX(${dir * 2.5}px)`, offset: .35 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
  const shape = (/** @type {CanvasRenderingContext2D} */ g, /** @type {number} */ z) => {
    g.beginPath();
    if (G.f === 'hex') for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * 1.047 + .52) * z * .56, Math.sin(i * 1.047 + .52) * z * .56);
    else if (G.f === 'shard') { g.moveTo(-z * .6, -z * .2); g.lineTo(z * .1, -z * .45); g.lineTo(z * .7, z * .1); g.lineTo(-z * .1, z * .4); }
    else if (G.f === 'dash') g.rect(-z * 1.4, -z * .11, z * 2.8, z * .22);
    else if (G.f === 'pane') g.rect(-z * .5, -z * .36, z, z * .72);
    else g.arc(0, 0, z * (G.f === 'ember' ? .32 : .6), 0, 6.29);
    g.fill();
  };
  const step = (/** @type {number} */ now) => {
    // лист переложили: вещество переходит на новую плитку; её больше нет или она снова действует — уходит молча
    if (!card.isConnected || !n.isConnected) {
      const x = cardsOf(app, id).find((y) => !y.classList.contains('is-lv'));
      if (!x) { done(); return; }
      card = x; card.querySelector(':scope > .lv-gl')?.remove(); card.prepend(n); card.classList.add('lv-gone');
    }
    const t = Math.max(0, now - start);
    let any = false;
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.clearRect(0, 0, n.width, n.height); a.drawImage(was, 0, 0);
    for (const q of bits) if (t >= q.go) a.clearRect(Math.floor(q.x * D), Math.floor(q.y * D), Math.ceil(c * D), Math.ceil(c * D));
    b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, sky.width, sky.height);
    for (const q of bits) {
      const s = t - q.go;
      if (s >= q.life) continue;
      any = true;
      if (s < 0) continue;
      const f = s / 1000, e = Math.min(1, s / 220), z = c * q.s * (1 - .55 * s / q.life), x = q.x + c / 2 + q.vx * f * (.35 + .65 * e) * (1 + f * .6), y = q.y + c / 2 + q.vy * f + G.g * f * f + Math.sin(f * 8 + q.p) * 5 * f;
      const al = Math.min(1, (1 - s / q.life) * 2.2) * (G.f === 'puff' ? .55 : .92), out = x < -2 || x > W + 2 || y < -2 || y > H + 2, g = out ? b : a, o = out ? pad : 0;
      g.setTransform(D, 0, 0, D, (x + o) * D, (y + o) * D);
      if (G.f !== 'dash') g.rotate(q.w * f);
      g.globalAlpha = out ? al : al * .5; g.fillStyle = q.col;
      shape(g, z);
    }
    if (any) requestAnimationFrame(step); else done();
  };
  requestAnimationFrame(step);
}
