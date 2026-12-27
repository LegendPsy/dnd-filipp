// МАТЕРИАЛЫ ВТОРОГО КРУГА, ПЕРВАЯ ТРЕТЬ (заход 2, порция 3.11): чем живёт плитка, пока заклинание действует. Как писать: ../glass-mats.js.
// Плитка держит то же вещество, что показала сцена (spells2a.js): в пузыре вода и воздух, в «Тьме» догорает фитиль. Быстрых два: оба ветра.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // тело схвачено: широкие обручи загустевшего воздуха врезались и дрожат от натуги, между ними плоть выпирает
  'hold-person': {
    gl: `float x=u.x*1.55+.05*sin(t*.7),i=floor(x),f=fract(x)-.5,b=.5+.5*sin(t*.55+i*1.9),y=u.y-.5,g=.17+.025*b;
      float a=abs(f+.09*sin(y*3.+i*2.)),o=smoothstep(g+.03,g-.03,a),r=sqrt(max(0.,1.-pow((abs(f)-.5)*2.6,2.)))*sqrt(max(0.,1.-3.2*y*y));
      vec3 c=mix(vec3(.05,.05,.09),vec3(.3,.27,.36),r*(.7+.3*fb(u*3.)));
      c=mix(c,mix(vec3(.3,.42,.6),vec3(.66,.8,.94),smoothstep(g,.0,a)*(.45+.25*b)+.22*(1.-u.y)),o*.9);
      c*=1.-.55*smoothstep(.09,.0,abs(a-g-.05));
      return c;`,
    veil: .46, grain: { c: 9, f: 'pane', vx: 40, vy: -20, g: 240 },
  },
  // никого нет, но воздух гнётся: сетка пола выпукла там, где стоит невидимый, и по его краю бежит радуга
  invisibility: {
    gl: `vec2 o=vec2(w*.5+.12*sin(t*.31),.42),p=(u-o)*vec2(1.5,1.);float b=length(p*vec2(1.,.82))-.36,h1=length(p-vec2(0.,.42))-.15,d=min(b,h1),k=smoothstep(.12,-.2,d);
      vec2 v=u-(u-o)*k*.55;float l=smoothstep(.07,.0,abs(fract(v.x*2.2+v.y*.8)-.5)*.45)+smoothstep(.07,.0,abs(fract(v.y*2.2-v.x*.35)-.5)*.45);
      vec3 c=mix(vec3(.07,.1,.13),vec3(.16,.22,.26),u.y)+l*vec3(.09,.15,.18);
      float e=smoothstep(.09,.0,abs(d));c+=e*(.24+.2*cos(vec3(0.,2.1,4.2)+u.x*3.+u.y*2.+t*.4));
      return c+k*vec3(.02,.05,.06);`,
    veil: .42, grain: { c: 10, f: 'pane', vx: 90, vy: -30, g: -30 },
  },
  // внутри пузыря воздух, снаружи толща воды: стенка дышит, мимо уходят вверх мелкие пузырьки
  'air-bubble': {
    gl: `vec2 p=u-vec2(w*.5,.5);p.x*=.52+.015*sin(t*.6);p.y*=.98-.02*sin(t*.6);float d=length(p)-.42-.012*sin(atan(p.y,p.x)*3.+t*.5);
      float s=fb(vec2(u.x*1.3+u.y*.7,t*.09)+fb(u*2.));vec3 c=mix(vec3(.02,.12,.2),vec3(.06,.36,.44),u.y*.6+.55*smoothstep(.4,.75,s));
      for(int i=0;i<5;i++){float q=float(i),k=fract(t*.055*(1.+.2*q)+q*.37);vec2 b=u-vec2(w*fract(q*.618+.08)+.03*sin(t+q*2.),k*1.3-.15);c+=smoothstep(.03,.0,abs(length(b)-.05-.012*q))*vec3(.3,.5,.52);}
      c=mix(c,vec3(.34,.5,.56)+.1*u.y,smoothstep(.02,-.03,d)*.62);
      c+=smoothstep(.055,.0,abs(d))*vec3(.45,.62,.64)+smoothstep(.13,.02,length((p-vec2(-.2,.22))*vec2(.7,1.6)))*.3*step(d,0.);
      return c;`,
    veil: .5, grain: { c: 8, f: 'puff', vx: 10, vy: 120, g: -160 },
  },
  // клинки ходят по кругу, лезвия поворачиваются плашмя и ловят свет
  'cloud-of-daggers': {
    gl: `vec3 c=mix(vec3(.05,.05,.09),vec3(.13,.12,.2),fb(u*1.8+vec2(t*.05,0.)));
      for(int i=0;i<7;i++){float q=float(i),a=q*.8976+t*.075,z=.5+.5*sin(a);vec2 o=vec2(w*.5+cos(a)*w*.4,.5+sin(a)*.27),p=u-o;float r=-.5*cos(a)+1.57*step(.5,fract(q*.5))+.9;
      p=mat2(cos(r),-sin(r),sin(r),cos(r))*p;float L=.4,b=.085*(1.-.35*z)*smoothstep(L,L*.35,p.x)*step(-.2,p.x),m=smoothstep(.03,-.03,abs(p.y)-b);
      vec3 k=mix(vec3(.36,.42,.54),vec3(.86,.92,1.),step(0.,p.y)*(.4+.5*smoothstep(.3,1.,sin(a*2.+q))));c=mix(c,k*(1.-.45*z),m);
      float H=smoothstep(.035,-.025,max(abs(p.x+.22)-.03,abs(p.y)-.13)),G=smoothstep(.035,-.025,max(abs(p.x+.32)-.09,abs(p.y)-.035));c=mix(c,vec3(.6,.42,.16)*(1.-.4*z),max(H,G));}
      return c;`,
    veil: .48, grain: { c: 9, f: 'shard', vx: 230, vy: -60, g: 180 },
  },
  // венец из железных шипов ржавым кругом сидит на голове, под ним горят чужие глаза
  'crown-of-madness': {
    gl: `float x=(u.x-w*.5)*1.9+.12*sin(t*.4),i=floor(x+.5),f=abs(fract(x+.5)-.5),R=.62-.035*x*x;
      vec3 c=mix(vec3(.1,.02,.05),vec3(.26,.05,.09),fb(u*2.+vec2(0.,t*.06)));
      for(int s=0;s<2;s++){vec2 e=u-vec2(w*.5+(float(s)-.5)*.62,.3);e.y+=(float(s)-.5)*e.x*.9;float g=length(e*vec2(1.,2.));c+=(smoothstep(.17,.09,g)+exp(-g*5.)*.7)*(.55+.2*sin(t*.8))*vec3(1.,.36,.14);}
      float T=.26*(1.-f*2.4)*(.7+.6*h(vec2(i,4.))),B=smoothstep(.02,-.02,abs(u.y-R)-.07),S=smoothstep(.02,-.02,f*.5-.14*(1.-(u.y-R)/max(T*1.4,.05)))*step(R,u.y)*step(u.y,R+T*1.4);
      vec3 k=mix(vec3(.13,.09,.09),vec3(.6,.5,.44),smoothstep(-.08,.09,u.y-R)*.6+.35*fb(u*6.));k=mix(k,vec3(.42,.17,.07),smoothstep(.5,.7,fb(u*4.+3.))*.7);
      return mix(c,k,max(B,S));`,
    veil: .46, grain: { c: 8, f: 'shard', vx: 60, vy: 60, g: 360 },
  },
  // кошачий глаз: зелёная радужка с прожилками, щель зрачка дышит
  darkvision: {
    gl: `vec2 p=u-vec2(w*.5+.1*sin(t*.23),.5);float d=length(p*vec2(.62,.9)),a=atan(p.y,p.x*.7),k=.16+.07*sin(t*.42);
      float f=n(vec2(a*7.,d*3.)),g=n(vec2(a*16.+4.,d*5.));vec3 c=mix(vec3(.66,.72,.16),vec3(.2,.44,.14),smoothstep(.05,.62,d+.16*(f-.5)));
      c*=.62+.5*g;c=mix(c,vec3(.02,.05,.05),smoothstep(.62,.9,d));
      float s=abs(p.x)-k*sqrt(max(0.,1.-pow(p.y/.56,2.)));c=mix(vec3(.01,.02,.02),c,smoothstep(-.02,.05,s));c+=smoothstep(.12,.0,abs(s-.03))*vec3(.16,.2,.04);
      return c+smoothstep(.09,.0,length((p-vec2(-.3,.24))*vec2(.7,1.2)))*.4;`,
    veil: .46, grain: { c: 9, f: 'ember', vx: 80, vy: -20, g: 40 },
  },
  // пояс из камня стянут на небе: по синеве ползут к земле тяжёлые каменные звенья
  earthbind: {
    gl: `vec3 c=mix(vec3(.1,.07,.05),vec3(.2,.3,.42),smoothstep(.1,.9,u.y+.12*fb(u*1.6)));
      for(int j=0;j<3;j++){float q=float(j),X=w*(.2+.3*q)+.05*sin(t*.4+q*2.),y=u.y*2.1+t*.045+q*.37,f=fract(y)-.5;vec2 p=vec2(u.x-X,f/2.1);
      float l=min(abs(length(p*vec2(.9,.72))-.12),max(abs(p.x)-.012,.11-abs(p.y)));float m=smoothstep(.07,.015,l);
      c=mix(c,vec3(.05,.035,.025),smoothstep(.09,.05,l)*.7);c=mix(c,mix(vec3(.3,.22,.15),vec3(.66,.52,.36),smoothstep(.1,-.1,p.x)*.8+.3*fb(u*6.)),m);}
      return mix(c,vec3(.2,.14,.09)*(.6+.8*fb(u*5.)),smoothstep(.17,.1,u.y+.05*sin(u.x*5.)));`,
    veil: .46, grain: { c: 9, f: 'shard', vx: 20, vy: 30, g: 520 },
  },
  // золотая тигровая шкура: мускул под ней напрягается и отпускает, полосы ходят за ним
  'enhance-ability': {
    gl: `float M=.5+.5*sin(t*.55),m=exp(-pow(length((u-vec2(w*.5,.45))*vec2(.8,1.5)),2.)*(5.-1.6*M));vec2 q=u+vec2(-.12,.1)*m*(u.y-.3);
      float a=n(vec2(q.x*9.+q.y*5.,q.y*2.2-q.x)),b=n(vec2(q.x*19.+q.y*9.+5.,q.y*3.));
      float T=abs(sin(q.x*3.1+1.5*sin(q.y*4.+floor(q.x*3.1/3.1416))+.6));vec3 c=mix(vec3(.36,.18,.05),vec3(1.,.68,.24),.2*a+.2*b+.6*m);c=mix(c,vec3(.13,.05,.02),smoothstep(.34,.14,T+.25*(a-.5))*smoothstep(1.25,.55,abs(u.y-.5)*2.+.2*a)*.9);
      return c+m*M*vec3(.18,.13,.05);`,
    veil: .52, grain: { c: 7, f: 'dash', vx: 120, vy: -90, g: 180 },
  },
  // слова медовой лентой вливаются в ухо и сворачиваются улиткой
  suggestion: {
    gl: `vec2 p=u-vec2(w*.74,.5);float d=length(p),a=atan(p.y,p.x),q=log(d+.03)*3.1+a-t*.32,k=.5+.5*cos(q),W=smoothstep(.75,.45,d);
      float y=.5+.16*sin(u.x*2.4-t*.42),L=abs(u.y-y),r=smoothstep(.16,.04,L)*smoothstep(.45,.75,d);
      vec3 c=mix(vec3(.13,.04,.1),vec3(.24,.08,.16),fb(u*1.8));c=mix(c,mix(vec3(.45,.2,.1),vec3(.9,.64,.26),smoothstep(.45,.95,k)),W*(.3+.7*smoothstep(.35,.7,k)));
      c=mix(c,mix(vec3(.55,.28,.1),vec3(.92,.7,.34),smoothstep(.1,.0,abs(u.y-y-.03))),r*(1.-W));
      return c;`,
    veil: .48, grain: { c: 7, f: 'puff', vx: -110, vy: -40, g: 60 },
  },
  // кольцо ветра вокруг тихой середины: воздушные ленты бегут по кругу, ни пылинки внутрь
  'warding-wind': {
    gl: `vec2 p=(u-vec2(w*.5,.5))*vec2(1./(w*.46),2.1);float d=length(p),a=atan(p.y,p.x)/6.2832,s=0.;
      for(int i=0;i<3;i++){float q=float(i),v=n(vec2(abs(fract(a+q*.31-t*(.34+.07*q))-.5)*14.,q*7.+d*1.6)),R=.72+.2*q+.05*sin(a*12.57+q*2.);s+=smoothstep(.13,.0,abs(d-R))*smoothstep(.3,.75,v);}
      vec3 c=mix(vec3(.12,.2,.24),vec3(.05,.1,.15),smoothstep(.3,1.,d));c+=smoothstep(.5,.7,d)*.05*fb(vec2(a*20.-t*2.,d*4.));
      return c+s*vec3(.5,.66,.7);`,
    veil: .46, calm: true, fast: true, grain: { c: 8, f: 'dash', vx: 260, vy: -110, g: 10 },
  },
  // лоза ведёт: от рогатки круги уходят по земле, и под ней теплеет закопанное золото
  'locate-object': {
    gl: `float g=.42+.03*sin(u.x*3.);vec3 c=mix(vec3(.07,.045,.03),vec3(.26,.17,.1),fb(u*vec2(3.,5.)));vec2 G=u-vec2(w*.72,.14);float G1=length(G*vec2(.8,1.));
      float k=fract(t*.065),r=k*1.7;c+=smoothstep(.13,.0,abs(length((u-vec2(w*.28,g))*vec2(.8,1.))-r))*(1.-k)*smoothstep(0.,.2,k)*vec3(.4,.3,.12)*step(u.y,g+.02);
      c+=exp(-G1*4.)*(.6+.3*sin(t*.75))*vec3(.95,.66,.2)+smoothstep(.12,.08,G1)*vec3(.5,.36,.1);
      c=mix(c,mix(vec3(.05,.08,.07),vec3(.12,.2,.17),u.y),smoothstep(-.015,.015,u.y-g));c+=smoothstep(.04,.0,abs(u.y-g))*vec3(.12,.2,.06);
      vec2 p=u-vec2(w*.28,g+.12);float a=smoothstep(.05,.02,abs(p.x)+step(.18,p.y)+step(p.y,-.1)),b=smoothstep(.055,.025,abs(p.y-.16-abs(p.x)*1.1)+step(.32,abs(p.x)));
      return mix(c,vec3(.66,.44,.22),max(a,b));`,
    veil: .44, grain: { c: 8, f: 'puff', vx: 80, vy: -60, g: 300 },
  },
  // дорога гонца: по строчкам холмов петляет тропа, на ней одна за другой остаются крохотные лапки
  'animal-messenger': {
    gl: `float y=.5+.2*sin(u.x*1.9+.6)+.06*sin(u.x*4.3),D=u.y-y;vec3 c=mix(vec3(.08,.13,.05),vec3(.2,.27,.1),fb(u*2.6));
      c+=smoothstep(.06,.0,abs(fract(u.y*2.7+.22*sin(u.x*1.4+1.))-.5)*.4)*vec3(.04,.06,.02);c=mix(c,mix(vec3(.5,.37,.21),vec3(.74,.58,.36),fb(u*5.)),smoothstep(.27,.2,abs(D)));
      float x=u.x*1.9,i=floor(x),s=mod(i,2.)*2.-1.;vec2 p=vec2((fract(x)-.5)/1.9,D-s*.08);float d=smoothstep(.1,.06,length(p*vec2(1.,1.2)));
      for(int j=0;j<3;j++){float a=(float(j)-1.)*.8;d=max(d,smoothstep(.06,.03,length(p-vec2(cos(a),sin(a))*.16)));}
      float q=mod(t*.7-i,9.),k=smoothstep(0.,1.4,q)*smoothstep(9.,5.,q);
      return mix(c,vec3(.1,.05,.02),d*k);`,
    veil: .46, grain: { c: 7, f: 'puff', vx: 200, vy: -30, g: 90 },
  },
  // непроглядная чернота; на донышке тлеет задутый фитиль, и ниточка дыма над ним
  darkness: {
    gl: `float s=fb(u*vec2(1.2,1.8)+vec2(t*.03,-t*.02));vec3 c=mix(vec3(.008,.008,.02),vec3(.05,.045,.11),smoothstep(.35,.8,s));vec2 p=u-vec2(w*.5,.24);
      float q=max(p.y,0.),x=p.x-.13*q*sin(q*7.-t*.6)*2.;c+=smoothstep(.05+.07*q,.0,abs(x))*step(0.,p.y)*smoothstep(.8,.05,q)*vec3(.2,.2,.27);
      float g=.7+.3*sin(t*.9);c+=exp(-length(p)*9.)*g*vec3(1.,.42,.1)+smoothstep(.05,.02,length(p*vec2(1.6,1.)))*vec3(.8,.45,.15);
      return c;`,
    veil: .3, grain: { c: 8, f: 'puff', vx: -30, vy: 60, g: -30 },
  },
  // мысли всплывают облачками: выросло, показало огонёк внутри, растаяло
  'detect-thoughts': {
    gl: `vec3 c=mix(vec3(.08,.05,.16),vec3(.18,.1,.28),fb(u*1.7+vec2(0.,t*.03)));
      for(int i=0;i<4;i++){float q=float(i),k=fract(t*.07+q*.25),R=.24*smoothstep(0.,.3,k);vec2 o=vec2(w*(.14+.24*q)+.05*sin(t*.4+q),.22+.5*k),p=u-o;float d=min(min(length(p-vec2(-.13,-.02)*R*4.)-R*.62,length(p-vec2(.14,-.03)*R*4.)-R*.58),length(p-vec2(0.,.05)*R*4.)-R*.86);d=min(d,length(p-vec2(-.2,-.34)*(R*4.))-R*.2);float v=smoothstep(0.,.2,k)*smoothstep(1.,.72,k);
      vec3 T=q<1.?vec3(1.,.5,.55):q<2.?vec3(1.,.8,.35):q<3.?vec3(.5,.8,1.):vec3(.6,.95,.55);
      c=mix(c,mix(vec3(.62,.54,.82),vec3(.93,.88,1.),clamp(.5+p.y*2.4,0.,1.)),smoothstep(.02,-.03,d)*v*.86);c=mix(c,T*.8,smoothstep(.1,.04,length(p-vec2(0.,.02)))*v);}
      return c;`,
    veil: .54, grain: { c: 8, f: 'puff', vx: -60, vy: 90, g: -50 },
  },
  // песчаный столб крутится на месте: полосы пыли обегают его и темнеют на той стороне
  'dust-devil': {
    gl: `float R=.14+.5*u.y*u.y+.2*u.y,X=w*.5+.13*sin(u.y*3.-t*.7),x=(u.x-X)/R;vec3 c=mix(vec3(.13,.09,.05),vec3(.3,.22,.13),fb(u*1.6+vec2(-t*.05,0.)));
      if(abs(x)<1.){float a=asin(x),s=n(vec2(a*1.5-t*.9,u.y*7.+a*.8)),z=sqrt(1.-x*x);c=mix(c,mix(vec3(.4,.28,.15),vec3(.93,.75,.46),smoothstep(.2,.85,s)*(.4+.6*z)),smoothstep(1.,.8,abs(x))*.95);}
      return mix(c,vec3(.55,.42,.25)*(.7+.5*fb(u*4.+vec2(t*.2,0.))),smoothstep(.2,.02,u.y)*.8);`,
    veil: .5, grain: { c: 6, f: 'puff', vx: 180, vy: 40, g: 120 },
  },
  // ветер одной рекой в одну сторону: длинные пряди, а в них летит лист
  'gust-of-wind': {
    gl: `vec3 c=mix(vec3(.07,.12,.16),vec3(.16,.25,.3),u.y);
      for(int i=0;i<4;i++){float q=float(i),y=.14+.24*q+.05*sin(u.x*1.7-t*1.4+q*2.),v=fract(u.x*.26-t*(.34+.06*q)+q*.37);c+=smoothstep(.075,.0,abs(u.y-y))*smoothstep(0.,.75,v)*smoothstep(1.,.92,v)*vec3(.55,.68,.7);}
      for(int i=0;i<2;i++){float q=float(i);vec2 p=u-vec2(mod(t*(.8+.15*q)+q*2.3,w+1.)-.5,.36+.3*q+.1*sin(t*1.7+q*3.));float a=t*(1.3-q*2.2)+q;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
      float d=length(vec2(p.x,abs(p.y)+.11))-.2;c=mix(c,mix(vec3(.5,.62,.2),vec3(.8,.52,.18),q)*(.75+.4*step(0.,p.y)),smoothstep(.015,-.015,d));}
      return c;`,
    veil: .46, fast: true, grain: { c: 7, f: 'dash', vx: 340, vy: -20, g: 30 },
  },
  // след танцора: две светящиеся ленты переплетаются восьмёрками
  'kinetic-jaunt': {
    gl: `vec3 c=mix(vec3(.04,.05,.14),vec3(.1,.08,.24),fb(u*1.8));
      for(int i=0;i<2;i++){float q=float(i),A=u.x*2.3-t*.36+q*3.1416,y=.5+.27*sin(A),z=cos(A)*.5+.5,d=abs(u.y-y)/sqrt(1.+.38*cos(A)*cos(A)),W=.05+.06*z;
      vec3 k=mix(vec3(.6,.42,1.),vec3(.36,.8,1.),q);c=mix(c,k*(.28+.5*z),smoothstep(W+.02,W-.03,d)*(.55+.45*z));c+=exp(-d*8.)*k*.16+smoothstep(.05,.0,d)*z*.16;}
      return c;`,
    veil: .46, calm: true, grain: { c: 7, f: 'ember', vx: 220, vy: -130, g: 30 },
  },
  // игла сидит в разуме: извилины вокруг неё стянуты и вздрагивают
  'mind-spike': {
    gl: `vec2 o=vec2(w*.5,.42),p=u-o;float d=length(p),B=.5+.5*sin(t*.9);vec2 v=u*1.7+normalize(p+.001)*exp(-d*3.)*(.32+.06*B);
      float a=fb(v*1.2+3.),k=abs(sin((v.x+a*2.2)*4.2+sin(v.y*5.+a*4.)*1.5));vec3 c=mix(vec3(.2,.05,.16),vec3(.66,.32,.5),smoothstep(.1,.75,k));
      c*=.75+.35*smoothstep(1.4,.2,d);float s=p.y+.05,W=.012+.06*smoothstep(0.,.65,s);float m=smoothstep(.02,-.01,abs(p.x-.12*s)-W)*step(0.,s);
      c+=exp(-d*6.)*(.35+.35*B)*vec3(.9,.5,1.);
      return mix(c,mix(vec3(.4,.5,.9),vec3(.93,.96,1.),smoothstep(-.05,.05,p.x-.12*s+.02)),m);`,
    veil: .46, grain: { c: 8, f: 'shard', vx: 90, vy: 90, g: 200 },
  },
  // крыло озорного дракончика: радужная чешуя, и цвет каждой чешуйки перебегает к соседней
  'nathairs-mischief': {
    gl: `vec2 g=vec2(u.x*3.2,u.y*3.4),b=vec2(0.);float r=floor(g.y),e=9.;vec3 c=vec3(.05,.1,.1);
      for(int j=1;j>-2;j--){float y=r+float(j),i=floor(g.x+.5*mod(y,2.)),f=g.x+.5*mod(y,2.)-i-.5;vec2 p=vec2(f,g.y-y-.75);float d=length(p*vec2(1.,.82));
      if(d<.62&&p.y<.35){float q=t*.32+i*.7+y*1.1;vec3 A=.5+.42*cos(vec3(4.4,.4,2.3)+q+u.x*.6);c=mix(A*.5+vec3(.02,.12,.1),A*.95+vec3(.05,.12,.1),clamp(.5-p.y*.8,0.,1.));c*=1.-.6*smoothstep(.46,.6,d);c+=smoothstep(.1,.0,abs(d-.42))*step(p.y,0.)*.12;}}
      return c;`,
    veil: .5, calm: true, grain: { c: 7, f: 'pane', vx: 130, vy: -120, g: 90 },
  },
  // змея, которой нет: крупная чешуя проступает из лилового марева и снова тает
  'phantasmal-force': {
    gl: `float S=sin(u.x*1.7+t*.28),y=(u.y-.5-.13*S)/.36,k=.5+.5*sin(u.x*1.3-t*.38+fb(u*2.)*2.);vec3 c=mix(vec3(.08,.03,.16),vec3(.3,.12,.42),fb(u*2.+vec2(t*.05,-t*.04)));
      vec2 g=vec2(u.x*2.6+y*.6,u.x*2.6-y*.6),f=abs(fract(g)-.5);float e=smoothstep(.33,.48,max(f.x,f.y)),z=sqrt(max(0.,1.-y*y));
      vec3 s=mix(vec3(.16,.4,.52),vec3(.62,.4,.88),.5+.5*sin(u.x*1.2+1.))*(.35+.75*z);s=mix(s,vec3(.07,.05,.2),e*.75);
      return mix(c,s,smoothstep(1.02,.9,abs(y))*(.3+.7*smoothstep(.12,.6,k)));`,
    veil: .46, grain: { c: 8, f: 'puff', vx: -90, vy: 30, g: -30 },
  },
  // дым над погасшим костром: снизу доходят угли, клубы лезут вверх
  pyrotechnics: {
    gl: `float a=fb(vec2(u.x*1.5,u.y*1.7-t*.16)+.5*fb(u*2.2+vec2(0.,-t*.1)));vec3 c=mix(vec3(.17,.14,.13),vec3(.62,.55,.49),smoothstep(.28,.72,a)*(.55+.45*u.y));
      vec2 g=vec2(u.x*4.2,u.y*5.),i=floor(g);float r=h(i),E=smoothstep(.5,.2,length(fract(g)-.5))*step(.3,r)*(.45+.4*sin(t*.8*(.6+r)+r*6.3));
      return mix(c,mix(vec3(.1,.05,.04),vec3(1.,.42,.1),clamp(E,0.,1.)),smoothstep(.3,.12,u.y+.12*a));`,
    veil: .52, grain: { c: 9, f: 'puff', vx: 20, vy: 90, g: -60 },
  },
  // серебряная крупа летит и оседает на тех, кого не видно: фигуры проявляются одна за другой
  'see-invisibility': {
    gl: `vec3 c=mix(vec3(.04,.06,.12),vec3(.1,.14,.22),fb(u*1.6));float m=0.;
      for(int i=0;i<3;i++){float q=float(i),v=.5+.5*sin(t*.36-q*2.1);vec2 p=u-vec2(w*(.2+.3*q)+.05*sin(t*.2+q),.36);float d=min(length(p-vec2(0.,.33))-.115,length(p*vec2(1.,.62))-.21);m=max(m,smoothstep(.05,-.02,d)*smoothstep(.2,.8,v)+smoothstep(.05,.0,abs(d))*.35*v);}
      vec2 g=vec2(u.x*6.5,u.y*6.5),i=floor(g),o=vec2(h(i),h(i+2.7))*.4+.3;float s=smoothstep(.36,.08,length(fract(g)-o));
      return c+s*(.1+1.1*m)*vec3(.82,.9,1.)+m*vec3(.24,.3,.38);`,
    veil: .46, grain: { c: 5, f: 'puff', vx: 90, vy: -30, g: 200 },
  },
};
