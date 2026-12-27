// МАТЕРИАЛЫ ОСОБЕННЫХ ВЕЩЕЙ И ПЕРВЫХ ЧЕРТ (заход 4, порция 6.3): чем живёт плитка, пока вещь работает. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: внутри куба спокойно, а снаружи то, что он не пускает; ковёр лежит под плиткой своим узором; медь рога тёплая от
// дыхания; по щелям течёт лава.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** Куб: стенка у края плитки, внутри чистый воздух, снаружи out. @param {string} out как закрасить снаружи: меняет vec3 o @param {string} rgb цвет стекла */
const cube = (out, rgb) => `float B=min(min(u.x,w-u.x)*.9,min(u.y,1.-u.y)),I=smoothstep(.2,.25,B);vec3 o=vec3(.05,.05,.08),g=vec3(${rgb});${out}
      float L=.5+.5*sin(u.x*1.1+u.y*1.7-t*.45);vec3 c=mix(o,g*(.2+.16*u.y+.1*L),I);c+=smoothstep(.055,.0,abs(B-.2))*g*(.75+.35*L);c+=smoothstep(.03,.0,abs(u.y-.62-(u.x-w*.5)*.3))*g*.12*I;
      return c;`;
/** Ковёр: кайма, поле и узор ромбами, ткань чуть ходит волной. @param {string} a поле @param {string} b кайма @param {string} d узор @param {string} pat вид узора: меняет float q */
const rug = (a, b, d, pat) => `float y=u.y+.035*sin(u.x*1.7-t*.8),B=min(min(u.x,w-u.x)*.9,min(y,1.-y)),q=0.,th=.9+.1*sin(u.x*70.)*sin(y*60.);vec2 p=vec2(u.x-w*.5,y-.5);${pat}
      vec3 c=mix(vec3(${a}),vec3(${d}),clamp(q,0.,1.)*.8);c=mix(vec3(${b}),c,smoothstep(.15,.18,B));c=mix(vec3(${b})*.45,c,smoothstep(.02,.05,abs(B-.17)));
      return c*th*(.86+.16*sin(u.x*1.7-t*.8));`;
/** Рог: гнутый металл, по нему ходит тусклый свет, внизу дыхание. @param {string} dark @param {string} mid @param {string} lit @param {string} mark чеканка: меняет float e */
const horn = (dark, mid, lit, mark) => `float x=u.x/w,y=u.y-.5+.2*(x-.5)*(x-.5)*4.-.1,s=sqrt(max(0.,1.-y*y*3.6)),k=.5+.5*sin(x*4.-t*.35),e=0.;vec3 c=mix(vec3(${dark}),vec3(${mid}),pow(s,1.4));
      c+=smoothstep(.16,.0,abs(y-.2))*vec3(${lit})*(.22+.3*k);${mark}c=mix(c,vec3(${dark}),e*.75);float f=fb(vec2(u.x*1.3-t*.09,u.y*2.));c+=smoothstep(.45,.8,f)*smoothstep(.55,.0,u.y)*vec3(.16,.17,.2);
      return c;`;

