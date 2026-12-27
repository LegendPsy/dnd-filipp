// МАТЕРИАЛЫ МОНАХА, ЧАСТЬ ВТОРАЯ (заход 3, порция 5.10): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: клинок заточен, и в плитке его сталь с волной закалки; под листом прошло тяжёлое, и в плитке остался его жар.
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
  // лик: полоса света медленно приоткрывается и смыкается, как веко
  'visage-of-the-astral-self': {
    gl: `float cx=r.x/r.y*.5;vec3 c=mix(vec3(.03,.09,.17),vec3(.08,.22,.32),fb(u*1.3+vec2(0.,t*.05)));float o=.5+.5*sin(t*.42),x=(u.x-cx)/(cx*.96),l=max(1.-x*x,0.),y1=.5+.02*sin(u.x*2.+t*.3),d=abs(u.y-y1)-(.03+.2*o)*l;
      c=mix(c,vec3(.3,.56,.56),smoothstep(.1,-.14,d)*l*(.45+.4*o));c+=smoothstep(.07,.0,abs(d))*l*vec3(.18,.32,.3);c+=smoothstep(.1,.0,abs(u.y-y1))*l*vec3(.2,.2,.13)*(1.-.4*o);return c;`,
    veil: .44, grain: { c: 6, f: 'puff', vx: 40, vy: -50, g: -30 },
  },
  // пробуждение: нефритовые лепестки, по жилкам поднимается ци
  'awakened-astral-self': {
    gl: `float cx=r.x/r.y*.5;vec2 q=vec2(u.x-cx,(u.y+.12)*1.05);float R=length(q),a=atan(q.x,q.y),op=.92+.08*sin(t*.5),s=abs(fract(a*1.9*op+.5)-.5)*2.;vec3 c=mix(vec3(.035,.08,.18),vec3(.08,.2,.31),fb(u*1.6));
      float L=1.15-.35*s*s,b=smoothstep(L,L-.35,R)*smoothstep(1.,.45,s);c=mix(c,mix(vec3(.1,.28,.4),vec3(.24,.56,.56),smoothstep(.1,1.1,R)),b*.85);c+=smoothstep(.12,.0,s)*b*vec3(.3,.27,.16)*(.6+.4*sin(R*5.-t*1.1));c+=smoothstep(.5,.0,R)*vec3(.24,.27,.2);return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: 90, vy: -50, g: -30 },
  },
  // драконий удар: чешуя выбранной стихии, в стыках живёт она сама
  'draconic-strike': { gl: scales('.16,.03,.015', '.38,.11,.03', '.62,.27,.07', 'k=s*vec3(.5,.19,.03)*(.45+.55*n(vec2(u.x*2.2-t*.5,u.y*2.-t*.7)));'), veil: .44, grain: { c: 7, f: 'shard', vx: 130, vy: -60, g: 420 } },
  'draconic-strike.cold': { gl: scales('.05,.13,.24', '.15,.32,.46', '.34,.54,.66', 'k=s*vec3(.2,.27,.3)*(.3+.7*n(u*4.+vec2(t*.12,-t*.08)));'), veil: .48, grain: { c: 7, f: 'shard', vx: 130, vy: -60, g: 420 } },
  'draconic-strike.elec': { gl: scales('.03,.04,.16', '.11,.14,.42', '.24,.3,.66', 'float z=n(vec2(u.x*3.-t*.4,u.y*3.+t*.15));k=s*vec3(.34,.42,.62)*smoothstep(.35,.9,z)*.8;'), veil: .44, grain: { c: 7, f: 'shard', vx: 130, vy: -60, g: 420 } },
  'draconic-strike.acid': { gl: scales('.07,.11,.01', '.2,.29,.05', '.42,.52,.13', 'float z=n(vec2(u.x*3.4,u.y*1.6+t*.35));k=s*vec3(.34,.4,.05)*smoothstep(.3,.75,z);'), veil: .47, grain: { c: 7, f: 'shard', vx: 130, vy: -60, g: 420 } },
  'draconic-strike.poi': { gl: scales('.03,.08,.08', '.09,.22,.18', '.2,.38,.24', 'k=vec3(.16,.2,.1)*smoothstep(.4,.8,fb(vec2(u.x*1.5+t*.12,u.y*1.8-t*.1)))*(.4+s);'), veil: .44, grain: { c: 7, f: 'shard', vx: 130, vy: -60, g: 420 } },
  // расправленные крылья: поток под плиткой, длинные струи ветра
  'wings-unfurled': {
    gl: `float w0=fb(vec2(u.x*.8-t*.22,u.y*2.4+.4*sin(u.x*1.1+t*.2))),y1=u.y+.16*sin(u.x*1.5-t*.45);vec3 c=mix(vec3(.13,.1,.3),vec3(.1,.3,.42),smoothstep(.2,2.8,u.x+u.y*.4+.25*sin(t*.3)));
      c=mix(c,c*1.5+vec3(.03,.07,.08),w0);float s=.5+.5*sin(y1*15.+w0*4.);c+=smoothstep(.62,1.,s)*vec3(.16,.2,.23)*(.45+.55*n(vec2(u.x*1.3-t*.5,floor(y1*2.4))));return c;`,
    veil: .46, grain: { c: 5, f: 'dash', vx: 260, vy: -30, g: 0 },
  },
  // ужасающее присутствие: под стеклом ходит тяжёлый жаркий вал
  'aspect-of-the-wyrm-fear': {
    gl: `float y1=.5+.15*sin(u.x*1.15-t*.4)+.05*sin(u.x*2.7+t*.23),d=u.y-y1,b=smoothstep(.5,.0,abs(d)),z=n(vec2(u.x*2.2-t*.35,u.y*3.2));vec3 c=mix(vec3(.1,.028,.05),vec3(.38,.115,.07),b*(.55+.45*z));
      c+=smoothstep(.13,.0,abs(d-.17))*vec3(.36,.17,.06)*(.55+.45*sin(u.x*1.4-t*.6));float k=abs(n(vec2(u.x*2.6,u.y*2.6)+vec2(-t*.1,0.))-.5);c+=smoothstep(.05,.0,k)*b*vec3(.26,.09,.03);return c;`,
    veil: .44, grain: { c: 6, f: 'shard', vx: 120, vy: -60, g: 380 },
  },
  // зубы огненной змеи: два жгута пламени обвивают друг друга
  'fangs-of-the-fire-snake': {
    gl: `float z=n(vec2(u.x*2.4-t*.5,u.y*3.-t*.4)),e=.1*(z-.5);vec3 c=mix(vec3(.12,.02,.015),vec3(.32,.07,.02),z);
      for(int i=0;i<2;i++){float m=i==0?1.:-1.,d=abs(u.y-.5-m*.2*sin(u.x*1.9-t*.85)+e);c=mix(c,mix(vec3(.72,.29,.06),vec3(.45,.1,.02),smoothstep(.02,.2,d)),smoothstep(.26,.14,d));c+=smoothstep(.1,.0,d)*vec3(.2,.2,.09);}return c;`,
    veil: .44, fast: true, grain: { c: 5, f: 'ember', vx: 90, vy: -90, g: -20 },
  },
  ...Object.fromEntries(Object.entries({ '': '.5,.42,.62', fire: '.62,.3,.12', cold: '.26,.5,.66', elec: '.32,.38,.72', acid: '.46,.54,.16', poi: '.24,.46,.26' }).map(([k, c]) => /** @type {[string, Mat]} */ ([`aspect-of-the-wyrm-resist${k && '.' + k}`, {
    // сопротивление: перламутровые пластины внахлёст, стихия скользит по ним и не входит
    gl: `float cx=r.x/r.y*.5,br=.035*sin(t*.7),R=length(vec2((u.x-cx)*.62,u.y-1.55+br)),q=R*3.6,f=fract(q),a=atan(u.x-cx,1.55-u.y)*6.;float e=smoothstep(.14,.0,min(f,1.-f)),s=abs(fract(a*1.2+floor(q)*.5)-.5);
      vec3 p=mix(vec3(.24,.21,.36),vec3(.36,.31,.44),.5+.5*sin(R*5.+u.x*1.3+t*.22));p=mix(p,vec3(.3,.36,.44),.5+.5*sin(u.x*1.9-t*.17+u.y*2.));vec3 c=mix(p,p*.45,e);c+=smoothstep(.12,.0,s)*(1.-e)*vec3(.07,.06,.08);
      float g=n(vec2(u.x*1.5-t*.42,u.y*1.2+t*.12));c=mix(c,vec3(${c}),smoothstep(.5,.86,g)*.62);return c;`,
    veil: .47, grain: { c: 6, f: 'shard', vx: 110, vy: -40, g: 360 },
  }]))),
};
