// МАТЕРИАЛЫ ИЗОБРЕТАТЕЛЯ (заход 3, порция 5.11): чем живёт плитка, пока его вещь работает. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: нить лампы, дорожка фонографа, пар духов, гравюра, склянки на полке. Эликсиры выпиты, и под стеклом та же
// жидкость, что была в склянке: цвета те же (tabs/elixir.js), а ведёт себя каждая по-своему.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** Пузырьки в жидкости: s — сколько в высоту, v — быстрота, k — порог (больше — реже). Складывает в b. @param {number} s @param {string} v @param {number} k */
const beads = (s, v, k) => `{vec2 a=u*${s.toFixed(1)}+${v},j=floor(a),f=fract(a)-.5;float z=h(j+3.),z2=h(j*1.7+9.);float r=.1+.2*z2,d=length(f-(vec2(z2,fract(z*37.))-.5)*.4);b+=(smoothstep(.09,.0,abs(d-r))*.8+smoothstep(.12,.0,length(f-(vec2(z2,fract(z*37.))-.5)*.4+vec2(r*.4,-r*.4))))*step(${k.toFixed(2)},z);}`;

/** @type {Record<string, Mat>} */
export const MATS = {
  // лампа: в тёплой темноте тлеет нить накала, свитая пружиной, и чуть дышит
  'tinker-light': {
    gl: `float x=u.x/w,k=.82+.18*sin(t*.7)*sin(t*.31+1.),y=.5+.16*sin(x*3.1416)+.085*sin(u.x*21.)*smoothstep(.06,.2,x)*smoothstep(.94,.8,x);
      float d=abs(u.y-y),e=smoothstep(.02,.14,x)*smoothstep(.98,.86,x);vec3 c=mix(vec3(.1,.055,.025),vec3(.045,.03,.04),abs(u.y-.5)*1.7);
      c+=exp(-d*4.2)*vec3(.42,.21,.06)*k*e;c+=smoothstep(.09,.0,d)*vec3(.55,.36,.14)*k*e;
      return c;`,
    veil: .46, grain: { c: 9, f: 'ember', vx: 90, vy: -150, g: -20 },
  },
  // запись: восковой валик в тонких бороздах, по нему едет дорожка голоса, где говорили, там волна шире
  'tinker-message': {
    gl: `float y=u.y,s=.5+.5*sin(y*3.1416),x=u.x-t*.09,g=.5+.5*sin(y*74.);vec3 c=mix(vec3(.1,.05,.03),vec3(.34,.2,.12),pow(s,1.6));c*=.9+.12*g;
      float a=smoothstep(.34,.66,n(vec2(x*1.4,2.)))*(.45+.55*n(vec2(x*6.,7.)));float l=.5+a*.26*sin(x*34.);
      c+=smoothstep(.12,.0,abs(y-l))*vec3(.4,.29,.17)*(.35+a);c+=smoothstep(.05,.0,abs(abs(y-.5)-.4))*vec3(.14,.1,.05);
      return c;`,
    veil: .46, grain: { c: 9, f: 'dash', vx: 170, vy: -40, g: 20 },
  },
  // запах: розовые ленты пара свиваются и расходятся
  'tinker-scent': {
    gl: `vec2 p=u*vec2(1.1,1.5);float f=fb(p+vec2(t*.05,-t*.06)+.9*fb(p*1.3+vec2(-t*.04,t*.03))),r=1.-abs(2.*fract(f*2.6)-1.);
      vec3 c=mix(vec3(.12,.04,.08),vec3(.38,.15,.24),smoothstep(.25,.75,f));c+=pow(r,3.)*vec3(.34,.19,.22)*smoothstep(.2,.6,f);
      return c;`,
    veil: .46, grain: { c: 11, f: 'puff', vx: 110, vy: -110, g: -50 },
  },
  // изображение: гравюра на тёмной бумаге, холмы заштрихованы, по ним медленно проходит свет
  'tinker-picture': {
    gl: `float x=u.x,a=.42+.16*sin(x*1.3+.6)+.05*sin(x*3.7),b=.27+.1*sin(x*2.1+2.),k=.62+.38*sin(x*1.1-t*.28);vec3 ink=vec3(.5,.44,.33)*k,c=mix(vec3(.13,.11,.1),vec3(.19,.17,.15),n(u*3.));
      float ha=.5+.5*sin((x*.8+u.y)*46.),hb=.5+.5*sin((x*.9-u.y)*40.);c+=smoothstep(.035,.0,abs(u.y-a))*ink;c+=smoothstep(.035,.0,abs(u.y-b))*ink;
      c+=pow(ha,3.)*step(u.y,a)*step(b,u.y)*ink*.42;c+=pow(hb,3.)*step(u.y,b)*ink*.5;vec2 s=u-vec2(w*.76,.76);float d=length(s);c+=smoothstep(.03,.0,abs(d-.1))*ink;c+=smoothstep(.03,.0,abs(d-.19))*step(.2,.5+.5*sin(atan(s.y,s.x)*9.))*ink*.7;
      return c;`,
    veil: .42, grain: { c: 9, f: 'dash', vx: 130, vy: -50, g: 60 },
  },
  // полка: в тёмном стекле слоями стоят шесть настоев, границы между ними едва колышутся, со дна идут пузырьки
  'experimental-elixir': {
    gl: `float y=u.y+.035*sin(u.x*2.2+t*.35)+.02*sin(u.x*5.1-t*.27),q=clamp(y,0.,.999)*6.,i=floor(q),f=fract(q),b=0.;
      vec3 a=i<1.?vec3(.5,.19,.16):i<2.?vec3(.48,.28,.1):i<3.?vec3(.46,.38,.14):i<4.?vec3(.27,.31,.37):i<5.?vec3(.16,.34,.48):vec3(.31,.2,.46);vec3 c=a*(.5+.34*f);c+=smoothstep(.16,.0,abs(f-.96))*a*.5;
      ${beads(3.2, 'vec2(0.,-t*.16)', .8)}c+=b*vec3(.2,.2,.21);c*=.86+.14*n(u*2.);
      return c;`,
    veil: .46, grain: { c: 10, f: 'puff', vx: 90, vy: -90, g: 60 },
  },
  // лечение: густая алая жидкость, свет ходит в ней ударами сердца
  'elixir-healing': {
    gl: `float f=fb(u*1.6+vec2(t*.04,-t*.05)),k=.5+.5*sin(t*1.1),b=0.;vec3 c=mix(vec3(.2,.045,.05),vec3(.52,.18,.15),smoothstep(.28,.74,f));
      c+=vec3(.16,.07,.05)*k*smoothstep(1.1,.1,length((u-vec2(w*.5,.4))*vec2(1.1/w,1.)));${beads(2.6, 'vec2(0.,-t*.14)', .74)}c+=b*vec3(.24,.14,.12);
      return c;`,
    veil: .46, grain: { c: 10, f: 'puff', vx: 90, vy: -90, g: 90 },
  },
  // быстрота: янтарь, цепочки пузырьков тянет вбок
  'elixir-swiftness': {
    gl: `float f=fb(vec2(u.x*.8-t*.12,u.y*2.6)),b=0.;vec3 c=mix(vec3(.19,.12,.03),vec3(.5,.37,.12),smoothstep(.3,.72,f));
      for(int i=0;i<3;i++){float q=float(i),y=.2+q*.29+.05*sin(u.x*1.7+q*2.+t*.2),x=u.x*(2.6+q*.5)-t*(.34+.07*q)+q*7.3,j=floor(x),z=h(vec2(j,q));vec2 p=vec2((fract(x)-.5)/(2.6+q*.5),u.y-y);float r=.05+.05*z,d=length(p);b+=(smoothstep(.045,.0,abs(d-r))+.7*smoothstep(.05,.0,length(p+vec2(.03,-.03))))*step(.3,z);}
      c+=b*vec3(.34,.27,.12);
      return c;`,
    veil: .46, grain: { c: 9, f: 'dash', vx: 260, vy: -20, g: 20 },
  },
  // стойкость: тяжёлое серебро, медленно переваливается широкими складками
  'elixir-resilience': {
    gl: `float f=fb(u*vec2(.9,1.5)+vec2(t*.03,.02*t)+.8*fb(u*1.1-t*.025)),r=1.-abs(2.*fract(f*2.1)-1.);vec3 c=mix(vec3(.08,.09,.12),vec3(.3,.34,.4),smoothstep(.2,.8,f));
      c+=pow(r,5.)*vec3(.3,.33,.38)*.8;c*=.8+.3*u.y;
      return c;`,
    veil: .46, grain: { c: 11, f: 'pane', vx: 60, vy: -20, g: 260 },
  },
  // смелость: рыжий настой, со дна бьют крупные пузыри
  'elixir-boldness': {
    gl: `float f=fb(u*1.8+vec2(.6*fb(u*2.+t*.05),-t*.11)),b=0.;vec3 c=mix(vec3(.21,.08,.02),vec3(.56,.29,.1),smoothstep(.3,.76,f+.14*(1.-u.y)));
      ${beads(1.9, 'vec2(.3,-t*.2)', .55)}${beads(3.4, 'vec2(5.,-t*.27)', .8)}c+=b*vec3(.27,.17,.07);
      return c;`,
    veil: .5, grain: { c: 9, f: 'ember', vx: 80, vy: -170, g: -40 },
  },
  // полёт: небесный настой, всё в нём медленно всплывает, светлые перистые полосы загибаются вверх
  'elixir-flight': {
    gl: `float v=u.y+.35*pow(u.x/w-.5,2.),f=fb(vec2(u.x*1.1+.2*sin(t*.12),v*2.1-t*.07)),r=1.-abs(2.*fract(f*2.4-v*.5)-1.),b=0.;vec3 c=mix(vec3(.05,.12,.21),vec3(.22,.4,.54),smoothstep(.25,.8,f+.2*u.y-.05));
      c+=pow(r,4.)*vec3(.24,.28,.3)*smoothstep(.0,.5,u.y);${beads(4.0, 'vec2(0.,-t*.24)', .86)}c+=b*vec3(.16,.2,.22);
      return c;`,
    veil: .5, grain: { c: 11, f: 'puff', vx: 60, vy: -190, g: -90 },
  },
  // превращение: лиловый настой закручен воронкой и всё время меняет узор
  'elixir-transformation': {
    gl: `vec2 p=(u-vec2(w*.5,.5))*vec2(.8,1.);float r=length(p),a=1.5*exp(-r*1.3)+.03*t;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float f=fb(p*1.9+vec2(.9*fb(p*1.5+t*.06),t*.04)),g=fb(p*2.6-vec2(t*.05,3.));
      vec3 c=mix(vec3(.09,.045,.15),vec3(.37,.24,.52),smoothstep(.26,.76,f));c=mix(c,vec3(.16,.3,.34),.55*smoothstep(.45,.75,g));c+=smoothstep(.09,.0,abs(f-.55))*vec3(.16,.13,.2);
      return c;`,
    veil: .46, grain: { c: 10, f: 'puff', vx: 130, vy: -60, g: 0 },
  },
  // мистический доспех: стальные листы встык на заклёпках, в стыках ходит голубой ток
  'arcane-armor': {
    gl: `float y=u.y*1.7+.15,i=floor(y),f=fract(y),x=u.x*.95+.5*mod(i,2.)+.3*(f-.5),j=floor(x),g=fract(x),z=h(vec2(i,j));vec3 c=mix(vec3(.13,.15,.18),vec3(.3,.34,.39),.25+.5*f+.25*z);
      float d=min(min(f,1.-f)/1.7,min(g,1.-g)/.95),k=.5+.5*sin(u.x*1.7+u.y*2.3-t*.6),e=.35+.65*k*k;c*=.55+.45*smoothstep(.0,.1,d);
      c+=smoothstep(.1,.0,d)*vec3(.08,.3,.4)*e;c+=smoothstep(.03,.0,d)*vec3(.26,.38,.42)*e;c+=smoothstep(.05,.02,length(vec2(min(g,1.-g)/.95-.17,min(f,1.-f)/1.7-.15)))*vec3(.16,.17,.18);
      return c;`,
    veil: .46, grain: { c: 11, f: 'shard', vx: 130, vy: -70, g: 280 },
  },
  // пушка: смотрим в латунное жерло, внутри кольцами ходит жар
  'eldritch-cannon': {
    gl: `vec2 p=(u-vec2(w*.72,.5))*vec2(1.,1.);float r=length(p),s=.5+.5*sin(atan(p.y,p.x)*2.+.8),o=smoothstep(.5,.56,r)*smoothstep(.98,.9,r);
      vec3 br=mix(vec3(.22,.13,.05),vec3(.52,.37,.16),s),c=mix(vec3(.075,.06,.055),vec3(.15,.115,.09),n(u*vec2(1.5,9.)));c=mix(c,br,o);c+=smoothstep(.05,.0,abs(r-.74))*vec3(.13,.09,.04);
      float f=fb(vec2(r*4.-t*.22,atan(p.y,p.x)*.9)+2.),q=smoothstep(.56,.1,r);c=mix(c,mix(vec3(.16,.035,.015),vec3(.62,.27,.07),smoothstep(.25,.75,f+.35*q-.1)),smoothstep(.55,.48,r));c+=exp(-abs(r-.52)*9.)*vec3(.2,.085,.02);
      return c;`,
    veil: .46, grain: { c: 9, f: 'ember', vx: 160, vy: -70, g: 90 },
  },
  // вливание: синий чертёж с шестернёй и дорожками, по дорожкам медленно идёт ток
  'infuse-item': {
    gl: `vec2 g=abs(fract(u*4.)-.5);vec3 c=mix(vec3(.035,.09,.17),vec3(.06,.15,.25),n(u*1.7));c+=smoothstep(.44,.5,max(g.x,g.y))*vec3(.03,.07,.1);
      vec2 p=u-vec2(w*.8,.5);float r=length(p),a=atan(p.y,p.x)+t*.02,e=.33+.045*smoothstep(-.3,.3,sin(a*10.));vec3 l=vec3(.24,.42,.52);c+=smoothstep(.035,.0,abs(r-e))*l;c+=smoothstep(.03,.0,abs(r-.13))*l*.8;
      for(int i=0;i<4;i++){float q=float(i),y0=.14+q*.24,b=w*(.2+.13*h(vec2(q,4.))),y=mix(y0,.5+(q-1.5)*.09,smoothstep(b,b+.35,u.x)),d=abs(u.y-y),m=step(u.x,w*.8-.36),k=pow(.5+.5*sin(u.x*2.2-t*.55+q*1.9),6.);c+=smoothstep(.028,.0,d)*m*l*.6;c+=smoothstep(.09,.0,d)*m*vec3(.18,.36,.42)*k;c+=smoothstep(.045,.02,length(vec2(u.x-.1-.05*q,u.y-y0)))*l*.7;}
      return c;`,
    veil: .46, grain: { c: 10, f: 'hex', vx: 120, vy: -90, g: 40 },
  },
};