/** @type {Record<string, Mat>} */
export const MATS = {
  // куб, газы: у стенок клубится жёлтая муть
  'cube-of-force-k1': { gl: cube('float f=fb(u*2.4+vec2(-t*.12,t*.05));o=mix(vec3(.12,.12,.03),vec3(.5,.48,.16),smoothstep(.25,.7,f));', '.34,.6,.78'), veil: .4, grain: { c: 9, f: 'puff', vx: 120, vy: -60, g: -20 } },
  // предметы: о стенку трётся щебень
  'cube-of-force-k2': { gl: cube('vec2 a=u*5.+vec2(t*.15,0.),j=floor(a),f=fract(a)-.5;float z=h(j);o=mix(vec3(.07,.07,.08),vec3(.42,.4,.4)*(.6+.5*z),smoothstep(.46,.3,length(f+vec2(z-.5,fract(z*31.)-.5)*.3)));', '.5,.58,.72'), veil: .42, grain: { c: 9, f: 'shard', vx: 130, vy: -70, g: 260 } },
  // живое: лозы ощупывают стенку
  'cube-of-force-k3': { gl: cube('float a=sin((u.x+u.y)*7.+t*.4+2.*n(u*3.)),b=sin((u.x-u.y)*6.-t*.3);o=vec3(.03,.09,.04)+smoothstep(.5,.95,a)*vec3(.2,.4,.12)+smoothstep(.75,.98,b)*vec3(.24,.36,.1);', '.36,.66,.52'), veil: .4, calm: true, grain: { c: 9, f: 'dash', vx: 90, vy: -60, g: 120 } },
  // заклинания: по желобу у стенки бегает чужая сила
  'cube-of-force-k4': { gl: cube('float a=atan(u.y-.5,(u.x-w*.5)/w),q=fract(a/6.2832-t*.045),z=smoothstep(.4,.8,q)*smoothstep(1.,.82,q);o=vec3(.08,.04,.14)+z*vec3(.55,.28,.72)*(.7+.3*n(u*6.));', '.5,.42,.86'), veil: .42, grain: { c: 9, f: 'ember', vx: 130, vy: -120, g: 0 } },
  // всё: за стенкой и огонь, и камни, и ветер
  'cube-of-force-k5': { gl: cube('float f=fb(u*2.2+vec2(t*.16,-t*.1)),e=n(u*5.-vec2(t*.3,0.));o=mix(vec3(.1,.03,.03),vec3(.62,.26,.1),smoothstep(.35,.75,f));o=mix(o,vec3(.36,.36,.42),smoothstep(.62,.74,e));', '.76,.68,.46'), veil: .44, grain: { c: 10, f: 'pane', vx: 90, vy: -130, g: 320 } },

  // ковры: у каждого свой узор, тот же, что в сцене
  'carpet-of-flying-3-ft-5-ft-l1': { gl: rug('.3,.05,.09', '.5,.36,.15', '.68,.46,.24', 'vec2 a=abs(fract(p*vec2(.8,1.3)+.5)-.5);float m=a.x+a.y;q=smoothstep(.05,.0,abs(m-.3))+smoothstep(.13,.08,m);'), veil: .42, grain: { c: 8, f: 'dash', vx: 200, vy: -60, g: 40 } },
  'carpet-of-flying-4-ft-6-ft-l1': { gl: rug('.04,.13,.23', '.5,.38,.18', '.3,.54,.68', 'float a=sin(p.x*4.4+2.2*sin(y*6.2832));q=smoothstep(.72,.95,a)+.6*smoothstep(-.72,-.95,a);'), veil: .4, grain: { c: 8, f: 'dash', vx: 170, vy: -90, g: 30 } },
  'carpet-of-flying-5-ft-7-ft-l1': { gl: rug('.05,.18,.1', '.48,.33,.15', '.62,.56,.28', 'float a=length(vec2(abs(fract(p.x*.8)-.5)*1.25,p.y)),r=atan(p.y,fract(p.x*.8)-.5);q=smoothstep(.08,.02,abs(a-.24-.05*sin(r*4.)))+smoothstep(.11,.05,a);'), veil: .42, grain: { c: 9, f: 'dash', vx: 120, vy: -130, g: 30 } },
  'carpet-of-flying-6-ft-9-ft-l1': { gl: rug('.13,.05,.2', '.48,.38,.18', '.58,.36,.7', 'float a=abs(p.x)*1.3+abs(p.y)*1.8;q=smoothstep(.3,.5,abs(fract(a*1.5)-.5)*2.)*smoothstep(2.6,.2,a);'), veil: .42, grain: { c: 10, f: 'dash', vx: 90, vy: -60, g: 60 } },

  // сапоги скорости: ветер у пят, полосы то густеют, то рвутся
  'boots-of-speed-b1': {
    gl: `float s=0.;for(int i=0;i<4;i++){float q=float(i),y=.14+q*.23+.03*sin(t*2.+q*2.),v=fract(u.x*(.22+.05*q)-t*(.9+.17*q)+q*.37);s+=smoothstep(.07,.0,abs(u.y-y))*smoothstep(.0,.65,v)*smoothstep(1.,.8,v);}
      float f=n(vec2(u.x*1.4-t*2.2,u.y*5.));vec3 c=mix(vec3(.14,.08,.045),vec3(.27,.17,.1),f);c+=s*vec3(.5,.36,.17);
      return c;`,
    veil: .44, fast: true, grain: { c: 8, f: 'dash', vx: 330, vy: -20, g: 10 },
  },
  // звезда из колоды: рубашка карты, на ней медленно разгорается одна звезда
  'deck-of-many-things-k2': {
    gl: `vec2 a=abs(fract(vec2(u.x+u.y,u.x-u.y)*2.2)-.5);float g=smoothstep(.05,.0,min(a.x,a.y)),B=min(min(u.x,w-u.x)*.9,min(u.y,1.-u.y));vec2 p=u-vec2(w*.72,.52);float r=length(p),k=.72+.28*sin(t*.5),q=max(0.,1.-abs(p.x)*abs(p.y)*90.)*exp(-r*3.4);
      vec3 c=mix(vec3(.05,.06,.17),vec3(.12,.13,.3),n(u*1.6+t*.03));c+=g*vec3(.1,.09,.18);c=mix(vec3(.4,.3,.13),c,smoothstep(.05,.08,abs(B-.12)));c+=q*k*vec3(.6,.55,.36)+exp(-r*4.)*k*vec3(.26,.24,.2);
      return c;`,
    veil: .42, grain: { c: 11, f: 'pane', vx: 120, vy: -90, g: 140 },
  },
  // язык пламени: вдоль низа плитки лежит клинок, с него поднимается огонь
  'flame-tongue-m1': {
    gl: `float f=fb(vec2(u.x*2.1,u.y*1.5-t*.95)),k=smoothstep(1.05,.1,u.y+.5*(1.-f)),e=smoothstep(.1,.04,abs(u.y-.1));vec3 c=vec3(.1,.035,.03)+k*vec3(.5,.13,.03);c+=smoothstep(.35,.8,k*f*1.5)*vec3(.36,.24,.05);c=mix(c,vec3(.62,.56,.46),e*.8);
      return c;`,
    veil: .46, fast: true, grain: { c: 8, f: 'ember', vx: 90, vy: -210, g: -50 },
  },
  // меч жадности: пламя низкое и золотое, под ним проступают монеты
  'flame-tongue-shortsword-of-greed-m1': {
    gl: `vec2 a=vec2(u.x*2.6,u.y*3.4);a.x+=mod(floor(a.y),2.)*.5;vec2 j=floor(a),f=fract(a)-.5;float d=length(f*vec2(1.,.9)),z=h(j),m=smoothstep(.48,.42,d);vec3 c=mix(vec3(.1,.05,.02),mix(vec3(.3,.18,.05),vec3(.55,.39,.13),smoothstep(.4,-.3,f.x+f.y*-1.)),m);
      c-=smoothstep(.04,.0,abs(d-.33))*.1*m;float q=fb(vec2(u.x*1.8+4.,u.y*1.8-t*.8));c+=smoothstep(.42,.85,q)*vec3(.4,.2,.03)*(.6+.4*z);
      return c;`,
    veil: .5, fast: true, grain: { c: 9, f: 'hex', vx: 90, vy: -120, g: 340 },
  },
  // рога: серебро с кольцами, латунь с косой насечкой, бронза с волной, железо с заклёпками
  'horn-of-valhalla-silver-m1': { gl: horn('.12,.14,.18', '.4,.45,.53', '.4,.44,.5', 'e=smoothstep(.36,.42,abs(fract(u.x*.7)-.5));'), veil: .5, grain: { c: 9, f: 'shard', vx: 130, vy: -110, g: 180 } },
  'horn-of-valhalla-brass-m1': { gl: horn('.2,.13,.04', '.5,.37,.14', '.42,.34,.16', 'e=smoothstep(.75,.95,sin((u.x+u.y*.9)*13.))*smoothstep(.36,.3,abs(u.y-.5));'), veil: .48, grain: { c: 9, f: 'shard', vx: 130, vy: -110, g: 180 } },
  'horn-of-valhalla-bronze-m1': { gl: horn('.17,.08,.04', '.43,.24,.12', '.38,.24,.13', 'e=smoothstep(.11,.03,abs(u.y-.5-.2*sin(u.x*3.6)))+smoothstep(.11,.03,abs(u.y-.5+.2*sin(u.x*3.6)));'), veil: .42, grain: { c: 9, f: 'shard', vx: 130, vy: -110, g: 180 } },
  'horn-of-valhalla-iron-m1': { gl: horn('.05,.055,.065', '.17,.185,.21', '.16,.17,.2', 'vec2 v=vec2((fract(u.x*1.1)-.5)/1.1,abs(u.y-.5)-.27);e=smoothstep(.2,.15,length(v))*.9;c=mix(c,vec3(.4,.42,.47),smoothstep(.14,.09,length(v)));e*=smoothstep(.09,.14,length(v));'), veil: .4, grain: { c: 9, f: 'shard', vx: 130, vy: -110, g: 180 } },
  // невидимость: пустое место, видно только, как за ним гнётся ткань листа
  'ring-of-invisibility-b1': {
    gl: `vec2 p=u-vec2(w*.5+.35*w*sin(t*.16),.5);float r=length(p*vec2(.8,1.)),b=exp(-r*r*5.);vec2 v=u+normalize(p+.001)*b*.28;float a=smoothstep(.1,.0,abs(fract(v.x*1.9)-.5)),e=smoothstep(.1,.0,abs(fract(v.y*2.2)-.5));
      vec3 c=mix(vec3(.075,.07,.115),vec3(.13,.125,.19),n(v*2.));c+=(a+e)*vec3(.07,.075,.12);c+=smoothstep(.12,.0,abs(r-.46))*vec3(.13,.15,.2);
      return c;`,
    veil: .24, grain: { c: 10, f: 'pane', vx: 50, vy: -40, g: 0 },
  },
  // посох питона: сырое дерево, по нему от края к краю медленно проходит чешуя
  'staff-of-the-python-k1': {
    gl: `float m=smoothstep(.1,.5,sin(u.x*.9-t*.22)*.5+.5),g=n(vec2(u.x*1.1,u.y*9.));vec3 c=mix(vec3(.13,.08,.04),vec3(.34,.22,.11),g);vec2 a=vec2(u.x*3.6,u.y*4.2);a.x+=mod(floor(a.y),2.)*.5;vec2 f=fract(a)-.5;float d=length(vec2(f.x,f.y+.2)),z=h(floor(a));
      vec3 s=mix(vec3(.06,.1,.04),vec3(.32,.38,.15)*(.75+.4*z),smoothstep(.62,.2,d));c=mix(c,s,m);
      return c;`,
    veil: .4, grain: { c: 9, f: 'hex', vx: 110, vy: -50, g: 180 },
  },

  // прижал: ремни внахлёст, прошиты, и тянут туда-сюда
  'grappler-hold': {
    gl: `float s=.03*sin(t*.9),a=u.y+(u.x-w*.5)*.32+s,b=u.y-(u.x-w*.5)*.32-s;vec3 c=vec3(.07,.05,.05);float A=abs(a-.5),B=abs(b-.5),g=.9+.2*n(u*vec2(3.,14.));
      vec3 k=vec3(.4,.23,.11)*g;c=mix(c,k*.72,smoothstep(.24,.2,B));c+=smoothstep(.02,.0,abs(B-.15))*step(.5,fract(u.x*7.))*vec3(.28,.2,.12);c=mix(c,vec3(.04,.02,.02),smoothstep(.3,.24,A)*.7);c=mix(c,k,smoothstep(.24,.2,A));c+=smoothstep(.02,.0,abs(A-.15))*step(.5,fract(u.x*7.))*vec3(.3,.22,.13);
      return c;`,
    veil: .42, grain: { c: 10, f: 'pane', vx: 150, vy: -40, g: 260 },
  },
  // везунчик: клевер, по нему проходит ветерок
  'lucky-pre': {
    gl: `vec2 a=u*2.3+vec2(.12*sin(t*.5+u.y*2.),0.);a.x+=mod(floor(a.y),2.)*.5;vec2 j=floor(a),f=fract(a)-.5;float z=h(j),A=z*6.28+.12*sin(t*.6+z*9.),r=length(f),q=atan(f.y,f.x)+A,l=.3+.13*abs(sin(q*2.)),m=smoothstep(l,l-.07,r);
      vec3 c=mix(vec3(.03,.09,.05),mix(vec3(.12,.3,.13),vec3(.3,.52,.24),z*.6+.4*smoothstep(.4,.0,r)),m);c+=m*smoothstep(.05,.0,abs(r-.2))*vec3(.14,.18,.1);
      return c;`,
    veil: .42, grain: { c: 9, f: 'ember', vx: 130, vy: -110, g: 30 },
  },
  // бездонная удача: колодец, на дне лежат монеты, сверху ходит вода
  'bountiful-luck': {
    gl: `vec2 v=u+.05*vec2(sin(u.y*7.+t*.8),sin(u.x*5.-t*.7));float s=0.;vec3 c=mix(vec3(.02,.08,.1),vec3(.06,.2,.22),v.y);for(int i=0;i<5;i++){float q=float(i);vec2 p=v-vec2(w*(.1+.2*q),.2+.42*h(vec2(q,3.)));p.y*=1.7;float d=length(p),R=.2;c=mix(c,mix(vec3(.32,.2,.05),vec3(.6,.44,.16),smoothstep(.2,-.2,p.x-p.y)),smoothstep(R,R-.04,d));c-=smoothstep(.03,.0,abs(d-.13))*.1;}
      float k=n(v*3.+t*.12);c+=smoothstep(.08,.0,abs(k-.5))*vec3(.1,.2,.2);
      return c;`,
    veil: .44, grain: { c: 9, f: 'hex', vx: 80, vy: -160, g: 380 },
  },
  // исчезновение: плитка ребром, от неё остались тонкие стоячие щели
  'fade-away': {
    gl: `float x=u.x/w,s=0.;for(int i=0;i<5;i++){float q=float(i),p=.1+.2*q+.05*sin(t*.23+q*2.4);s+=smoothstep(.03,.0,abs(x-p))*(.45+.55*sin(t*.5+q*1.9)*sin(t*.5+q*1.9))*smoothstep(-.05,.3,u.y)*smoothstep(1.05,.7,u.y);}
      vec3 c=mix(vec3(.05,.045,.085),vec3(.1,.09,.15),n(vec2(x*9.,u.y*.6)));c+=s*vec3(.3,.27,.42);
      return c;`,
    veil: .26, grain: { c: 9, f: 'pane', vx: 20, vy: -30, g: -20 },
  },
  // пламя Флегетоса: остывшая корка, в щелях течёт огненная река
  'flames-of-phlegethos': {
    gl: `vec2 p=u*2.1+vec2(-t*.05,0.),j=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h(j+g),h(j+g+17.));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}
      float e=b-a,k=.75+.25*n(u*2.-vec2(t*.3,0.));vec3 c=mix(vec3(.1,.05,.05),vec3(.17,.09,.08),n(p*3.));c=mix(c,vec3(.62,.2,.05)*k,smoothstep(.2,.06,e));c=mix(c,vec3(.74,.48,.18)*k,smoothstep(.08,.0,e));
      return c;`,
    veil: .46, grain: { c: 10, f: 'shard', vx: 80, vy: -90, g: 240 },
  },
};
