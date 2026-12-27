// МАТЕРИАЛЫ МОНАХА, ЧАСТЬ ВТОРАЯ (заход 3, порция 5.10): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: клинок заточен, и в плитке его сталь с волной закалки; дракон обвил плитку, и в ней остался его глаз.
// Все спокойные: стекло без надобности не греет.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** Чешуя крупными рядами: a — тень, b — тело, c — свет по кромке; run — что живёт в стыках (k — цвет, f — место чешуи, s — у края 1). @param {string} a @param {string} b @param {string} c @param {string} run */
const scales = (a, b, c, run) => `vec2 q=vec2(u.x*1.55,u.y*2.05+.2);float j=floor(q.y),o=mod(j,2.)*.5;vec2 f=vec2(fract(q.x+o)-.5,fract(q.y));float d=length(vec2(f.x*1.12,(1.-f.y)*.9)),s=smoothstep(.56,.86,d);
      float w0=.5+.5*sin(t*.55-u.x*1.3+u.y*.8),id=h(vec2(floor(q.x+o),j));vec3 c=mix(vec3(${b}),vec3(${c}),smoothstep(.2,.52,d)*(.45+.3*id+.4*w0));c=mix(c,vec3(${a}),s*.95);vec3 k=vec3(0.);${run}
      return c+k;`;

