// ДОЛИНА С КАРТИНКИ. Горы, лес, лагерь и берег нарисованы, а живёт всё, что в природе движется: небо и созвездие, облака и их тени на снегу,
// рябь и круги на воде, туман, пламя и его отсвет. Картинка заменяет только неподвижное, поэтому строить нечего: долина готова сразу.
// Небо у картинки прозрачное (альфа 0), где вода, говорит вторая маленькая картинка.
import { HEAD, AIR } from './air-src.js';

/** Где на картинке горизонт, костёр и вода у мыса: доли её ширины и высоты. */
const AT = { hor: .497, fire: [.4427, .5535], wet: .581, wide: 16 / 9 };

const LOOK = AIR + `uniform sampler2D PIC; uniform sampler2D WET; uniform vec4 BOX; uniform vec2 CUT; uniform vec3 FP;
vec2 at(vec2 v){return vec2((v.x-CUT.x)/CUT.y,v.y);}
vec4 look(vec2 p){vec2 q=vec2(p.x-R.x*.5,HOR-p.y)/FOC;vec2 v=(p-BOX.xy)/BOX.zw;vec4 P=texture2D(PIC,at(v));float wet=texture2D(WET,v).r*step(q.y,0.);
 vec2 cs=FP.xy;float mir=FP.z,fh=.040*BOX.w*mix(.40,1.,FIRE),flick=FIRE*(.80+.32*n(vec2(t*4.3,1.))+.14*n(vec2(t*11.,5.)));vec3 FC=vec3(1.75,.72,.20)*flick,kc=KC0*KI.x+KC1*KI.y;float moonI=.35+.65*PHASE.x;
 vec3 c=vec3(0.);if(P.a<.995&&q.y>0.)c=sky(q,0.);
 vec3 g=P.rgb*P.rgb*1.75;
 // отсвет костра на палатке и камнях дышит вместе с огнём
 float near=exp(-dot((v-vec2(${AT.fire}))*vec2(1.78,2.2),(v-vec2(${AT.fire}))*vec2(1.78,2.2))*42.),warm=clamp((P.r-P.b)*3.2,0.,1.)*near;
 if(wet<.99&&q.y>0.){float sh=1.-.42*smoothstep(.46,.72,fb3(vec2(v.x*7.,v.y*11.)+vec2(W*.030,-W*.012)));g*=mix(1.,sh,smoothstep(.02,.10,q.y));}
 g*=mix(1.,.45+.80*flick,warm);g+=g*kc*.30;
 c=mix(c,g,P.a);
 if(wet>.004){ // вода: рябь гнёт отражение, небо в ней живое
  float dy=max(-q.y,.004),tw=min(3.2/dy,160.);vec2 w=vec2(q.x*tw,tw);float nr=1./(1.+tw*.045);
  vec2 f=vec2(n(w*vec2(.9,2.6)+vec2(t*.55,W*.9)),n(w*vec2(1.1,3.1)-vec2(t*.5,-W*.7)+19.))-.5;f+=.45*(vec2(n(w*vec2(3.1,7.)+vec2(-t*.9,W*1.6)),n(w*vec2(2.6,8.)+vec2(t*.8,W*1.9)+7.))-.5);
  float calm=smoothstep(.36,.62,fb3(w*vec2(.055,.13)+vec2(W*.05,3.)));float amp=(.22+.9*calm)*(.35+.65*GUST+.25*min(W,1.));vec2 off=f*vec2(.010,.046)*amp*nr;
  float crest=0.;for(int i=0;i<4;i++){vec4 r=RING[i];if(r.w<=0.)continue;vec2 e=w-r.xy;float l=length(e),x=l-r.z;float a=r.w*exp(-x*x*3.2)*sin(x*6.5);off+=e/max(l,.05)*a*vec2(.030,.085)*nr;crest+=a*nr;}
  vec2 u=v+vec2(off.x*FOC/BOX.z,-off.y*FOC/BOX.w*.9);if(texture2D(WET,u).r<.5)u=v;vec4 M=texture2D(PIC,at(u));vec3 r=M.rgb*M.rgb*1.75;
  vec2 up=vec2(u.x,2.*${AT.hor}-u.y);float open=(1.-texture2D(PIC,at(up)).a)*smoothstep(.80,.68,v.y)*step(up.y,.40);
  if(open>.01)r=mix(r,r*.55+sky(vec2(q.x+off.x,-q.y+off.y*1.4),1.)*.72,open);
  vec2 fp=p+vec2(off.x,off.y*1.4)*FOC;r+=flame(vec2(fp.x,2.*mir-fp.y),vec2(cs.x,mir+(mir-cs.y)*.35),fh*.9,flick)*.45*step(mir-2.,p.y);
  float gl=pow(clamp(.5+f.y*1.25,0.,1.),5.);r+=FC*gl*exp(-abs(p.x-cs.x)/(5.+.16*max(p.y-mir,0.)))*exp(-max(p.y-mir,0.)*.017)*.6*step(mir,p.y);
  r+=vec3(.55,.68,.85)*moonI*gl*exp(-pow((q.x-MOON.x)/(.035+.10*-q.y),2.))*.8;r+=vec3(.5,.62,.8)*max(crest,0.)*.22*moonI;r+=r*kc*.25;c=mix(c,r,wet);
 }
 // туман лежит на дальней воде и у леса, его гонит ветер
 float lay=exp(-pow((q.y+.012)/(q.y>0.?.060:.045),2.));if(lay>.01){float m=fb3(vec2(q.x*6.+W*.050,q.y*30.-W*.01))*.6+fb3(vec2(q.x*15.+W*.085,q.y*55.+4.))*.4;m=smoothstep(.36,.70,m)*lay*(1.-.9*near);c=mix(c,vec3(.17,.23,.32)*moonI+kc*.03+FC*.10*exp(-abs(p.x-cs.x)/40.),m*.62);}
 vec2 hz=(p-cs)/fh;c+=FC*.045*exp(-dot(hz,hz)*.05)+FC*.11*exp(-dot(hz,hz)*.42)+flame(p,cs,fh,flick)+sparks(p,cs,fh,FIRE);
 float dk=max(smoothstep(DUSK.x,DUSK.y,p.y),.82*smoothstep(DUSK.z,DUSK.w,p.x));c*=1.-.93*dk;
 c=1.-exp(-c*1.75);c=pow(max(c,0.),vec3(.86));c+=(h(p*Q+fract(t)*61.)-.5)/255.;return vec4(c*WAKE,1.);}`;

