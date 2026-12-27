// МАТЕРИАЛЫ ПЕРВОГО КРУГА (заход 1, порция 3.2): чем живёт плитка, пока заклинание действует. Как писать: ../glass-mats.js.
// Рисунок отвечает на вопрос «чем герой это делает»: у очарования кружит медальон, у дружбы со зверем гладят шерсть.
// Быстрых (штрихи, молния) два: поспешное отступление и ведьмин снаряд.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // колючие плети переплелись и медленно затягиваются
  entangle: {
    gl: `vec3 c=mix(vec3(.05,.07,.03),vec3(.1,.14,.05),fb(u*2.4));
      for(int i=0;i<4;i++){float q=float(i),s=mod(q,2.)*2.-1.,y=.5+s*(.3+.03*sin(t*.5+q))*sin(u.x*(1.5+q*.33)+q*1.7+t*.07*s);
      float d=abs(u.y-y),a=fract(u.x*1.7+q*.3)-.5,th=smoothstep(.17-abs(a)*.62,.05,d)*step(abs(a),.2);
      c=mix(c,vec3(.03,.04,.02),smoothstep(.17,.1,d)*.8);c=mix(c,vec3(.2,.36,.1)+.1*q*vec3(.3,.4,.1),max(smoothstep(.095,.05,d),th*.8));c+=smoothstep(.04,.0,abs(d-.02))*vec3(.1,.16,.05);}
      return c;`,
    veil: .42, grain: { c: 7, f: 'dash', vx: 150, vy: -30, g: 210 },
  },
  // шестиугольный узел сглаза: рёбра одно за другим стягиваются к середине
  hex: {
    gl: `vec2 p=vec2(u.x-w*.5,u.y-.5);float a=.16*sin(t*.13);p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
      float d=hexd(p),k=fract(d*2.1+t*.07),e=smoothstep(.2,.03,abs(k-.5)*(.6+d*.4));
      vec3 c=mix(vec3(.06,.02,.09),vec3(.17,.05,.23),fb(u*1.8+vec2(t*.04,0.)));
      c+=e*vec3(.5,.16,.56)*(.35+.4*smoothstep(1.6,.1,d));
      c+=smoothstep(.2,.02,d)*vec3(.55,.2,.5)*(.6+.3*sin(t*.8));
      return c;`,
    veil: .4, grain: { c: 9, f: 'hex', vx: -120, vy: -60, g: 60 },
  },
  // след зверя: отпечатки лап загораются один за другим и ведут дальше
  'hunters-mark': {
    gl: `vec3 c=mix(vec3(.07,.06,.03),vec3(.15,.12,.05),fb(u*vec2(1.6,3.)));
      float x=u.x/.78,i=floor(x),s=mod(i,2.)*2.-1.;vec2 p=vec2((fract(x)-.5)*.78,u.y-.5-s*.17);
      float d=smoothstep(.115,.07,length(p*vec2(1.,1.15)));
      for(int j=0;j<4;j++){float a=(float(j)-1.5)*.62;d=max(d,smoothstep(.062,.03,length(p-vec2(cos(a),sin(a))*.19)));}
      float g=.5+.5*cos(t*.55-i*1.05);
      c=mix(c,vec3(.04,.035,.02),d*.7);c+=d*(.14+.86*g*g)*vec3(.78,.5,.1);
      return c;`,
    veil: .44, grain: { c: 7, f: 'ember', vx: 230, vy: -40, g: 60 },
  },
  // кольцо внимания расходится и подсвечивает спрятанные крупицы, у каждой школы свой цвет
  'detect-magic': {
    gl: `float d=length(u-vec2(w*.5,.5)),k=fract(t*.055)*(w*.62+.5);
      vec3 c=mix(vec3(.02,.06,.13),vec3(.04,.12,.22),fb(u*1.5));
      vec2 g=u*2.6,i=floor(g),o=vec2(h(i),h(i+3.7))*.5+.25;float s=smoothstep(.27,.05,length(fract(g)-o))*step(.38,h(i+9.1));
      float L=exp(-abs(length((i+o)/2.6-vec2(w*.5,.5))-k)*2.2);
      c+=s*(.12+.8*L)*(.5+.5*cos(h(i+5.)*6.28+vec3(0.,2.1,4.2)));
      c+=exp(-abs(d-k)*5.)*vec3(.1,.26,.4);
      return c;`,
    veil: .42, grain: { c: 8, f: 'puff', vx: 170, vy: -80, g: -20 },
  },
  // плотные валы тумана идут в несколько слоёв
  'fog-cloud': {
    gl: `float a=fb(u*vec2(.9,1.7)+vec2(t*.05,0.)),b=fb(u*vec2(1.7,2.6)+vec2(-t*.036,a*1.5+4.));
      vec3 c=mix(vec3(.14,.17,.2),vec3(.5,.55,.6),smoothstep(.25,.75,a*.6+b*.5));
      return c*(.72+.28*u.y);`,
    veil: .58, grain: { c: 10, f: 'puff', vx: 90, vy: -20, g: -8 },
  },
  // земля летит из-под ног: уголки бегут назад
  'expeditious-retreat': {
    gl: `float y=abs(u.y-.5),x=u.x*1.15+y*1.25+t*.85,i=floor(x),f=fract(x);
      vec3 c=mix(vec3(.08,.06,.03),vec3(.17,.12,.05),n(vec2(u.x*2.+t*1.6,u.y*7.)));
      c+=smoothstep(.0,.42,f)*smoothstep(.62,.5,f)*(.4+.6*h(vec2(i,2.)))*smoothstep(.52,.12,y)*vec3(.62,.44,.16);
      return c;`,
    veil: .44, fast: true, grain: { c: 7, f: 'dash', vx: -260, vy: -30, g: 80 },
  },
  // мираж: далёкие горы стоят в мареве вверх ногами над самими собой
  'silent-image': {
    gl: `float z=sin(u.y*11.+t*.6)*.05*(1.-abs(u.y-.5)*1.6),x=u.x+z,m=.1+.2*abs(fract(x*.62)-.5)*2.+.13*abs(fract(x*1.7+.3)-.5)*2.;
      float v=abs(u.y-.46),up=smoothstep(.03,-.03,v-m),edge=smoothstep(.07,.0,abs(v-m));
      vec3 c=mix(vec3(.72,.4,.4),vec3(.16,.2,.46),smoothstep(.0,.55,v));
      c=mix(c,mix(vec3(.1,.07,.24),vec3(.24,.14,.36),step(u.y,.46)),up*.92);c+=edge*vec3(.36,.24,.34)*(.6+.25*sin(t*.7+u.x*2.))*(u.y>.46?1.:.5);
      return c;`,
    veil: .4, grain: { c: 9, f: 'pane', vx: 120, vy: -30, g: -10 },
  },
  // контур, который нельзя спрятать: холодный огонь трёх цветов лижет края изнутри
  'faerie-fire': {
    gl: `float e=min(min(u.x,w-u.x),min(u.y,1.-u.y)),f=fb(vec2(u.x*2.2,u.y*2.2-t*.16)),k=smoothstep(.5,.0,e+f*.42-.1);
      float q=.5+.5*sin(u.x*1.2+t*.22),r=.5+.5*sin(u.y*2.-u.x*.6-t*.17);
      vec3 a=mix(mix(vec3(.2,.34,.95),vec3(.62,.2,.9),q),vec3(.18,.8,.5),r*.55);
      vec3 c=vec3(.05,.03,.1)+a*k*.85+smoothstep(.06,.0,abs(e+f*.3-.2))*a*.3;
      return c;`,
    veil: .44, grain: { c: 7, f: 'ember', vx: 60, vy: 130, g: -60 },
  },
  // тяжесть на душе: чёрные потёки сползают сверху и давят
  bane: {
    gl: `vec3 c=mix(vec3(.2,.04,.06),vec3(.3,.09,.07),fb(u*2.1-vec2(0.,t*.03)));
      float x=u.x*3.1,i=floor(x),L=.38+.42*h(vec2(i,3.))+.08*sin(t*.35+i*2.),f=abs(fract(x)-.5);
      float d=smoothstep(.4,.24,f+smoothstep(1.-L+.1,1.-L-.16,u.y)*.5),top=smoothstep(.74,.92,u.y+.06*sin(u.x*4.));
      c=mix(c,vec3(.035,.015,.03),max(d*step(1.-L-.2,u.y),top)*.94);
      c+=smoothstep(.09,.0,length(vec2((fract(x)-.5)/3.1,u.y-(1.-L)))-.03)*vec3(.3,.05,.1);
      return c;`,
    veil: .36, grain: { c: 8, f: 'shard', vx: 60, vy: 40, g: 340 },
  },
  // черта из соли и света: за ней ходят тени и упираются
  'protection-from-evil-and-good': {
    gl: `vec2 p=(u-vec2(w*.5,.5))*vec2(1./(w*.44),2.35);float d=length(p),a=atan(p.y,p.x);
      float s=fb(vec2(a*1.6+t*.06,d*2.2-t*.05));vec3 c=mix(vec3(.3,.22,.1),vec3(.42,.33,.17),smoothstep(1.,.0,d));
      c=mix(c,mix(vec3(.05,.02,.07),vec3(.2,.07,.16),s),smoothstep(.98,1.1,d+.1*(s-.5)));
      c+=smoothstep(.12,.0,abs(d-1.))*(.5+.2*sin(t*.7+a*2.))*vec3(.9,.78,.45);
      c+=smoothstep(.05,.0,abs(d-.78))*step(.45,fract(a*2.5465+t*.015))*vec3(.36,.29,.14);
      return c;`,
    veil: .44, grain: { c: 7, f: 'ember', vx: 90, vy: -110, g: 160 },
  },
  // знамя на ветру: складки шёлка, золотая кайма
  heroism: {
    gl: `float z=u.x*1.9-t*.42+.5*sin(u.y*1.6),f=.5+.5*sin(z)*(.8+.2*sin(z*.5+1.)),y=u.y+.045*sin(z+.8);
      vec3 c=mix(vec3(.24,.03,.05),vec3(.6,.13,.11),f);
      float k=smoothstep(.05,.02,abs(abs(y-.5)-.34));c=mix(c,mix(vec3(.4,.24,.06),vec3(.86,.62,.24),f),k);
      vec2 q=vec2(fract(u.x*.8)-.5,(y-.5)*.8);float r=length(q),s=smoothstep(.03,.0,r-.13-.05*cos(atan(q.y,q.x)*8.));
      c=mix(c,mix(vec3(.38,.22,.06),vec3(.8,.56,.2),f),s*.85);
      return c;`,
    veil: .5, grain: { c: 8, f: 'pane', vx: 200, vy: -70, g: 120 },
  },
  // медальон кружит: золотая спираль затягивает взгляд
  'charm-person': {
    gl: `vec2 p=u-vec2(w*.5+.2*sin(t*.5),.5);float d=length(p),a=atan(p.y,p.x),k=.5+.5*sin(a+log(d+.05)*5.2-t*.62);
      vec3 c=mix(vec3(.2,.04,.12),vec3(.62,.3,.24),smoothstep(.3,.8,k)*smoothstep(2.6,.2,d));
      c+=smoothstep(.16,.08,d)*vec3(.5,.36,.14);
      return c;`,
    veil: .46, grain: { c: 7, f: 'puff', vx: -130, vy: -60, g: -20 },
  },
  // четыре стихии стянуты к середине и не смешиваются
  'absorb-elements': {
    gl: `vec2 p=u-vec2(w*.5,.5);float d=length(p),a=atan(p.y,p.x)/6.2832+.5+d*.13-t*.018,k=fract(a)*4.,i=floor(k),f=fract(k),m=fb(vec2(d*2.4+t*.16,i*7.+f*2.));
      vec3 A=i<1.?vec3(.85,.3,.07):i<2.?vec3(.34,.62,.85):i<3.?vec3(.45,.7,.12):vec3(.42,.34,.95);
      vec3 c=A*(.18+.72*smoothstep(.25,.7,m))*smoothstep(.0,.2,f)*smoothstep(1.,.8,f)+vec3(.05,.04,.07);
      c+=exp(-d*6.)*vec3(.5,.46,.4);
      return c;`,
    veil: .46, grain: { c: 8, f: 'ember', vx: 0, vy: 90, g: 30 },
  },
  // строки чужих знаков; по ним, как палец, идёт понимание
  'comprehend-languages': {
    gl: `vec2 g=vec2(u.x*3.6,u.y*3.),i=floor(g),f=fract(g)-.5;float r=h(i),q=h(i+4.3);
      float a=smoothstep(.1,.03,abs(f.x-(r-.5)*.4))*step(abs(f.y),.34),b=smoothstep(.1,.03,abs(f.y-(q-.5)*.5))*step(abs(f.x),.3),d=smoothstep(.11,.04,abs(f.x+f.y*(r>.5?1.:-1.)))*step(max(abs(f.x),abs(f.y)),.31);
      float s=max(r>.35?a:0.,max(b,q>.55?d:0.)),x=mod(t*.16,w+2.)-1.,L=exp(-abs(u.x-x)*1.5);
      vec3 c=mix(vec3(.1,.08,.06),vec3(.17,.14,.1),fb(u*2.));
      c+=s*mix(vec3(.12,.14,.17),vec3(.85,.66,.32),L)+L*vec3(.07,.05,.02);
      return c;`,
    veil: .42, grain: { c: 8, f: 'dash', vx: 170, vy: -50, g: 40 },
  },
  // дуги прыжков, каждая следующая выше и дальше
  jump: {
    gl: `vec3 c=mix(vec3(.05,.12,.04),vec3(.14,.26,.08),u.y*.6+.4*fb(u*2.));
      for(int i=0;i<3;i++){float q=float(i),W=1.05+q*.5,x=(u.x+q*.37)/W,f=fract(x),y=.12+(.4+q*.2)*4.*f*(1.-f);
      c+=smoothstep(.075,.01,abs(u.y-y)*.6)*(.15+.06*q)*vec3(.5,.8,.24);
      float k=fract(t*.1+q*.31),X=k,Y=.12+(.4+q*.2)*4.*X*(1.-X);c+=smoothstep(.2,.0,length(vec2((f-X)*W,u.y-Y)))*vec3(.5,.6,.2)*.45;}
      return c;`,
    veil: .44, grain: { c: 7, f: 'puff', vx: 110, vy: -190, g: 420 },
  },
  // тёплая шерсть: её медленно гладят, и ворс ложится за рукой
  'animal-friendship': {
    gl: `float x=mod(t*.17,w+1.6)-.8,L=exp(-pow((u.x-x)*1.5,2.)),s=.55*L*(u.x-x);
      vec2 p=vec2(u.x*9.+(u.y+s)*(3.5+3.*L)+fb(u*2.)*2.,u.y*1.7);float a=n(p),b=n(p*vec2(2.1,1.5)+7.);
      vec3 c=mix(vec3(.2,.09,.04),vec3(.6,.32,.13),smoothstep(.2,.85,a*.65+b*.4));
      c=mix(c,c*1.35+vec3(.05,.03,.01),L);c=mix(c,vec3(.62,.5,.36)*(.6+.4*a),smoothstep(.3,.0,u.y+.1*b)*.6);
      return c;`,
    veil: .5, grain: { c: 7, f: 'dash', vx: 130, vy: -40, g: 130 },
  },
  // запись птичьего голоса: трели бегут строкой, в паузах тишина
  'speak-with-animals': {
    gl: `vec3 c=mix(vec3(.03,.1,.09),vec3(.06,.19,.14),fb(u*1.5));
      for(int i=0;i<2;i++){float q=float(i),x=u.x*(1.+q*.25)+t*.13*(1.-q*2.)+q*4.,e=smoothstep(.15,.5,sin(x*2.1))*(.6+.4*sin(x*.7+q)),y=.5+(q-.5)*.3+e*.2*sin(x*17.);
      float d=abs(u.y-y);c+=(smoothstep(.09,.01,d)*.55+smoothstep(.3,.0,d)*.14)*mix(vec3(.9,.72,.28),vec3(.4,.9,.55),q);}
      return c;`,
    veil: .44, grain: { c: 7, f: 'dash', vx: 190, vy: -110, g: 20 },
  },
  // дорога: холмы плывут мимо, ближние быстрее дальних
  longstrider: {
    gl: `vec3 c=mix(vec3(.82,.5,.24),vec3(.16,.3,.5),smoothstep(.45,1.,u.y));
      c+=smoothstep(.2,.12,length(u-vec2(w*.74,.72)))*vec3(.2,.2,.1);
      for(int i=0;i<3;i++){float q=float(i),x=u.x*(.7+q*.18)+t*(.03+.035*q)+q*9.,y=.68-q*.22+.13*sin(x*2.2)+.06*sin(x*4.7+q);
      c=mix(c,q<1.?vec3(.2,.34,.42):q<2.?vec3(.13,.28,.2):vec3(.05,.12,.06),smoothstep(.02,-.02,u.y-y));c+=smoothstep(.04,.0,abs(u.y-y))*vec3(.12,.12,.05);}
      return c;`,
    veil: .42, grain: { c: 7, f: 'puff', vx: 260, vy: -20, g: 30 },
  },
  // ромбы арлекина: один за другим меняют цвет, а швы остаются
  'disguise-self': {
    gl: `vec2 g=vec2(u.x*1.5+u.y*1.1,u.x*1.5-u.y*1.1),i=floor(g),f=abs(fract(g)-.5);float r=h(i),k=.5+.5*sin(t*.45+r*6.28),e=smoothstep(.43,.5,max(f.x,f.y));
      vec3 a=mix(vec3(.42,.08,.16),vec3(.08,.3,.36),step(.5,fract((i.x+i.y)*.5))),b=mix(vec3(.5,.36,.1),vec3(.24,.12,.44),step(.5,r));
      vec3 c=mix(a,b,smoothstep(.25,.75,k))*(.8+.2*fb(u*4.));
      return mix(c,vec3(.62,.5,.3),e*.6);`,
    veil: .48, grain: { c: 9, f: 'pane', vx: 180, vy: -40, g: 150 },
  },
  // перья опускаются, качаясь
  'feather-fall': {
    gl: `vec3 c=mix(vec3(.14,.24,.38),vec3(.05,.1,.22),u.y);c+=.07*fb(u*1.6+vec2(0.,t*.05));
      for(int i=0;i<5;i++){float q=float(i),y=1.4-mod(t*.05*(1.+.2*mod(q,3.))+q*.39,1.8),s=sin(t*.45+q*2.);
      vec2 p=u-vec2(w*(.1+.2*q)+.12*s,y);float a=.4*s+.35;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;p.y+=p.x*p.x*.4;
      float d=abs(p.y)-.19*sqrt(max(0.,1.-pow(p.x/.44,2.))),m=smoothstep(.02,-.04,d)*step(abs(p.x),.44);
      c=mix(c,vec3(.68,.78,.88)*(.72+.28*smoothstep(.2,-.05,d+.1)),m*.85);c=mix(c,vec3(.2,.3,.42),smoothstep(.035,.0,abs(p.y))*m*.8);}
      return c;`,
    veil: .46, grain: { c: 9, f: 'dash', vx: 60, vy: -30, g: 26 },
  },
  // дюны под луной: дышат, и песок стекает с гребней
  sleep: {
    gl: `vec3 c=mix(vec3(.1,.09,.2),vec3(.03,.04,.13),u.y);c+=smoothstep(.17,.12,length(u-vec2(w*.8,.76)))*smoothstep(.1,.16,length(u-vec2(w*.8+.07,.8)))*vec3(.5,.48,.4);
      for(int i=0;i<3;i++){float q=float(i),B=.03*sin(t*.62+q*.7),y=.62-q*.2+B+.13*sin(u.x*(1.1+q*.25)+q*2.4),d=y-u.y;
      float s=.5+.5*sin((d*9.+u.x*1.2)*3.-t*.25);c=mix(c,mix(vec3(.42,.32,.24),vec3(.13,.1,.19),clamp(d*2.8,0.,1.))*(.86+.14*s),smoothstep(.0,.03,d));}
      return c;`,
    veil: .46, grain: { c: 5, f: 'puff', vx: 90, vy: -10, g: 190 },
  },
  // дуга держится между двумя краями и каждый миг ложится иначе
  'witch-bolt': {
    gl: `vec3 c=mix(vec3(.03,.03,.12),vec3(.07,.09,.24),fb(u*2.+t*.1));
      for(int i=0;i<3;i++){float q=float(i),T=t*(1.5+q*.6),m=smoothstep(.0,.5,u.x)*smoothstep(w,w-.5,u.x);
      float y=.5+m*((fb(vec2(u.x*1.5+q*5.,T))-.47)*1.1+(n(vec2(u.x*6.,T*1.6+q))-.5)*.2),d=abs(u.y-y);
      c+=(smoothstep(.055,.0,d)*.75+smoothstep(.32,.0,d)*.2)*(1.-q*.3)*vec3(.42,.6,1.);}
      return c;`,
    veil: .46, fast: true, grain: { c: 6, f: 'ember', vx: 280, vy: -60, g: 60 },
  },
  // кто-то прошёл: чистый пол в шашку, и по нему скользит линза, под которой доски гнутся
  'unseen-servant': {
    gl: `vec2 o=vec2(w*.5+(w*.5-.35)*sin(t*.14),.5+.1*sin(t*.3)),p=u-o;float d=length(p),k=smoothstep(.46,.0,d);
      vec2 v=o+p*(1.-.5*k),g=vec2((v.x-w*.5)/(1.25-v.y*.55)*3.,3.4/(1.35-v.y));float q=mod(floor(g.x)+floor(g.y),2.);
      vec3 c=mix(vec3(.12,.12,.16),vec3(.3,.31,.36),q)*(.75+.25*(1.-v.y));
      c+=smoothstep(.1,.0,abs(d-.4))*vec3(.11,.15,.18)+k*vec3(.04,.06,.08);
      return c;`,
    veil: .44, grain: { c: 8, f: 'pane', vx: 150, vy: -20, g: 60 },
  },
  // спелые ягоды среди листьев, в каждой по капле света
  goodberry: {
    gl: `vec3 c=mix(vec3(.04,.1,.04),vec3(.12,.24,.08),fb(u*3.));
      for(int i=0;i<8;i++){float q=float(i);vec2 o=vec2(w*(q+.5)/8.+.03*sin(t*.5+q),.5+.24*sin(q*2.3)+.025*sin(t*.63+q*1.7)),p=u-o;float d=length(p),R=.19+.04*sin(q*5.);
      c=mix(c,vec3(.03,.05,.02),smoothstep(R+.05,R,d)*.7);c=mix(c,mix(vec3(.3,.02,.07),vec3(.66,.1,.15),smoothstep(R,-.08,length(p-vec2(-.04,.06)))),smoothstep(R,R-.03,d));
      c+=smoothstep(.06,.0,length(p-vec2(-.06,.08)))*(.35+.15*sin(t*.7+q))*vec3(1.,.8,.7);}
      return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: 120, vy: -80, g: 380 },
  },
  // пять красок веером из одного угла, переливаются друг в друга на границах
  'color-spray': {
    gl: `vec2 p=u-vec2(-.25,-.1);float d=length(p),a=atan(p.y,p.x)/1.05*5.+.25*sin(t*.3+d*1.4),i=clamp(floor(a),0.,4.),f=fract(a);
      vec3 A=i<1.?vec3(.7,.14,.12):i<2.?vec3(.72,.5,.08):i<3.?vec3(.12,.5,.22):i<4.?vec3(.12,.3,.72):vec3(.5,.14,.62);
      vec3 c=A*(.5+.5*smoothstep(.0,.2,f)*smoothstep(1.,.8,f))*(.62+.38*fb(vec2(d*3.-t*.18,a*3.)));
      return c+exp(-d*2.4)*.35;`,
    veil: .5, grain: { c: 6, f: 'ember', vx: 270, vy: -130, g: 120 },
  },
  // чужая кровь в жилах: по бледной плоти ходят тёмные вены и медленно бьётся пульс
  'false-life': {
    gl: `float B=pow(.5+.5*sin(t*.8),3.),a=fb(u*1.4+vec2(3.,0.));
      vec3 c=mix(vec3(.1,.05,.13),vec3(.2,.11,.22),a)+.05*B*exp(-length(u-vec2(w*.5,.5))*1.2);
      for(int i=0;i<4;i++){float q=float(i),s=mod(q,2.)*2.-1.,y=.5+s*(.06+.1*q)+.3*(fb(vec2(u.x*1.1+q*4.,q))-.47)+.05*sin(u.x*7.+q*2.),d=abs(u.y-y);
      float b=abs(u.y-y-s*(fract(u.x*.8+q*.3)-.3)*.7),k=step(.3,fract(u.x*.8+q*.3))*smoothstep(1.,.6,fract(u.x*.8+q*.3));
      float g=smoothstep(.06,.0,d)+smoothstep(.045,.0,b)*k*.7,W=.5+.5*sin(u.x*2.-t*.8);c+=g*(.3+.35*W*B)*vec3(.6,.95,.45)+smoothstep(.17,.0,d)*.06*vec3(.6,.9,.5);}
      return c;`,
    veil: .44, grain: { c: 7, f: 'puff', vx: -90, vy: 60, g: 20 },
  },
  // варево кипит: пузыри поднимаются, натягиваются и лопаются у края
  'tashas-caustic-brew': {
    gl: `float y=.72+.05*sin(u.x*2.4+t*.4);vec3 c=mix(vec3(.1,.17,.02),vec3(.36,.5,.07),clamp(u.y/y,0.,1.)*(.5+.5*fb(u*2.+vec2(0.,-t*.08))));
      for(int i=0;i<8;i++){float q=float(i),k=fract(t*.07*(1.+.25*mod(q,3.))+q*.379),R=.05+.12*k;vec2 p=u-vec2(w*(fract(q*.618)+.02*sin(t*.6+q)),k*y);float d=length(p),o=smoothstep(.0,.15,k)*smoothstep(1.,.85,k);
      c+=o*(smoothstep(.03,.0,abs(d-R))*.4+smoothstep(R,.0,d)*.12+smoothstep(.04,.0,length(p-vec2(-R*.4,R*.4)))*.3)*vec3(.8,1.,.35);}
      c=mix(c,vec3(.05,.07,.03),smoothstep(-.02,.03,u.y-y)*.85);c+=smoothstep(.04,.0,abs(u.y-y))*vec3(.4,.5,.12);
      return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: 60, vy: 20, g: 420 },
  },
  // толстый лёд: грани, внутренние трещины и холодный свет в глубине
  'armor-of-agathys': {
    gl: `vec2 g=u*1.9,i=floor(g),f=fract(g);float a=9.,b=9.;vec2 m;
      for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 o=vec2(float(x),float(y)),r=o+vec2(h(i+o),h(i+o+5.3))-f;float d=dot(r,r);if(d<a){b=a;a=d;m=i+o;}else if(d<b)b=d;}
      float e=sqrt(b)-sqrt(a),k=h(m+2.),L=.5+.5*sin(t*.42+k*6.28);
      vec3 c=mix(vec3(.05,.13,.24),vec3(.24,.42,.58),k*.5+.4*L*k+.15*u.y);
      c+=smoothstep(.09,.0,e)*vec3(.34,.46,.52)+smoothstep(.3,.0,e)*vec3(.05,.08,.1);
      return c;`,
    veil: .46, grain: { c: 9, f: 'shard', vx: 150, vy: -80, g: 360 },
  },
};