/** @type {Record<string, Mat>} */
export const MATS = {
  // заострённый клинок: полированная сталь, волна закалки медленно идёт вдоль лезвия
  'sharpen-the-blade': {
    gl: `float y0=.44+.075*sin(u.x*4.2-t*.4)+.04*sin(u.x*9.1+t*.27),e=u.y-y0;
      vec3 st=mix(vec3(.12,.135,.17),vec3(.2,.225,.28),n(vec2(u.x*1.4,u.y*16.)));vec3 ed=mix(vec3(.33,.37,.43),vec3(.44,.48,.54),n(vec2(u.x*2.+t*.1,u.y*5.)));
      vec3 c=mix(ed,st,smoothstep(-.1,.13,e));c+=smoothstep(.11,.0,abs(e))*vec3(.2,.22,.24)*(.55+.45*sin(u.x*2.3-t*.8));c+=smoothstep(.09,.0,u.y)*vec3(.22,.24,.27);
      return c;`,
    veil: .46, grain: { c: 7, f: 'dash', vx: 240, vy: -60, g: 260 },
  },
  // руки астрального тела: нефритовые жилы сходятся в узлы, по ним бежит ци
  'arms-of-the-astral-self': {
    gl: `vec3 c=mix(vec3(.03,.1,.17),vec3(.07,.24,.3),fb(u*1.5+vec2(t*.04,0.)));float v=0.,p=0.;
      for(int i=0;i<3;i++){float k=float(i),y=.2+.3*k+.13*sin(u.x*1.5+k*2.1+t*.16),d=abs(u.y-y);v=max(v,smoothstep(.17,.02,d));p=max(p,smoothstep(.06,.0,d)*smoothstep(.35,1.,sin(u.x*2.1-t*.9-k*1.9)));}
      c=mix(c,vec3(.16,.42,.46),v*.75);c+=p*vec3(.42,.4,.28);return c;`,
    veil: .44, grain: { c: 6, f: 'puff', vx: 60, vy: -40, g: -30 },
  },
  // лик: два закрытых глаза медленно открываются и снова закрываются
  'visage-of-the-astral-self': {
    gl: `float cx=r.x/r.y*.5;vec3 c=mix(vec3(.03,.09,.17),vec3(.08,.22,.32),fb(u*1.3+vec2(0.,t*.05)));float o=smoothstep(-.35,.6,sin(t*.42)),m=1e3;vec2 q=vec2(u.x-cx,u.y-.45);q.x=abs(q.x)-.62;
      float h0=.02+.25*o,l=max(1.-q.x*q.x/.19,0.),lid=abs(q.y)-h0*l,in0=smoothstep(.035,-.03,lid)*step(.001,l),r=length(q*vec2(1.,1.));
      c=mix(c,vec3(.36,.6,.58),in0*(.35+.4*o));c=mix(c,vec3(.03,.1,.16),smoothstep(.15,.08,r)*in0*o);c+=smoothstep(.055,.0,abs(lid))*smoothstep(0.,.25,l)*vec3(.22,.36,.34);
      float z=length(vec2(u.x-cx,u.y-.78));c+=smoothstep(.13,.0,z)*vec3(.4,.36,.2)*(.4+.6*o);return c;`,
    veil: .44, grain: { c: 6, f: 'puff', vx: 40, vy: -50, g: -30 },
  },
  // пробуждение: шесть рукавов нефритового света медленно вращаются вокруг середины
  'awakened-astral-self': {
    gl: `vec2 q=vec2(u.x-r.x/r.y*.5,(u.y-.5)*1.7);float r=length(q),a=atan(q.y,q.x),s=.5+.5*sin(a*3.-r*3.4+t*.45),z=.5+.5*sin(a*3.-r*3.4+t*.45+1.7);
      vec3 c=mix(vec3(.035,.08,.18),vec3(.08,.2,.31),fb(u*1.6));c=mix(c,vec3(.2,.52,.54),smoothstep(.35,1.,s)*smoothstep(1.9,.2,r)*.85);c+=smoothstep(.7,1.,z)*vec3(.3,.26,.14)*smoothstep(1.7,.3,r);
      c+=smoothstep(.55,.0,r)*vec3(.3,.34,.24)*(.8+.2*sin(t*.7));return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: 90, vy: -50, g: -30 },
  },
  // драконий удар: чешуя выбранной стихии, в стыках живёт она сама
  'draconic-strike': { gl: scales('.16,.03,.015', '.38,.11,.03', '.62,.27,.07', 'k=s*vec3(.5,.19,.03)*(.45+.55*n(vec2(u.x*2.2-t*.5,u.y*2.-t*.7)));'), veil: .44, grain: { c: 7, f: 'shard', vx: 130, vy: -60, g: 420 } },
  'draconic-strike.fire': { gl: scales('.16,.03,.015', '.38,.11,.03', '.62,.27,.07', 'k=s*vec3(.5,.19,.03)*(.45+.55*n(vec2(u.x*2.2-t*.5,u.y*2.-t*.7)));'), veil: .44, grain: { c: 7, f: 'shard', vx: 130, vy: -60, g: 420 } },
  'draconic-strike.cold': { gl: scales('.05,.13,.24', '.15,.32,.46', '.34,.54,.66', 'k=s*vec3(.2,.27,.3)*(.3+.7*n(u*4.+vec2(t*.12,-t*.08)));'), veil: .48, grain: { c: 7, f: 'shard', vx: 130, vy: -60, g: 420 } },
  'draconic-strike.elec': { gl: scales('.03,.04,.16', '.11,.14,.42', '.24,.3,.66', 'float z=n(vec2(u.x*3.-t*.4,u.y*3.+t*.15));k=s*vec3(.34,.42,.62)*smoothstep(.35,.9,z)*.8;'), veil: .44, grain: { c: 7, f: 'shard', vx: 130, vy: -60, g: 420 } },
  'draconic-strike.acid': { gl: scales('.07,.11,.01', '.2,.29,.05', '.42,.52,.13', 'float z=n(vec2(u.x*3.4,u.y*1.6+t*.35));k=s*vec3(.34,.4,.05)*smoothstep(.3,.75,z);'), veil: .47, grain: { c: 7, f: 'shard', vx: 130, vy: -60, g: 420 } },
  'draconic-strike.poi': { gl: scales('.03,.08,.08', '.09,.22,.18', '.2,.38,.24', 'k=vec3(.16,.2,.1)*smoothstep(.4,.8,fb(vec2(u.x*1.5+t*.12,u.y*1.8-t*.1)))*(.4+s);'), veil: .44, grain: { c: 7, f: 'shard', vx: 130, vy: -60, g: 420 } },
  // расправленные крылья: натянутая перепонка на лучах, её мягко надувает ветром
  'wings-unfurled': {
    gl: `float a=atan(u.y+.55,u.x-.1)*5.2+.05*sin(t*.4),f=abs(fract(a)-.5),b=.5+.5*sin(t*.6-u.x*1.4+a*.7);vec3 c=mix(vec3(.13,.1,.3),vec3(.1,.3,.42),smoothstep(.2,2.8,u.x+u.y*.4+.25*sin(t*.3)));
      c=mix(c,c*1.5+vec3(.03,.07,.08),smoothstep(.5,.0,f)*b*.7);c+=smoothstep(.1,.0,.5-f)*vec3(.24,.3,.34);c+=vec3(.12,.1,.05)*smoothstep(.55,1.,fb(u*1.6+vec2(-t*.16,0.))+.25);return c;`,
    veil: .46, grain: { c: 5, f: 'dash', vx: 260, vy: -30, g: 0 },
  },
  // ужасающее присутствие: глаз смотрит изнутри, зрачок сужается и расширяется
  'aspect-of-the-wyrm-fear': {
    gl: `vec2 q=vec2(u.x-r.x/r.y*.5,(u.y-.5)*1.15);float r=length(q*vec2(.72,1.)),a=atan(q.y,q.x*.72),z=.05+.055*(.5+.5*sin(t*.5));float ir=n(vec2(a*7.,r*3.-t*.06)),pu=smoothstep(z+.035,z-.02,abs(q.x)/max(.05,1.-q.y*q.y*2.6));
      vec3 c=mix(vec3(.62,.29,.06),vec3(.3,.05,.03),smoothstep(.1,.62,r));c*=.68+.5*ir;c=mix(c,vec3(.14,.03,.045)+.08*vec3(n(u*5.),0.,0.),smoothstep(.6,.86,r));c=mix(c,vec3(.02,.01,.02),pu*smoothstep(.62,.5,abs(q.y)));return c;`,
    veil: .44, grain: { c: 6, f: 'shard', vx: 120, vy: -60, g: 380 },
  },
  // зубы огненной змеи: змеиное тело скользит под стеклом, ромбы раскалены
  'fangs-of-the-fire-snake': {
    gl: `float y=u.y-.5-.17*sin(u.x*1.9-t*.75),d=abs(y);float X=u.x*2.6-t*1.,f=abs(fract(X)-.5)*2.;float dm=smoothstep(.2,-.08,d*2.1+f*.55-.42),z=n(vec2(u.x*2.4-t*.4,u.y*3.-t*.5));
      vec3 c=mix(vec3(.12,.02,.015),vec3(.3,.06,.02),z);float b=smoothstep(.36,.27,d);c=mix(c,mix(vec3(.6,.2,.04),vec3(.42,.09,.02),smoothstep(.0,.32,d)),b);c+=dm*b*vec3(.28,.25,.09);c+=smoothstep(.12,.0,abs(d-.35))*vec3(.36,.13,.02)*z;return c;`,
    veil: .44, fast: true, grain: { c: 5, f: 'ember', vx: 90, vy: -90, g: -20 },
  },
  ...Object.fromEntries(Object.entries({ '': '.5,.42,.62', fire: '.62,.3,.12', cold: '.26,.5,.66', elec: '.32,.38,.72', acid: '.46,.54,.16', poi: '.24,.46,.26' }).map(([k, c]) => /** @type {[string, Mat]} */ ([`aspect-of-the-wyrm-resist${k && '.' + k}`, {
    // сопротивление: перламутровый бок спящего дракона дышит, стихия скользит по нему и не входит
    gl: `float cx=r.x/r.y*.5,br=.035*sin(t*.7),R=length(vec2((u.x-cx)*.62,u.y-1.55+br)),q=R*3.6,f=fract(q),a=atan(u.x-cx,1.55-u.y)*6.;float e=smoothstep(.14,.0,min(f,1.-f)),s=abs(fract(a*1.2+floor(q)*.5)-.5);
      vec3 p=mix(vec3(.24,.21,.36),vec3(.36,.31,.44),.5+.5*sin(R*5.+u.x*1.3+t*.22));p=mix(p,vec3(.3,.36,.44),.5+.5*sin(u.x*1.9-t*.17+u.y*2.));vec3 c=mix(p,p*.45,e);c+=smoothstep(.12,.0,s)*(1.-e)*vec3(.07,.06,.08);
      float g=n(vec2(u.x*1.5-t*.42,u.y*1.2+t*.12));c=mix(c,vec3(${c}),smoothstep(.5,.86,g)*.62);return c;`,
    veil: .47, grain: { c: 6, f: 'shard', vx: 110, vy: -40, g: 360 },
  }]))),
};