/** @typedef {{tall: string, wide: string, wet: string}} Art адреса картинок: для телефона, для широкого экрана, где вода */

/** То же, что landOf (land.js), только с картинкой. @param {HTMLCanvasElement} cv @param {Art} art */
export function paintOf(cv, art) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const par = gl.getExtension('KHR_parallel_shader_compile'), prog = /** @type {WebGLProgram} */ (gl.createProgram());
  const add = (/** @type {number} */ k, /** @type {string} */ s) => { const x = /** @type {WebGLShader} */ (gl.createShader(k)); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(prog, x); return x; };
  add(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
  const frag = add(gl.FRAGMENT_SHADER, HEAD + LOOK + '\nvoid main(){vec2 p=gl_FragCoord.xy/Q;p.y=R.y-p.y;gl_FragColor=look(p);}');
  gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog);
  /** @type {Map<string, WebGLUniformLocation | null>} */ const names = new Map();
  const loc = (/** @type {string} */ k) => { if (!names.has(k)) names.set(k, gl.getUniformLocation(prog, k)); return names.get(k) || null; };
  /** @param {TexImageSource | null} src @param {boolean} [mul] */
  const tex = (src, mul = false) => {
    const x = /** @type {WebGLTexture} */ (gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, x);
    for (const [n, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, n, v);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, mul ? 1 : 0);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return x;
  };
  let w = 0, h = 0, q = 1, W = 0, H = 0, wide = false, hor = 0, foc = 1, box = [0, 0, 1, 1], lost = false, built = false, kind = '', wait = true;
  /** @type {WebGLTexture | null} */ let pic = null; /** @type {WebGLTexture | null} */ let wet = null;
  const signs = [tex(null), tex(null)];
  /** @param {string} src */
  const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  return {
    ready() {
      if (built || lost) return built;
      if (par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) return false;
      built = gl.getProgramParameter(prog, gl.LINK_STATUS); if (!built) { lost = true; if (!gl.isContextLost()) console.warn('Картинка не ожила:', gl.getShaderInfoLog(frag)); }
      return built;
    },
    get wide() { return wide; }, /** Картинка ещё едет. */ get wait() { return wait; }, get dead() { return lost; }, get hor() { return hor; }, get foc() { return foc; },
    /** @param {number} nw @param {number} nh @param {number} dpr */
    size(nw, nh, dpr) {
      w = nw; h = nh; q = Math.min(2, dpr); W = Math.round(w * q); H = Math.round(h * q);
      const most = 2.6e6; if (W * H > most) { q *= Math.sqrt(most / (W * H)); W = Math.round(w * q); H = Math.round(h * q); }
      cv.width = W; cv.height = H; wide = w > h;
      const ph = Math.max(h * .98, w / AT.wide * 1.02), pw = ph * AT.wide, mid = Math.max(w / 2 / pw, Math.min(1 - w / 2 / pw, wide ? .5 : .462));
      hor = h * .515; if (hor + ph * (1 - AT.hor) < h) hor = h - ph * (1 - AT.hor); foc = ph * .60; box = [w / 2 - mid * pw, hor - AT.hor * ph, pw, ph];
      const need = w / pw > .43 ? 'wide' : 'tall'; if (need === kind) return;
      kind = need; wait = true;
      Promise.all([load(art[need]), wet ? null : load(art.wet)]).then(([a, b]) => { if (kind !== need) return; gl.activeTexture(gl.TEXTURE0); if (pic) gl.deleteTexture(pic); pic = tex(a); if (b) wet = tex(b); wait = false; }, () => { lost = true; });
    },
    /** @param {0 | 1} i @param {HTMLCanvasElement} c */
    sign(i, c) { gl.activeTexture(gl.TEXTURE0); gl.deleteTexture(signs[i]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); signs[i] = tex(c, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0); },
    /** @param {number} x @param {number} y @returns {[number, number] | null} */
    water(x, y) { const v = (y - hor) / foc; if (v < .03) return null; const z = 3.2 / v; return [(x - w / 2) / foc * z, z]; },
    /** Созвездие стоит справа от пика, над седловиной, луна слева. @param {number} side сколько справа занято меню */
    spot(side) {
      const ph = box[3], top = wide ? h * .05 : Math.max(66, h * .088), low = hor - ph * (wide ? .175 : .200), x = wide ? Math.min(box[0] + box[2] * .565, w - side - h * .17) : w * .60;
      const size = Math.min(low - top, wide ? 340 : w * .56);
      return { KP: [(x - w / 2) / foc, (hor - (top + low) / 2) / foc, size / .72 / foc, 0], MOON: [(w * (wide ? .13 : .135) - w / 2) / foc, (hor - h * (wide ? .13 : .135)) / foc, wide ? .036 : .034],
        DUSK: globalThis.MV_DUSK && !wide ? [h * globalThis.MV_DUSK[0], h * globalThis.MV_DUSK[1], 1e5, 1e5 + 1] : wide ? [h * .92, h * 1.15, w - side - 90, w - side + 60] : [h * .62, h * .84, 1e5, 1e5 + 1] };
    },
    /** @param {Record<string, number | number[] | Float32Array>} args */
    draw(args) {
      if (lost || !pic || !wet) return;
      gl.useProgram(prog);
      const cut = kind === 'tall' ? [.25, .45] : [0, 1], [bx, by, bw, bh] = box;
      for (const [k, v] of Object.entries({ ...args, R: [w, h], Q: q, HOR: hor, FOC: foc, BOX: box, CUT: cut, FP: [bx + AT.fire[0] * bw, by + AT.fire[1] * bh, by + AT.wet * bh] })) {
        const u = loc(k); if (!u) continue;
        if (typeof v === 'number') gl.uniform1f(u, v); else if (v instanceof Float32Array) gl.uniform4fv(u, v); else if (Array.isArray(v)) (v.length === 2 ? gl.uniform2fv(u, v) : v.length === 3 ? gl.uniform3fv(u, v) : gl.uniform4fv(u, v));
      }
      [['PIC', pic], ['WET', wet], ['K0', signs[0]], ['K1', signs[1]]].forEach(([k, x], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, /** @type {WebGLTexture} */ (x)); gl.uniform1i(loc(/** @type {string} */ (k)), i); });
      gl.viewport(0, 0, W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
