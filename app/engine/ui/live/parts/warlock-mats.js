// МАТЕРИАЛЫ КОЛДУНА (заход 1, порция 3.6): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Вещество каждого покровителя своё: у феи пыльца и туман, у Древнего глаз и щели, у клинка руны и порез, у Глубинного вода, у
// гения медь и дым, у Нежити кость и серебро. Быстрых нет.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // ФЕЙСКОЕ ПРИСУТСТВИЕ: крупные лепестки медленно кружат в розовом воздухе
  'fey-presence': {
    gl: `vec3 c=mix(vec3(.1,.03,.08),vec3(.24,.08,.17),fb(u*1.6+vec2(t*.03,0.)));
      for(int i=0;i<5;i++){float q=float(i);vec2 p=u-vec2(mod(q*.83+t*.055*(1.+.2*q),w+.6)-.3,.5+.36*sin(q*2.3+t*.21));
      float a=q*1.7+t*.24;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float d=length(p*vec2(1.,2.1)+vec2(0.,p.x*p.x*3.));
      c=mix(c,mix(vec3(.8,.32,.55),vec3(.95,.62,.72),fract(q*.37)),smoothstep(.27,.2,d)*.62);c-=smoothstep(.03,.0,abs(p.y))*smoothstep(.2,.1,d)*.14;}
      return c;`,
    veil: .46, grain: { c: 9, f: 'puff', vx: 190, vy: -70, g: 60 },
  },
  // ТУМАННЫЙ ПОБЕГ: пустой силуэт плитки, сквозь который видно, как мимо тянет туман
  'misty-escape': {
    gl: `float a=fb(u*vec2(.7,3.4)+vec2(t*.09,0.)),b=fb(u*vec2(1.1,5.)+vec2(-t*.05,3.));
      vec2 q=abs(u-vec2(w*.5,.5))-vec2(w*.5-.24,.26);float d=length(max(q,0.))+min(max(q.x,q.y),0.);
      vec3 c=mix(vec3(.05,.1,.1),vec3(.34,.47,.45),smoothstep(.35,.72,a*.6+b*.45)*.8);
      c+=smoothstep(.11,.0,abs(d-.05))*vec3(.32,.46,.43)*(.45+.35*sin(u.x*2.4-t*.5));
      c*=1.-.35*smoothstep(.05,-.12,d);return c;`,
    veil: .48, grain: { c: 9, f: 'dash', vx: 170, vy: -14, g: -10 },
  },
  // ТЁМНОЕ ИССТУПЛЕНИЕ: стволы стоят стеной, между ними плывут чужие огоньки
  'dark-delirium': {
    gl: `vec3 c=mix(vec3(.03,.07,.07),vec3(.1,.2,.17),smoothstep(.0,1.,u.y)*fb(u*vec2(1.2,1.6)+vec2(t*.04,0.))*1.5);
      for(int i=0;i<3;i++){float q=float(i);vec2 p=u-vec2(mod(q*1.13+.4+t*.05*(1.-q*.4)+w,w+.4)-.2,.5+.26*sin(t*.19+q*2.1));c+=exp(-dot(p,p)*26.)*vec3(.42,.72,.42);}
      for(int i=0;i<5;i++){float q=float(i),x=(q+.5)/5.*w+.12*sin(q*4.1),b=.1+.05*h(vec2(q,2.)),k=abs(u.x-x-.1*sin(u.y*3.+q*2.));c=mix(c,vec3(.015,.025,.035),smoothstep(b+.05,b-.02,k));c+=smoothstep(.05,.0,abs(k-b))*vec3(.05,.1,.09);}
      return c;`,
    veil: .4, calm: true, grain: { c: 8, f: 'puff', vx: -60, vy: -90, g: -16 },
  },
  // ЭНТРОПИЙНАЯ ЗАЩИТА: линии пространства загнуты и не сходятся, цвет ползёт, как жир на воде
  'entropic-ward': {
    gl: `vec2 p=u-vec2(w*.5,.5);float r=length(p),a=atan(p.y,p.x);
      float f=r*2.3+.34*sin(a*3.+t*.16)+.24*sin(p.x*4.-t*.13),k=abs(fract(f-t*.05)-.5)*2.;
      vec3 c=mix(vec3(.05,.03,.1),vec3(.1,.07,.2),fb(u*2.));
      c+=smoothstep(.55,1.,k)*(.25+.3*cos(f*1.5+vec3(0.,2.2,4.4)))*vec3(.8,1.,1.2);return c;`,
    veil: .42, grain: { c: 8, f: 'shard', vx: -150, vy: 90, g: 0 },
  },
  // ОН ПРОМАХНУЛСЯ: глаз Древнего открыт и ждёт, зрачок ходит за врагом
  'entropic-ward-strike': {
    gl: `vec2 p=(u-vec2(w*.5,.5))*vec2(.62,1.);float L=.31*sqrt(max(0.,1.-pow(p.x/.72,2.))),e=smoothstep(.03,-.03,abs(p.y)-L);
      vec2 g=p-vec2(.2*sin(t*.23),.03*sin(t*.31));float d=length(g),s=length(g*vec2(4.4,1.));
      vec3 c=mix(vec3(.05,.03,.09),vec3(.14,.08,.21),fb(u*2.2+t*.03));
      vec3 i=mix(vec3(.1,.5,.42),vec3(.42,.86,.7),smoothstep(.27,.1,d)*(.6+.4*sin(atan(g.y,g.x)*9.)));
      vec3 b=mix(vec3(.26,.22,.36),i,smoothstep(.29,.25,d));b=mix(b,vec3(.02,.01,.04),smoothstep(.2,.13,s));
      c=mix(c,b,e);c+=smoothstep(.05,.0,abs(abs(p.y)-L))*step(abs(p.x),.72)*vec3(.3,.2,.42);return c;`,
    veil: .5, grain: { c: 8, f: 'pane', vx: 60, vy: -110, g: 90 },
  },
  // СОЗДАНИЕ РАБА: нити приказа держат узел и по очереди подтягивают его
  'create-thrall': {
    gl: `vec3 c=mix(vec3(.06,.03,.1),vec3(.14,.07,.21),fb(u*1.7));vec2 o=vec2(w*.5+.12*sin(t*.33),.72+.05*sin(t*.41));
      for(int i=0;i<5;i++){float q=float(i);vec2 a=vec2((q+.5)/5.*w,-.05),d=o-a,p=u-a;float k=clamp(dot(p,d)/dot(d,d),0.,1.);
      float s=length(p-d*k-vec2(sin(k*3.14)*.1*sin(t*.4+q*1.3),0.));c=mix(c,vec3(.04,.01,.08),smoothstep(.12,.05,s)*.7);
      c+=smoothstep(.06,.01,s)*mix(vec3(.4,.24,.66),vec3(.5,.95,.8),smoothstep(.2,.0,abs(k-fract(t*.11+q*.2))));}
      float r=length(u-o);c+=smoothstep(.2,.12,r)*vec3(.36,.22,.56)+smoothstep(.09,.04,r)*vec3(.3,.6,.5);return c;`,
    veil: .42, grain: { c: 8, f: 'dash', vx: 40, vy: -190, g: 0 },
  },
  // ПРОКЛЯТИЕ ВЕДЬМОВСКОГО КЛИНКА: порез от чёрного клинка, от него во все стороны ползут лиловые трещины
  'hexblades-curse': {
    gl: `vec2 p=u-vec2(w*.5,.5);float z=fb(u*3.)-.5,l=abs(p.y+p.x*.36+z*.16),m=1.-smoothstep(.34,.62,abs(p.x)/w*1.1),b=.5+.5*sin(t*.7);
      vec3 c=mix(vec3(.05,.02,.07),vec3(.14,.05,.17),fb(u*1.9));
      float v=abs(fb(u*2.7+9.)-.5);c+=smoothstep(.075,.0,v)*vec3(.4,.13,.62)*(.35+.3*b)*smoothstep(.75,.1,l);
      c=mix(c,vec3(.02,.0,.03),smoothstep(.15*m+.02,.06*m,l)*m);c+=smoothstep(.055,.0,abs(l-.1*m))*m*vec3(.62,.24,.86)*(.7+.25*b);return c;`,
    veil: .42, grain: { c: 8, f: 'shard', vx: 210, vy: 60, g: 260 },
  },
  // ОРУЖИЕ ПРОКЛЯТИЙ: вдоль плитки лежит чёрный клинок, руны на нём загораются одна за другой
  'hex-warrior': {
    gl: `float x=u.x/w,b=.27*smoothstep(1.02,.72,x),e=abs(u.y-.5);vec3 c=mix(vec3(.08,.05,.13),vec3(.17,.1,.25),fb(vec2(u.x*3.,u.y*1.4)));
      float k=smoothstep(b+.02,b-.03,e)*step(.07,x);c=mix(c,vec3(.035,.03,.06)+.05*smoothstep(.0,b,e),k);c+=smoothstep(.045,.0,abs(e-b))*step(.07,x)*vec3(.42,.34,.58);
      float i=floor(u.x/.44),f=fract(u.x/.44)-.5,y=u.y-.5,s=min(abs(f)*.44,abs(abs(f*.44)-.5*abs(y+.06*(mod(i,2.)*2.-1.))-.02));
      c+=smoothstep(.045,.0,s)*step(e,.15)*k*(.22+.78*pow(.5+.5*cos(t*.6-i*1.1),2.))*vec3(.78,.42,1.);return c;`,
    veil: .42, grain: { c: 9, f: 'ember', vx: 60, vy: -170, g: -40 },
  },
  // ПРОКЛЯТЫЙ ПРИЗРАК: серая тень бьётся за звеньями цепи
  'accursed-specter': {
    gl: `float a=fb(u*vec2(1.5,2.2)+vec2(-t*.05,sin(t*.2)*.2));vec3 c=mix(vec3(.05,.07,.1),vec3(.38,.46,.55),smoothstep(.38,.74,a)*.75);
      vec2 q=vec2(u.x-w*.5-.24*sin(t*.23),u.y-.42);c=mix(c,vec3(.5,.6,.68),smoothstep(.34,.12,length(q*vec2(1.15,.9)))*.5);
      for(int s=-1;s<2;s+=2){vec2 e=q-vec2(float(s)*.11,.02);c=mix(c,vec3(.03,.03,.07),smoothstep(.075,.035,length(e*vec2(1.2,.75))));}
      float y=.8+.03*sin(u.x*3.),x=u.x/.3,f=fract(x)-.5;vec2 r=abs(vec2(f*.3,u.y-y))-vec2(.07,.0);float d=abs(length(max(r,0.))-.07);
      c=mix(c,vec3(.06,.05,.1),smoothstep(.06,.03,d));c+=smoothstep(.035,.0,d)*vec3(.42,.36,.56);return c;`,
    veil: .46, grain: { c: 9, f: 'puff', vx: -90, vy: -130, g: -30 },
  },
  // ЩУПАЛЬЦЕ ГЛУБИН: в зелёной воде ходит толстое щупальце с присосками, сверху играет свет
  'tentacle-of-the-deeps': {
    gl: `vec3 c=mix(vec3(.04,.22,.25),vec3(.01,.06,.11),u.y);c+=smoothstep(.1,.0,abs(fb(u*vec2(1.7,1.)+t*.05)-.5))*vec3(.1,.26,.25)*(1.-u.y);
      float y=.55+.21*sin(u.x*1.9-t*.3),b=.26-.13*u.x/w,d=u.y-y;c=mix(c,mix(vec3(.05,.24,.28),vec3(.17,.5,.5),smoothstep(b,-b,d)),smoothstep(b+.03,b-.02,abs(d)));
      float k=.27,f=fract(u.x/k)-.5;float s=length(vec2(f*k,d-b*.45));c=mix(c,vec3(.72,.5,.44),smoothstep(b*.4,b*.27,s));c=mix(c,vec3(.24,.1,.12),smoothstep(b*.2,b*.1,s));return c;`,
    veil: .46, grain: { c: 9, f: 'puff', vx: 80, vy: -170, g: 300 },
  },
  // СОСУД ГЕНИЯ: янтарный дым ходит внутри, снаружи медный узор
  'bottled-respite': {
    gl: `float a=fb(u*vec2(1.3,2.)+vec2(sin(t*.1),-t*.07)*.8);vec3 c=mix(vec3(.16,.07,.02),vec3(.62,.34,.1),smoothstep(.3,.75,a));
      vec2 g=vec2(u.x/.62,u.y),p=vec2((fract(g.x)-.5)*.62,g.y-.5);float s=abs(length(p*vec2(1.,.72))-.25),k=abs(abs(p.x)+abs(p.y)*.62-.31);
      float d=min(s,k);c=mix(c,vec3(.1,.04,.02),smoothstep(.07,.03,d)*.8);c+=smoothstep(.035,.0,d)*vec3(.62,.42,.18)*(.75+.25*sin(t*.4+floor(g.x)*1.7));
      return c*(.7+.3*smoothstep(.5,.2,abs(u.y-.5)));`,
    veil: .46, grain: { c: 9, f: 'puff', vx: 30, vy: -200, g: -60 },
  },
  // ПОЛЁТ ГЕНИЯ: дымный хвост вместо ног закручен жгутом, в нём золотая нить
  'elemental-gift-flight': {
    gl: `vec3 c=mix(vec3(.02,.09,.13),vec3(.05,.19,.25),fb(u*1.3+vec2(t*.1,0.)));float b=.36*(1.-.72*u.x/w);
      for(int i=0;i<3;i++){float q=float(i),p=u.x*2.6+t*.42+q*2.094,y=.5+sin(p)*b*.7,z=.5+.5*cos(p),d=abs(u.y-y);
      c=mix(c,mix(vec3(.08,.36,.42),vec3(.4,.78,.76),z),smoothstep(b*.62,b*.12,d)*(.4+.5*z));c+=smoothstep(.05,.0,d)*z*(i==1?vec3(.7,.5,.16):vec3(.1,.2,.2));}
      return c;`,
    veil: .52, grain: { c: 9, f: 'puff', vx: -200, vy: -40, g: -20 },
  },
  // ОБЛИК УЖАСА: из могильной мглы на миг проступает череп и снова тонет
  'form-of-dread': {
    gl: `float m=fb(u*vec2(1.4,2.)+vec2(t*.04,-t*.03)),v=.55+.3*sin(t*.37);vec3 c=mix(vec3(.03,.05,.05),vec3(.2,.27,.23),smoothstep(.3,.8,m));
      vec2 p=(u-vec2(w*.5,.46))*1.05;float s=min(length(p*vec2(.95,1.1))-.33,max(abs(p.x)-.17,abs(p.y-.3)-.16));
      vec3 b=vec3(.62,.64,.54);for(int i=-1;i<2;i+=2)b=mix(vec3(.02,.06,.04)+vec3(.14,.44,.24)*smoothstep(.06,.0,length(p-vec2(float(i)*.145,.03))),b,smoothstep(.085,.115,length((p-vec2(float(i)*.145,.03))*vec2(1.,1.1))));
      b=mix(b,vec3(.03),smoothstep(.055,.03,length((p-vec2(0.,.16))*vec2(1.5,1.))));b*=1.-.6*step(.28,p.y)*smoothstep(.022,.008,abs(fract(p.x/.085)-.5)*.085);
      return mix(c,b,smoothstep(.02,-.03,s)*v);`,
    veil: .48, grain: { c: 8, f: 'puff', vx: 110, vy: 50, g: -10 },
  },
  // ПРОЕКЦИЯ ДУХА: внизу спит тело, над ним парит светлый двойник, их держит серебряная нить
  'spirit-projection': {
    gl: `vec3 c=mix(vec3(.05,.08,.11),vec3(.11,.16,.2),fb(u*1.5+vec2(t*.03,0.)));float X=w*.5+w*.2*sin(t*.17),Y=.3+.05*sin(t*.4);
      vec2 a=(u-vec2(w*.32,.86))*vec2(.55,1.6),b=(u-vec2(X,Y))*vec2(.6,1.35);c=mix(c,vec3(.16,.17,.19),smoothstep(.3,.24,length(a)));
      float k=clamp((u.y-Y)/(.86-Y),0.,1.),x=mix(X,w*.32,k)+.07*sin(k*8.-t*.7)*sin(k*3.14);c+=smoothstep(.055,.0,abs(u.x-x))*step(Y,u.y)*step(u.y,.86)*vec3(.55,.7,.72);
      float d=length(b);c+=smoothstep(.31,.2,d)*vec3(.36,.56,.52)+exp(-d*d*9.)*vec3(.1,.2,.18);return c;`,
    veil: .58, calm: true, grain: { c: 9, f: 'puff', vx: 30, vy: -160, g: -50 },
  },
};
