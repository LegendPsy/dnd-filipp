// МАТЕРИАЛЫ 4 КРУГА, первая половина (заход 2, порция 4.1): чем живёт плитка, пока заклинание действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: у смятения доски пола не сходятся, у изгнания в щели люка звёзды, у поиска клубок катит нить.
// Долгие (каменная кожа, высшая невидимость, свобода перемещения, мираж, врата) самые спокойные: на них смотрят часами.
// Быстрый (огонь) один: огненная стена.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // мятный мех чудища дышит волнами, поверх лежит венок
  'charm-monster': {
    gl: `float y=u.y+.05*sin(u.x*2.+t*.5),s=n(vec2(u.x*6.5+y*2.,y*1.8+sin(u.x*3.)*.4));
      vec3 c=mix(vec3(.02,.16,.16),vec3(.16,.52,.45),s*smoothstep(.62,.05,abs(fract(y*1.7)-.4)));
      float X=u.x*2.1+t*.03,i=floor(X),Y=.82+.09*sin(i*1.7+t*.4);vec2 p=vec2((fract(X)-.5)/2.1,u.y-Y);
      float a=atan(p.y,p.x),r=length(p)*(1.25-.3*cos(a*6.+i));vec3 f=mod(i,3.)<1.?vec3(.78,.76,.68):mod(i,3.)<2.?vec3(.75,.25,.2):vec3(.28,.4,.78);
      c=mix(c,vec3(.06,.2,.07),smoothstep(.07,.03,abs(u.y-.82-.05*sin(u.x*2.4))));c=mix(c,f,smoothstep(.16,.11,r));c=mix(c,vec3(.85,.6,.15),smoothstep(.055,.03,length(p)));
      return c;`,
    veil: .38, calm: true, grain: { c: 8, f: 'puff', vx: 80, vy: 50, g: 60 },
  },
  // пол из досок перекосило: клетки плывут и не сходятся по швам
  confusion: {
    gl: `vec2 o=vec2(w*.55,.5),p=u-o;float d=length(p),a=.8*sin(t*.08)*exp(-d*.8)+.45*sin(d*2.2-t*.08);
      p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;vec2 q=p*2.1,f=fract(q)-.5;float z=smoothstep(-.25,.25,sin(q.x*3.1416)*sin(q.y*3.1416));
      vec3 c=mix(vec3(.17,.07,.27),vec3(.48,.31,.16),z*(.7+.3*n(q*vec2(1.5,7.))));
      c*=.72+.4*smoothstep(.5,.36,max(abs(f.x),abs(f.y)));
      return c+vec3(.08,.04,.0)*exp(-d*3.);`,
    veil: .36, grain: { c: 9, f: 'shard', vx: -110, vy: 90, g: 60 },
  },
  // нити кукловода: сверху планка, она кренится, нити косит следом
  compulsion: {
    gl: `float L=.34*sin(t*.33),x=u.x-L*(1.-u.y)*.55+L*.3,k=fract(x*2.2)-.5,i=floor(x*2.2);
      vec3 c=mix(vec3(.2,.07,.16),vec3(.36,.14,.26),fb(u*1.5));
      float d=abs(k)/2.2;c=mix(c,vec3(.03,.01,.03),smoothstep(.05,.02,abs(d-.05))*.5);c=mix(c,vec3(.88,.68,.32),smoothstep(.045,.0,d));
      float b=u.y-.9-.1*L*(u.x/w-.5);c=mix(c,mix(vec3(.24,.13,.06),vec3(.62,.4,.2),smoothstep(-.09,.09,b)),smoothstep(.1,.08,abs(b)));
      c+=smoothstep(.1,.04,length(vec2(d,u.y-.13-.05*h(vec2(i,3.)))))*vec3(.8,.6,.25);
      return c;`,
    veil: .4, grain: { c: 9, f: 'dash', vx: 0, vy: 130, g: -40 },
  },
  // бычья шкура с пятнами, поверх затянутая верёвка
  'dominate-beast': {
    gl: `float b=.5+.5*sin(t*.55);vec2 q=u*vec2(1.3,1.5);float m=smoothstep(.47,.53,fb(q+3.)+.02*b),s=n(u*vec2(7.,20.)+fb(u*2.)*3.);
      vec3 c=mix(vec3(.32,.13,.07),vec3(.62,.46,.34),m)*(.72+.42*s);
      float y=u.y-.2-.24*u.x/w-.035*sin(t*.5+u.x*1.4),r=smoothstep(.085,.07,abs(y)),k=smoothstep(.1,.4,abs(fract(u.x*3.4+y*3.4)-.5));
      c=mix(c,vec3(.05,.02,.01),smoothstep(.13,.07,abs(y))*.6);c=mix(c,mix(vec3(.3,.17,.06),vec3(.8,.58,.28),k*smoothstep(-.09,.05,y)),r);
      return c;`,
    veil: .42, grain: { c: 8, f: 'dash', vx: 110, vy: 40, g: 60 },
  },
  // шёлк кокона, под ним кто-то ворочается
  polymorph: {
    gl: `vec2 o=vec2(w*(.5+.26*sin(t*.31)),.5+.2*sin(t*.47)),p=(u-o)*vec2(.9,1.3);float g=exp(-dot(p,p)*5.);
      vec2 q=u-p*g*.34;float A=abs(fract((q.x+q.y*.8)*1.9)-.5),B=abs(fract((q.x-q.y*.8)*1.9+.3)-.5),F=n(vec2((q.x+q.y)*3.,(q.x-q.y)*14.));
      vec3 c=mix(vec3(.24,.23,.27),vec3(.42,.4,.38),fb(u*2.)*.7+.3*F);c=mix(c,vec3(.14,.42,.1),g*.75);
      c=mix(c,vec3(.8,.76,.66),smoothstep(.17,.04,A)*.7);c=mix(c,vec3(.9,.87,.78),smoothstep(.15,.03,B)*.6);
      return c;`,
    veil: .5, grain: { c: 8, f: 'puff', vx: 60, vy: 60, g: 30 },
  },
  // люк: доски сошлись неплотно, в щели звёздная пустота
  banishment: {
    gl: `float x=u.x-w*.56,g=.27+.05*sin(t*.22),e=abs(x)-g;vec2 q=u*vec2(1.2,4.);
      vec3 wd=mix(vec3(.26,.14,.07),vec3(.54,.33,.17),n(vec2(u.x*2.,u.y*24.))*.7)*(1.-.55*smoothstep(.1,.02,abs(fract(u.y*3.)-.5)));
      float bar=smoothstep(.075,.06,abs(abs(u.y-.5)-.3))*step(.12,e);wd=mix(wd,vec3(.36,.38,.46),bar);
      vec2 s=u*4.6+vec2(t*.04,-t*.02),i=floor(s);float st=step(.72,h(i))*smoothstep(.3,.08,length(fract(s)-.5));
      vec3 v=mix(vec3(.05,.03,.16),vec3(.26,.14,.5),fb(u*2.6+t*.05))+st*vec3(.8,.85,1.);
      vec3 c=mix(v,wd,smoothstep(-.03,.03,e));c+=smoothstep(.1,.0,abs(e))*vec3(.16,.1,.36);
      return c;`,
    veil: .38, grain: { c: 9, f: 'shard', vx: 0, vy: -60, g: 220 },
  },
  // чешуя, которую подточило проклятие: пластинки приподняты, под ними лиловый жар
  'elemental-bane': {
    gl: `float y=u.y*2.2,K=floor(y);vec3 c=vec3(0.);
      vec3 hue=mix(vec3(.75,.27,.08),mix(vec3(.16,.46,.66),vec3(.36,.54,.12),smoothstep(.4,.9,u.x/w)),smoothstep(.0,.5,u.x/w));
      for(int j=0;j<2;j++){float k=K+float(j),x=u.x*1.9+mod(k,2.)*.5,i=floor(x),s=k-y,X=abs(fract(x)-.5),W=.56*sqrt(max(.0,1.-s*s*step(.0,s)))*(1.-.35*max(s,.0)),m=smoothstep(.0,.06,W-X);
      float z=smoothstep(.55,.85,fb(vec2(i,k)*.6+t*.05)+.12*sin(t*.4+h(vec2(i,k))*6.));
      vec3 e=hue*(.4+.75*smoothstep(-.7,.9,s))*(1.-.6*smoothstep(.12,.0,X));
      c=mix(c*(1.-.5*smoothstep(-.16,.0,W-X)),mix(e,vec3(.62,.2,.92)*(.4+.8*smoothstep(-.4,.9,s)),z*.8),m);}
      return c;`,
    veil: .4, grain: { c: 9, f: 'shard', vx: 60, vy: 60, g: 160 },
  },
  // больной свет и рёбра в нём, как на снимке
  'sickening-radiance': {
    gl: `float b=.5+.5*sin(t*.5),x=u.x-w*.56;vec3 c=mix(vec3(.08,.14,.03),vec3(.34,.5,.1),fb(u*1.3+t*.05)*.7+.5*exp(-x*x*1.2)*(.8+.2*b));
      float k=fract(u.x*1.9),y=u.y-.5,rib=smoothstep(.2,.09,abs(k-.5-.55*y*y))*smoothstep(.44,.36,abs(y))*smoothstep(1.15,.95,abs(x)),sp=smoothstep(.075,.05,abs(y))*step(.18,fract(u.x*3.8));
      c=mix(c,vec3(.86,.95,.55),max(rib*.62,sp*.66)*(.85+.15*b));
      return c;`,
    veil: .5, grain: { c: 8, f: 'puff', vx: 20, vy: 80, g: -30 },
  },
  // кислота кипит мелкой пеной и подъедает край
  'vitriolic-sphere': {
    gl: `vec3 c=mix(vec3(.06,.1,.01),vec3(.2,.32,.04),fb(u*1.1-vec2(.0,t*.05)));
      for(int j=0;j<3;j++){float s=1.5+float(j)*.9;vec2 q=u*s+float(j)*5.3-vec2(.0,t*(.045+.02*float(j))),i=floor(q),f=fract(q)-.5;f+=(vec2(h(i),h(i+7.))-.5)*.22;float R=.16+.14*h(i+3.),d=length(f);
      c+=step(.4,h(i+11.))*(smoothstep(.1,.0,abs(d-R))*vec3(.32,.46,.07)+smoothstep(R,R*.2,d)*vec3(.06,.1,.01)+smoothstep(R*.4,.0,length(f+vec2(.07,-.08)))*vec3(.16,.2,.08));}
      return c;`,
    veil: .5, grain: { c: 7, f: 'puff', vx: 30, vy: -60, g: 120 },
  },
  // лоза в палец толщиной вьётся через плитку, шипы в обе стороны
  'grasping-vine': {
    gl: `vec3 c=mix(vec3(.04,.12,.05),vec3(.14,.27,.09),fb(u*2.));
      for(int j=0;j<2;j++){float s=float(j),X=u.x*1.7+s*2.4+.12*sin(t*.4+s),y=u.y-.5-.3*sin(X)*(1.-.3*s),W=.1-.03*s,th=(1.-abs(fract(u.x*2.7+s*.4)-.5)*5.)*.2;
      float sd=mod(floor(u.x*2.7+s*.4),2.)*2.-1.;c=mix(c,vec3(.9,.86,.5),smoothstep(.0,.02,th-abs(y*sd-W))*step(.0,y*sd)*step(W*.6,y*sd));
      c=mix(c,vec3(.02,.05,.02),smoothstep(W+.05,W,abs(y))*.6);c=mix(c,mix(vec3(.12,.32,.08),vec3(.5,.82,.26),smoothstep(-W,W,y+.02*sin(u.x*9.))),smoothstep(W,W-.02,abs(y)));}
      return c;`,
    veil: .42, grain: { c: 9, f: 'pane', vx: 60, vy: 20, g: 110 },
  },
  // толща воды в шаре: светлая сеть на дне и круглый край
  'watery-sphere': {
    gl: `vec2 p=(u-vec2(w*.5,.5))*vec2(2./w,2.);float r=dot(p*vec2(1.,.72),p*vec2(1.,.72));vec2 q=u*(1.7+.5*r)+vec2(t*.07,.0);
      float a=fb(q*1.6+vec2(.0,t*.09)),k=smoothstep(.09,.0,abs(a-.5))+.5*smoothstep(.06,.0,abs(fb(q*1.9-t*.05+4.)-.46));
      vec3 c=mix(vec3(.05,.2,.34),vec3(.02,.08,.2),smoothstep(.1,1.1,r));c+=k*vec3(.2,.42,.48)*(1.1-.7*r);
      c+=smoothstep(.16,.0,abs(r-.86))*vec3(.1,.24,.32)*smoothstep(-.4,.9,p.y-p.x*.3);
      return c;`,
    veil: .44, grain: { c: 7, f: 'ember', vx: 40, vy: -30, g: 260 },
  },
  // ветер обегает шар полосами, в глубине тлеет молния
  'storm-sphere': {
    gl: `vec2 p=(u-vec2(w*.55,.5))*vec2(1.,1.15);float y=p.y*2.,z=sqrt(max(.0,1.3-dot(p,p)));float a=atan(p.x,.8+.4*z)*2.-t*.17;
      float s=smoothstep(.5,.72,n(vec2(a*1.6,y*3.4+a*.5)));
      vec3 c=mix(vec3(.06,.08,.17),vec3(.17,.22,.37),fb(vec2(a*1.2,y*1.5)));c+=s*vec3(.2,.26,.36);
      float b=abs(p.y-.22*sin(p.x*4.+1.)-.1*sin(p.x*11.));c+=smoothstep(.1,.0,b)*vec3(.4,.55,.95)*(.7+.3*sin(t*.35))*smoothstep(1.1,.3,abs(p.x));
      return c;`,
    veil: .4, calm: true, grain: { c: 8, f: 'dash', vx: 190, vy: 40, g: 0 },
  },
  // камень кусок к куску; по нему медленно ходит боковой свет
  stoneskin: {
    gl: `vec2 q=u*vec2(1.7,2.);vec2 i=floor(q),f=fract(q);float d1=9.,d2=9.,id=.0;
      for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 g=vec2(float(a),float(b)),o=vec2(h(i+g),h(i+g+17.))*.8+.1;float d=length(g+o-f);if(d<d1){d2=d1;d1=d;id=h(i+g+5.);}else if(d<d2)d2=d;}
      float e=smoothstep(.02,.13,d2-d1),lt=.5+.5*sin(id*6.283+t*.21+u.x*.7);
      vec3 c=mix(vec3(.27,.27,.32),vec3(.48,.47,.5),id*.6+.4*n(u*9.));c*=.82+.3*lt;c=mix(vec3(.05,.05,.08),c,e);
      c+=smoothstep(.13,.17,d2-d1)*smoothstep(.27,.2,d2-d1)*lt*vec3(.09,.1,.12);
      return c;`,
    veil: .42, grain: { c: 11, f: 'shard', vx: 20, vy: -20, g: 340 },
  },
  // пустой воздух: ровные полосы гнутся вокруг того, кого не видно
  'greater-invisibility': {
    gl: `vec2 o=vec2(w*(.54+.2*sin(t*.12)),.46),p=(u-o)*vec2(1.5,1.05);float d=length(p),g=smoothstep(.62,.3,d),e=smoothstep(.12,.0,abs(d-.48));
      float y=u.y+.16*g*sin(p.x*3.),l=smoothstep(.22,.05,abs(fract(y*4.)-.5));
      vec3 c=mix(vec3(.05,.08,.12),vec3(.1,.13,.2),fb(u*1.5+t*.03));c+=l*vec3(.13,.24,.32);
      c+=e*(vec3(.3,.55,.62)+vec3(.3,-.06,.18)*sin(p.x*4.+t*.2));
      return c;`,
    veil: .4, grain: { c: 9, f: 'dash', vx: 90, vy: 0, g: 0 },
  },
  // половина мех, половина кора, между ними молодые листья
  'guardian-of-nature': {
    gl: `float s=u.x/w-.52+.16*(fb(u*2.)-.5)+.03*sin(t*.3);
      vec3 fur=mix(vec3(.18,.08,.03),vec3(.7,.42,.18),n(vec2(u.x*7.+u.y*4.,u.y*3.+.2*sin(t*.4+u.x*3.))));
      float v=n(vec2(u.x*4.5+.5*n(u*2.),u.y*1.3)),cr=smoothstep(.12,.02,abs(v-.5));vec3 bark=mix(vec3(.32,.22,.14),vec3(.48,.34,.22),n(u*7.))*(1.-.65*cr);
      vec3 c=mix(fur,bark,smoothstep(-.03,.03,s));
      for(int j=0;j<5;j++){float k=float(j);vec2 q=u-vec2(w*.52+.24*sin(k*2.6),.1+k*.2);float a=k*2.2+.2*sin(t*.5+k);q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;q.x-=.16;
      float L=smoothstep(.0,.02,.1*(1.-q.x*q.x*30.)-abs(q.y));c=mix(c,mix(vec3(.16,.44,.1),vec3(.5,.8,.26),step(.0,q.y)),L);}
      return c;`,
    veil: .42, grain: { c: 8, f: 'pane', vx: 50, vy: 40, g: 80 },
  },
  // красная нить петляет по земле, по ней медленно катится клубок, рядом чужие следы
  'locate-creature': {
    gl: `vec3 c=mix(vec3(.14,.1,.11),vec3(.34,.24,.19),fb(u*2.));
      vec2 s=vec2(u.x*2.2,u.y*2.2+.4),i=floor(s),f=fract(s)-.5;f.y+=(mod(i.x,2.)-.5)*.4;float pr=min(length(f*vec2(1.,.8)),min(length(f-vec2(.16,.2)),min(length(f-vec2(.0,.27)),length(f-vec2(-.16,.2))))+.09);c=mix(c,vec3(.03,.02,.03),smoothstep(.17,.12,pr)*.6*step(i.y,1.));
      float y=.5+.27*sin(u.x*2.1+.6),d=abs(u.y-y)*.86;c=mix(c,vec3(.03,.0,.01),smoothstep(.07,.03,d)*.6);c=mix(c,vec3(.95,.2,.2),smoothstep(.06,.02,d));
      float X=w*(.5+.42*sin(t*.06)),R=length(u-vec2(X,.5+.27*sin(X*2.1+.6)));vec3 b=mix(vec3(.5,.05,.1),vec3(1.,.4,.34),smoothstep(.05,.45,abs(fract((u.x+u.y-X)*4.)-.5)));
      return mix(c,b,smoothstep(.23,.18,R));`,
    veil: .4, grain: { c: 9, f: 'dash', vx: 130, vy: 10, g: 30 },
  },
  // шов портала под тремя золотыми скобами, изнутри дышит жар
  'gate-seal': {
    gl: `float x=u.x-w*.56,z=x+.05*sin(u.y*9.)+.03*sin(u.y*23.),b=.5+.5*sin(t*.42);
      vec3 c=mix(vec3(.11,.06,.2),vec3(.26,.12,.36),fb(u*1.7));c+=exp(-abs(z)*3.4)*vec3(.4,.13,.2)*(.7+.3*b);c=mix(c,vec3(.95,.55,.28),smoothstep(.05,.015,abs(z)));
      float k=fract(u.y*3.)-.5,m=smoothstep(.44,.42,abs(x))*smoothstep(.2,.17,abs(k));vec3 g=mix(vec3(.3,.17,.05),vec3(.82,.6,.24),smoothstep(-.2,.2,k));
      g=mix(g,vec3(.2,.11,.03),smoothstep(.06,.045,length(vec2(abs(x)-.34,k/3.))));
      return mix(c,g,m);`,
    veil: .42, grain: { c: 10, f: 'shard', vx: 0, vy: 40, g: 260 },
  },
  // дюны и полоса воды, всё это дрожит тонкими слоями
  'hallucinatory-terrain': {
    gl: `float r=floor(u.y*14.),x=u.x+.035*sin(r*1.3+t*.5)+.02*sin(r*2.9-t*.37);vec3 c=mix(vec3(.4,.25,.13),vec3(.2,.13,.16),u.y);
      for(int j=0;j<3;j++){float k=float(j),f=fract(x*.55+k*.37),H=.78-k*.24+.15*(f<.7?sin(f/.7*1.57):cos((f-.7)/.3*1.57)),m=smoothstep(.0,.015,H-u.y);
      c=mix(c,mix(vec3(.78,.5,.25),vec3(.32,.18,.11),smoothstep(.0,.3,H-u.y))*(1.-.12*k),m);}
      float W=smoothstep(.0,.02,.1*(1.-pow(abs(x-w*.55)/.95,2.))-abs(u.y-.2));c=mix(c,mix(vec3(.1,.42,.58),vec3(.5,.9,.95),smoothstep(.2,.05,abs(fract(u.y*9.+.1*sin(x*5.))-.5))),W);
      return c;`,
    veil: .5, grain: { c: 7, f: 'dash', vx: 150, vy: 10, g: 40 },
  },
  // стена огня во всю плитку, у подножия раскалённая черта
  'wall-of-fire': {
    gl: `float s=n(vec2(u.x*4.2,u.y*1.6-t*1.5))*.65+n(vec2(u.x*8.,u.y*3.-t*2.3))*.35,f=s*1.25-u.y*.95+.12;
      vec3 c=mix(vec3(.09,.02,.03),vec3(.36,.07,.02),smoothstep(-.1,.2,f));c=mix(c,vec3(.7,.25,.04),smoothstep(.2,.45,f));c=mix(c,vec3(.95,.62,.2),smoothstep(.55,.85,f));
      return c+smoothstep(.07,.0,u.y)*vec3(.4,.3,.1);`,
    veil: .54, fast: true, grain: { c: 7, f: 'ember', vx: 20, vy: 160, g: -80 },
  },
  // плащ жнеца стелется дымом, из-под него зелёный свет двери, поверх лезвие косы
  'spirit-of-death': {
    gl: `float s=fb(vec2(u.x*1.5-t*.07,u.y*2.4+t*.05));vec3 c=mix(vec3(.05,.04,.1),vec3(.19,.16,.29),s);
      c+=exp(-u.y*3.6)*vec3(.06,.34,.2)*(.6+.8*fb(vec2(u.x*3.,t*.14)));
      vec2 p=u-vec2(w*.5,-.35-.02*sin(t*.4));float r=length(p),a=atan(p.x,p.y),th=.13*smoothstep(-1.1,-.2,a)*smoothstep(1.35,.4,a),b=smoothstep(th,th-.02,abs(r-1.1));
      return mix(c,mix(vec3(.3,.34,.44),vec3(.72,.78,.84),smoothstep(-.1,.1,1.1-r)),b*step(.01,th));`,
    veil: .46, grain: { c: 9, f: 'puff', vx: -50, vy: 70, g: -30 },
  },
  // четыре стихии текут вместе и не смешиваются
  'summon-elemental': {
    gl: `float q=u.x/w*4.+.9*(fb(u*1.8+t*.05)-.5)+.12*sin(u.y*5.+t*.3),i=floor(q),e=abs(fract(q)-.5);
      vec3 A=mix(vec3(.13,.2,.3),vec3(.42,.52,.64),smoothstep(.3,.0,abs(fract(u.y*3.+.25*sin(u.x*4.-t*.4))-.5)));
      vec3 E=mix(vec3(.16,.11,.07),vec3(.36,.27,.17),smoothstep(.4,.6,n(u*5.)));
      vec3 F=mix(vec3(.3,.06,.02),vec3(.8,.38,.08),smoothstep(.35,.75,n(vec2(u.x*5.,u.y*2.4-t*.24))));
      vec3 W=mix(vec3(.02,.14,.28),vec3(.16,.44,.6),smoothstep(.12,.0,abs(fb(u*2.4+t*.07)-.5)));
      vec3 c=i<1.?A:i<2.?E:i<3.?F:W;return c*(1.-.5*smoothstep(.4,.5,e));`,
    veil: .5, grain: { c: 9, f: 'ember', vx: 70, vy: 60, g: 20 },
  },
  // мутный спирт в банке, в нём глаз водит зрачком и шевелится щупальце
  'summon-aberration': {
    gl: `vec3 c=mix(vec3(.04,.14,.11),vec3(.12,.3,.22),fb(u*1.5+vec2(.0,-t*.05)));
      float y=.24+.13*sin(u.x*2.6-t*.35),W=.12*(1.-u.x/w*.75),d=abs(u.y-y);c=mix(c,mix(vec3(.3,.1,.24),vec3(.66,.32,.52),smoothstep(-W,W,u.y-y)),smoothstep(W,W-.03,d));
      c=mix(c,vec3(.8,.62,.72),smoothstep(.04,.02,length(vec2(fract(u.x*3.6)-.5,(u.y-y+W*.45)*2.6))*.4)*.5);
      vec2 p=u-vec2(w*.74,.58+.03*sin(t*.4));float r=length(p);c=mix(c,vec3(.02,.05,.05),smoothstep(.36,.3,r)*.7);c=mix(c,vec3(.7,.69,.6),smoothstep(.3,.28,r));
      vec2 q=p-vec2(.09*sin(t*.27),.04*sin(t*.4));c=mix(c,vec3(.72,.42,.1),smoothstep(.15,.13,length(q)));c=mix(c,vec3(.05,.02,.04),smoothstep(.045,.03,length(q*vec2(1.,.45))));
      return c;`,
    veil: .52, grain: { c: 9, f: 'puff', vx: 30, vy: -30, g: 160 },
  },
  // лес: стволы в два ряда, свет ходит между ними, из темноты смотрят
  'conjure-woodland-beings': {
    gl: `float l=.5+.5*sin(t*.23+u.x*.8);vec3 c=mix(vec3(.06,.2,.09),vec3(.32,.58,.2),(1.-abs(u.y-.45))*l*.7+.3*fb(u*2.));
      for(int j=0;j<2;j++){float k=float(j),X=u.x*(2.-.7*k)+k*.37+.02*sin(u.y*5.),i=floor(X),d=abs(fract(X)-.5-(h(vec2(i,k))-.5)*.4),W=.07+.05*k+.05*h(vec2(i,k+3.))+.06*smoothstep(.25,.0,u.y);
      c=mix(c,mix(vec3(.08,.07,.05),vec3(.2,.14,.08),k)*(.8+.4*n(vec2(u.x*14.,u.y*3.))),smoothstep(W,W-.03,d));}
      c=mix(c,mix(vec3(.08,.28,.07),vec3(.3,.58,.16),n(u*7.+.2*sin(t*.4))),smoothstep(.72,.8,u.y+.1*n(u*5.)));
      for(int j=0;j<3;j++){float k=float(j);vec2 p=u-vec2(w*(.36+.25*k),.38+.07*sin(k*4.));p.x=abs(p.x+.012*sin(t*.5+k*2.))-.09;c=mix(c,vec3(1.,.88,.36),smoothstep(.065,.035,length(p)));}
      return c;`,
    veil: .42, grain: { c: 8, f: 'pane', vx: 60, vy: 50, g: 50 },
  },
  // дверь приоткрыта: из щели на пол ложится полоса света, она то шире, то уже
  'dimension-door': {
    gl: `float g=.2+.05*sin(t*.2),x=u.x-w*.6;vec3 c=mix(vec3(.05,.05,.13),vec3(.11,.1,.22),fb(u*1.6));
      float ray=smoothstep(g*(.5+1.7*(1.-u.y))+.05,g*(.4+1.5*(1.-u.y)),abs(x+(1.-u.y)*.34));c+=ray*vec3(.22,.24,.4)*(1.-u.y*.5);
      vec3 in_=mix(vec3(.4,.6,.9),vec3(.85,.9,1.),fb(u*2.+t*.08));c=mix(c,in_,smoothstep(-.01,.05,g*.5-abs(x))*step(.08,u.y)*.85);
      float dx=x-g*.5,dr=smoothstep(-.02,.04,dx)*smoothstep(.65,.59,dx)*step(.08+dx*.1,u.y);vec3 wd=mix(vec3(.34,.22,.4),vec3(.54,.38,.6),n(vec2(u.x*9.,u.y*1.5)))*(1.-.5*smoothstep(.07,.03,abs(abs(dx-.31)-.2)));
      c=mix(c,wd,dr);c=mix(c,vec3(.85,.66,.3),smoothstep(.075,.05,length(vec2(dx-.12,u.y-.5))));
      return c;`,
    veil: .5, grain: { c: 9, f: 'pane', vx: -90, vy: 0, g: 0 },
  },
  // лента течёт свободно, а звенья цепи под ней разомкнуты
  'freedom-of-movement': {
    gl: `vec3 c=mix(vec3(.03,.1,.13),vec3(.08,.2,.22),fb(u*1.4));
      vec2 q=vec2(u.x*1.5,u.y-.5);float i=floor(q.x);vec2 p=vec2((fract(q.x)-.5)/1.5,q.y+.08*sin(i*2.4));float r=abs(length(p*vec2(1.,1.25))-.21),a=atan(p.y,p.x);
      float gap=smoothstep(.98,.84,cos(a-.9-i*1.9));c=mix(c,mix(vec3(.3,.34,.4),vec3(.62,.68,.76),smoothstep(-.2,.2,p.y)),smoothstep(.05,.035,r)*gap);
      float f=u.x*1.7-t*.24,y=.5+.27*sin(f),tw=cos(f*1.3+1.),W=.04+.08*abs(tw),d=abs(u.y-y);c=mix(c,vec3(.01,.05,.07),smoothstep(W+.06,W,d)*.5);
      return mix(c,mix(vec3(.1,.42,.44),vec3(.42,.76,.7),smoothstep(-1.,1.,tw)),smoothstep(W,W-.03,d));`,
    veil: .52, grain: { c: 8, f: 'dash', vx: 150, vy: 30, g: 0 },
  },
};
