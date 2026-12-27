// ЛОГОТИП КЛАССА ЗВЁЗДАМИ: одна видеокарта на все знаки. Картинка знака (серая, чёрное = пусто) режется на части, у каждой своё место,
// поворот и размер, поэтому секира замахивается, а шестерни крутятся сами по себе. Что и когда двигать, решает logo-acts.js.
// Здесь только: части, волна по знаку, изгиб, завиток, струны, тетива, свет, рождение из звёздной пыли.

/** @typedef {{m?: number, at?: [number, number, number], piv?: [number, number], by?: [number, number], rot?: number, z?: number, sy?: number, a?: number}} Part
 * m — какая часть картинки (MASK ниже), at — её круг (x, y, радиус), piv — вокруг чего, by — сдвиг, rot — поворот, z и sy — размер, a — яркость; twin = отражение картинки (второй меч), blade = меч спереди, он закрывает собой второй; low = нижний слой картинки, когда слоя два */
/** @typedef {{parts?: Part[], rip?: number[], glow?: number[], bend?: number[], twist?: number[], strum?: number, draw?: number, eye?: number[]}} Pose
 * rip и glow: x, y, радиус, сила; bend: x, y, сила, дрожь; twist: x, y, сила, радиус; strum: секунды от первого щипка; draw: насколько оттянута тетива; eye: веки (1 открыты, 0 сомкнуты) и куда глядит зрачок */

const MAX = 4;
export const MASK = { all: 0, in: 1, left: 3, right: 4, twin: 5, blade: 6, low: 7 };
const FRAG = `precision highp float;uniform sampler2D T;uniform float PX,LINE,STRUM,DRAW,LAYS;uniform vec2 EYE;uniform vec3 RGB;uniform vec4 A[${MAX}],B[${MAX}],M[${MAX}],RIP,GLOW,BEND,TWIST;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float mask(float k,vec2 q,vec3 c){float d=length(q-c.xy);
 if(k<.5)return 1.;if(k<1.5)return step(d,c.z);if(k<3.5)return step(q.x,c.x);if(k<4.5)return step(c.x,q.x);
 if(k<6.5)return 1.;
 return 1.;}
float pic(vec2 q,float lay){vec2 e=abs(q);return max(e.x,e.y)>.498?0.:texture2D(T,vec2(q.x+.5,(q.y+.5+lay)/LAYS)).r;}
void main(){vec2 p=vec2(gl_FragCoord.x,PX-gl_FragCoord.y)/PX-.5;float edge=smoothstep(.5,.44,max(abs(p.x),abs(p.y))),far=1.;
 if(LINE<1.){vec2 c=floor(p*46.);float r=h(c),e=smoothstep(r*.55,r*.55+.45,LINE);far=e*e;float a=h(c+7.)*6.283;p+=vec2(cos(a),sin(a))*(1.-e)*(1.-e)*.16;}
 vec2 d=p-RIP.xy;float l=max(length(d),.001),x=(l-RIP.z)/.055;p-=d/l*RIP.w*exp(-x*x);
 d=p-BEND.xy;l=length(d);p=BEND.xy+rot(BEND.z*l+BEND.w*l*sin(l*15.-BEND.z*9.))*d;
 d=p-TWIST.xy;l=length(d)/TWIST.w;p=TWIST.xy+rot(TWIST.z*exp(-l*l))*d;
 if(STRUM>=0.&&abs(p.x)<.118&&p.y>-.235&&p.y<.225){float u=STRUM-(p.x+.107)*2.9;if(u>0.)p.x-=.011*exp(-u*2.1)*sin(u*52.)*sin(3.1416*(p.y+.235)/.46);}

 // глаз ничего не режет: веки сжимают картинку, лучи тянутся за ними, зрачок сдвигает её вместе с собой
 if(EYE.x<1.||EYE.y!=0.){float y=p.y-.03,s=sign(y),a=abs(y),h=.125*max(0.,1.-p.x*p.x/.137)+.02,c=h*EYE.x,top=.36;
  if(a<c)a/=EYE.x;else if(a<top)a=h+(a-c)*(top-h)/(top-c);p.y=.03+s*a;d=p-vec2(EYE.y,.025);l=length(d)/.135;l*=l;p.x-=EYE.y*exp(-l*l);}
 float v=0.,hide=1.;
 for(int i=0;i<${MAX};i++){vec4 b=B[i];if(b.w<=0.)continue;vec2 q=rot(b.x)*(p-A[i].xy-A[i].zw)/vec2(b.y,b.z)+A[i].xy;if(M[i].x==5.)q.x=-q.x;
  if(DRAW!=0.&&M[i].x>3.5&&M[i].x<4.5){float s=.035,k=DRAW*max(0.,1.-abs(q.y)/.272);if(abs(q.x+k-s)<.011)q.x+=k;else if(abs(q.x-s)<.011&&abs(q.y)<.262)continue;}
  v+=pic(q,M[i].x==7.?1.:0.)*mask(M[i].x,q,M[i].yzw)*b.w*hide;
  if(M[i].x==6.){float m=(q.x+q.y)*.5;hide=1.-.94*smoothstep(.006,-.006,abs(q.x-q.y-.018)-min(.090,.42*(m+.35)))*step(m,.19);}}
 float g=(length(p-GLOW.xy)-GLOW.z)/.075;v*=(1.+GLOW.w*exp(-g*g))*far*edge;
 float w=min(1.,v);gl_FragColor=vec4(mix(RGB,vec3(1.),w*w)*w,w);}`;

/** @param {number} size */
export function logoStage(size) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false, depth: false });
  if (!gl) return null;
  const prog = /** @type {WebGLProgram} */ (gl.createProgram());
  for (const [k, s] of /** @type {[number, string][]} */ ([[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]])) { const x = /** @type {WebGLShader} */ (gl.createShader(k)); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(prog, x); }
  gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  /** @type {Record<string, WebGLUniformLocation | null> | null} */ let U = null; let dead = false;
  cv.addEventListener('webglcontextlost', () => { dead = true; });
  /** @type {Map<string, {t: WebGLTexture | null, lays: number, bad?: boolean}>} */ const pics = new Map();
  /** @param {string} src */
  const load = (src) => {
    let p = pics.get(src); if (p) return p; p = { t: null, lays: 1 }; pics.set(src, p); const box = p, i = new Image(); i.src = src;
    i.decode().then(() => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, i);
      for (const [n, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, n, v);
      box.lays = Math.round(i.naturalHeight / i.naturalWidth); box.t = t;
    }, () => { box.bad = true; pics.delete(src); });
    return p;
  };
  return {
    cv, load,
    get dead() { return dead; },
    /** @param {{t: WebGLTexture | null, lays: number}} pic @param {string} rgb @param {Pose} o @param {number} line сколько пыли слетелось в знак */
    draw(pic, rgb, o, line) {
      if (!U) { if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('Логотип звёздами не собрался:', gl.getProgramInfoLog(prog), gl.getAttachedShaders(prog)?.map((s) => gl.getShaderInfoLog(s)).join('')); dead = true; return; } U = {}; for (const k of ['PX', 'LINE', 'STRUM', 'DRAW', 'LAYS', 'EYE', 'RGB', 'A', 'B', 'M', 'RIP', 'GLOW', 'BEND', 'TWIST']) U[k] = gl.getUniformLocation(prog, k); }
      const A = new Float32Array(MAX * 4), B = new Float32Array(MAX * 4), M = new Float32Array(MAX * 4);
      (o.parts || [{}]).forEach((p, i) => { const [px, py] = p.piv || [0, 0], [x, y] = p.by || [0, 0], z = p.z || 1; A.set([px, py, x, y], i * 4); B.set([p.rot || 0, z, z * (p.sy || 1), p.a ?? 1], i * 4); M.set([p.m || 0, ...(p.at || [0, 0, 0])], i * 4); });
      gl.useProgram(prog); gl.viewport(0, 0, size, size); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pic.t);
      gl.uniform1f(U.PX, size); gl.uniform1f(U.LAYS, pic.lays); gl.uniform2fv(U.EYE, o.eye || [1, 0]); gl.uniform1f(U.LINE, line); gl.uniform1f(U.STRUM, o.strum ?? -1); gl.uniform1f(U.DRAW, o.draw || 0); gl.uniform3fv(U.RGB, rgb.split(',').map((v) => Number(v) / 255));
      gl.uniform4fv(U.A, A); gl.uniform4fv(U.B, B); gl.uniform4fv(U.M, M);
      gl.uniform4fv(U.RIP, o.rip || [0, 0, 0, 0]); gl.uniform4fv(U.GLOW, o.glow || [0, 0, 0, 0]); gl.uniform4fv(U.BEND, o.bend || [0, 0, 0, 0]); gl.uniform4fv(U.TWIST, o.twist || [0, 0, 0, 1]);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
