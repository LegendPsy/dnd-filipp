// МАТЕРИАЛЫ ВТОРОГО КРУГА, ПОСЛЕДНЯЯ ТРЕТЬ (заход 2, порция 3.15): чем живёт плитка, пока заклинание действует. Как писать: ../glass-mats.js.
// Плитка держит то же вещество, что показала сцена (spells2c.js): под «Кислотной стрелой» всё ещё ест металл, у «Кармана» видна подкладка со швом.
// У «Паутины» и «Лунного луча» здесь только плитка: сцены у них готовы раньше (../holds/).

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // плеть всё ещё держит: три лиловых витка обхватили плитку, сжимаются и отпускают
  'tashas-mind-whip': {
    gl: `vec3 c=mix(vec3(.07,.02,.11),vec3(.22,.07,.3),fb(u*1.8+vec2(t*.05,0.)));float q=.5+.5*sin(t*.6);
      for(int i=0;i<3;i++){float k=float(i),y=.2+.3*k+.2*(u.x/w-.5)+.035*sin(u.x*3.1+t*.5+k*2.)-(k-1.)*.06*q,d=abs(u.y-y),b=.052+.012*sin(u.x*2.+k-t*.7);
      c*=1.-.5*smoothstep(b+.1,b,d);c=mix(c,mix(vec3(.5,.1,.45),vec3(.94,.54,.88),smoothstep(b,0.,d+.3*(y-u.y))),smoothstep(b+.02,b-.02,d));c+=exp(-d*11.)*vec3(.24,.06,.22);}
      return c;`,
    veil: .50, grain: { c: 9, f: 'ember', vx: 60, vy: 30, g: 160 },
  },
  // паутина от угла до угла: нити провисли, качаются на сквозняке, в узлах роса
  web: {
    gl: `vec2 o=vec2(w*.62+.03*sin(t*.23),.6+.03*cos(t*.19)),p=u-o;p.y+=.016*sin(p.x*3.+t*.2);float r=length(p),F=fract(atan(p.y,p.x)*1.7507+.3)-.5,s=abs(F)/1.7507*r,R=r*(1.+.72*F*F)*3.4,k=abs(fract(R)-.5)/3.4;
      vec3 c=mix(vec3(.05,.06,.09),vec3(.16,.18,.24),fb(u*1.5+vec2(t*.03,0.))*.8+.2*u.y);
      c+=smoothstep(.034,.0,s)*vec3(.4,.43,.5)*smoothstep(.0,.16,r)+smoothstep(.038,.0,k)*vec3(.27,.3,.36)*smoothstep(.05,.2,r);
      float d=length(vec2(s,k)),b=h(vec2(floor(R),floor(atan(p.y,p.x)*1.7507+.8)));
      return c+smoothstep(.05,.015,d)*step(.45,b)*(.3+.2*sin(t*.5+b*20.))*vec3(.8,.95,1.);`,
    veil: .44, grain: { c: 9, f: 'dash', vx: 30, vy: 20, g: 60 },
  },
  // уста вылезли из медового камня и дышат: приоткроются, сомкнутся, вот-вот скажут
  'magic-mouth': {
    gl: `float o=.085+.055*sin(t*.42)+.02*sin(t*.8),x=(u.x-w*.6)/.86,m=max(0.,1.-x*x),y=u.y-.5;
      vec3 c=mix(vec3(.2,.12,.05),vec3(.48,.31,.12),fb(u*2.2));c=mix(c,vec3(.16,.42,.3),smoothstep(.62,.72,fb(u*5.+9.))*.8);
      float T=(.36+o*.5)*pow(m,.7)*(1.-.26*exp(-x*x*26.)),B=(.42+o*.7)*pow(m,.62),I=o*m*1.5;
      c*=1.-.5*smoothstep(.12,.0,max(y-T,-y-B))*step(0.,max(y-T,-y-B));
      float L=smoothstep(.02,-.02,max(y-T,-y-B))*step(.001,m);vec3 k=y>0.?mix(vec3(.62,.4,.2),vec3(.36,.2,.09),y/max(T,.01)):mix(vec3(.4,.23,.1),vec3(.95,.72,.44),smoothstep(.1,.5,-y/max(B,.01))*smoothstep(1.,.6,-y/max(B,.01)));
      c=mix(c,k,L);return mix(c,vec3(.05,.02,.02),smoothstep(.02,-.02,abs(y)-I)*step(.001,m));`,
    veil: .51, grain: { c: 9, f: 'shard', vx: 40, vy: 30, g: 320 },
  },
  // три духа гоняются друг за другом по кругу, за каждым тянется хвост
  'flock-of-familiars': {
    gl: `vec3 c=mix(vec3(.03,.08,.1),vec3(.08,.2,.22),fb(u*1.6+vec2(0.,t*.05)));
      for(int i=0;i<3;i++){float k=float(i);vec3 K=k<.5?vec3(1.,.8,.4):k<1.5?vec3(.4,.95,.6):vec3(1.,.5,.3);
      for(int j=0;j<6;j++){float q=float(j),a=t*.32+k*2.094-q*.13;vec2 p=u-vec2(w*.5+cos(a)*w*.38,.5+sin(a*2.)*.25);float s=1.-q*.14;c+=K*exp(-dot(p,p)*(60.+q*40.))*s*(j==0?.8:.4);}}
      return c;`,
    veil: .50, grain: { c: 9, f: 'ember', vx: 90, vy: 60, g: -40 }, fast: true,
  },
  // мышцы без силы: волокна провисли до пола, пробуют подтянуться и опять обвисают
  'ray-of-enfeeblement': {
    gl: `float x=u.x/w,S=.34+.1*sin(t*.5),v=u.y+S*4.*x*(1.-x)+.03*sin(u.x*5.),i=floor(v*5.),f=fract(v*5.)-.5,a=h(vec2(i,3.));
      vec3 c=mix(vec3(.05,.04,.07),vec3(.4,.34,.42)*(.55+.5*a),smoothstep(.48,.1,abs(f)));c*=.6+.6*n(vec2(u.x*2.+a*9.,v*24.));c+=smoothstep(.3,.0,abs(f-.16))*vec3(.1,.08,.13);
      return mix(c,vec3(.24,.1,.36),.45*smoothstep(.5,.75,fb(vec2(u.x*1.6-t*.07,v*2.))));`,
    veil: .44, grain: { c: 9, f: 'dash', vx: 10, vy: -20, g: 260 },
  },
  // полная луна, под ней столб света, в нём оседает пыль
  moonbeam: {
    gl: `float X=w*.62,k=1.-u.y;vec3 c=mix(vec3(.03,.05,.12),vec3(.08,.13,.27),u.y+.3*fb(u*2.+vec2(t*.04,0.)));
      float W=.2+.26*k,b=smoothstep(W+.05,W-.14,abs(u.x-X)),s=.75+.25*n(vec2((u.x-X)/W*3.+t*.12,t*.1));c+=b*s*vec3(.3,.42,.6)*(.55+.45*u.y);
      for(int i=0;i<7;i++){float q=float(i),f=fract(h(vec2(q,2.))-t*.035*(1.+.3*fract(q*.37)));vec2 p=u-vec2(X+(h(vec2(q,7.))-.5)*.5+.03*sin(t*.4+q),f);c+=smoothstep(.03,.0,length(p))*smoothstep(0.,.15,f)*smoothstep(1.,.8,f)*vec3(.5,.6,.72);}
      vec2 m=u-vec2(X,.86);float d=length(m);c+=exp(-max(d-.2,0.)*6.)*vec3(.22,.3,.42);
      return mix(c,vec3(.75,.81,.92)-.2*smoothstep(.5,.68,fb(m*7.+4.)),smoothstep(.235,.205,d));`,
    veil: .50, grain: { c: 9, f: 'puff', vx: 10, vy: -40, g: 60 },
  },
  // весы правды: коромысло качается всё тише, чаши висят в ровном тёплом свете
  'zone-of-truth': {
    gl: `vec2 P=vec2(w*.62,.83);float a=.17*sin(t*.55),L=.62;vec3 c=mix(vec3(.2,.13,.05),vec3(.5,.37,.17),exp(-length((u-P)*vec2(.5,.8))*1.3)+.12*fb(u*2.+vec2(t*.04,0.)));
      vec2 p=u-P,e=vec2(cos(a),sin(a));float al=dot(p,e),d=max(abs(dot(p,vec2(-e.y,e.x)))-.026,abs(al)-L);d=min(d,length(p)-.065);d=min(d,max(abs(p.x)-.022,max(p.y,-p.y-.8)));
      for(int s=0;s<2;s++){float g=float(s)*2.-1.;vec2 q=p-e*L*g;float H=.4;d=min(d,max(abs(abs(q.x)-(-q.y)*.5)-.012,max(q.y,-q.y-H)));q.y+=H;d=min(d,max(length(q*vec2(.62,1.))-.15,q.y));}
      c*=1.-.35*smoothstep(.07,.0,d);return mix(c,mix(vec3(.72,.46,.15),vec3(.95,.84,.55),smoothstep(.05,-.05,d+p.x*.06)),smoothstep(.015,-.01,d));`,
    veil: .54, grain: { c: 9, f: 'ember', vx: 20, vy: 60, g: -60 },
  },
  // частокол стрел: воткнулись и стоят, древки чуть качаются от ветра
  'cordon-of-arrows': {
    gl: `vec3 c=mix(vec3(.05,.07,.05),vec3(.14,.2,.16),u.y+.35*fb(u*1.8+vec2(t*.05,0.)));
      for(int i=0;i<6;i++){float q=float(i),X=w*(.1+.165*q),z=.8+.2*h(vec2(q,1.)),b=.045*sin(t*.36+q*1.9),y=u.y-.06,x=u.x-X-(.07*(h(vec2(q,5.))-.5)+b)*y*y*1.6;
      c=mix(c,mix(vec3(.3,.18,.08),vec3(.74,.52,.28),smoothstep(-.03,.03,-x)),smoothstep(.034,.02,abs(x))*step(0.,y)*step(y,z));
      float f=(y-z+.4)/.36,W=.105*smoothstep(0.,.3,f)*step(f,1.);c=mix(c,mix(vec3(.55,.6,.68),vec3(.95,.97,1.),smoothstep(.012,-.012,x))*(.84+.12*sin(f*25.-abs(x)*30.)),smoothstep(W+.02,W-.02,abs(x)+.02*f)*smoothstep(0.,.12,f)*smoothstep(1.06,.96,f)*.92);}
      return mix(c,vec3(.16,.11,.06)*(.7+.7*fb(u*6.)),smoothstep(.13,.07,u.y+.03*sin(u.x*6.)));`,
    veil: .49, grain: { c: 9, f: 'dash', vx: 60, vy: -30, g: 340 },
  },
  // белое полотнище на тёплом свету: складки идут по нему медленно, по краю золотая кайма
  aid: {
    gl: `float x=u.x*1.7+.35*sin(u.y*2.2+t*.45)-t*.13,f=.5+.5*sin(x*3.1+.8*sin(x*1.3)),e=.09+.03*sin(u.x*2.4-t*.6);
      vec3 c=mix(vec3(.4,.31,.24),vec3(.83,.75,.63),f*.85+.15*u.y);c*=.92+.08*step(.5,fract(u.y*22.));c+=smoothstep(.75,1.,f)*vec3(.1,.08,.04);
      float g=min(u.y,1.-u.y)-e;c=mix(c,mix(vec3(.5,.29,.07),vec3(.98,.76,.32),f),smoothstep(.02,-.02,abs(g)-.045));
      return c;`,
    veil: .54, grain: { c: 9, f: 'dash', vx: 80, vy: 40, g: 120 },
  },
  // клинок во всю плитку: по долу бежит синяя жила силы, сталь отвечает ей светом
  'magic-weapon': {
    gl: `float y=abs(u.y-.5),V=.5+.05*sin(u.x*4.+.6*sin(u.x*2.3)),d=abs(u.y-V),k=.55+.45*sin(u.x*1.9-t*.8);
      vec3 c=mix(vec3(.48,.53,.62),vec3(.24,.27,.35),smoothstep(.0,.42,y));c=mix(c,vec3(.13,.15,.22),smoothstep(.2,.16,y));c+=smoothstep(.03,.0,abs(y-.2))*vec3(.26,.29,.34)+smoothstep(.42,.5,y)*vec3(.3,.33,.38);
      c*=.88+.2*n(vec2(u.x*2.,u.y*60.));
      c+=smoothstep(.035,.006,d)*vec3(.45,.8,1.)*(.5+.5*k)+exp(-d*9.)*vec3(.06,.25,.46)*(.5+.6*k);
      return c;`,
    veil: .52, grain: { c: 9, f: 'shard', vx: 140, vy: 20, g: 260 },
  },
  // дверь на двух золотых засовах: кто-то давит снаружи, засовы ходят в скобах, пыль блестит в щели
  'arcane-lock': {
    gl: `float K=.02*sin(t*.5)+.008*sin(t*.9),X=w*.62;vec3 c=mix(vec3(.12,.08,.06),vec3(.3,.2,.13),fb(vec2(u.x*1.2,u.y*9.)));c*=1.-.6*smoothstep(.03,.0,abs(fract(u.y*2.+.5)-.5)*.5);
      float s=abs(u.x-X-K);c=mix(c,vec3(.02,.015,.02),smoothstep(.035,.02,s));c+=exp(-s*14.)*vec3(.5,.34,.1)*(.5+.3*n(vec2(u.y*9.,t*.4)));
      for(int i=0;i<2;i++){vec2 p=u-vec2(X+K*2.,.27+.46*float(i));float b=max(abs(p.x)-.62,abs(p.y)-.085);c*=1.-.45*smoothstep(.07,.0,b);c=mix(c,mix(vec3(.45,.27,.07),vec3(.93,.74,.36),smoothstep(-.08,.06,p.y)),smoothstep(.015,-.01,b));
      p.x-=-K*2.;b=max(abs(abs(p.x)-.36)-.055,abs(p.y)-.15);c=mix(c,mix(vec3(.3,.17,.05),vec3(.78,.55,.2),smoothstep(-.14,.12,p.y)),smoothstep(.015,-.01,b));}
      return c;`,
    veil: .51, grain: { c: 9, f: 'pane', vx: 20, vy: -10, g: 420 },
  },
  // клеймо ждёт удара: знак раскалён в чёрном железе, жар приливает и отходит
  'branding-smite': {
    gl: `float q=.5+.5*sin(t*.7);vec2 p=u-vec2(w*.62,.5);float r=length(p),a=abs(atan(p.x,p.y)),d=min(max(abs(r-.27),.25-a),max(abs(p.x),abs(p.y)-.46));
      d=min(d,max(abs(p.y+.3),abs(p.x)-.15));vec3 c=mix(vec3(.06,.05,.06),vec3(.2,.17,.18),fb(u*4.));c+=vec3(.55,.17,.03)*exp(-max(d,0.)*(9.-3.*q))*(.6+.5*q)*(.7+.5*fb(u*5.+vec2(0.,-t*.2)));
      return mix(c,mix(vec3(1.,.5,.14),vec3(1.,.84,.5),smoothstep(.05,.0,d)*(.4+.4*q)),smoothstep(.055,.03,d));`,
    veil: .52, grain: { c: 9, f: 'ember', vx: 40, vy: 90, g: 160 },
  },
  // пламя рубиновой пыли: горит ровно, без дыма, внутри золотое
  'continual-flame': {
    gl: `float x=(u.x-w*.6),y=u.y,s=.12*(fb(vec2(x*2.,y*1.6-t*.5))-.5)*y*3.,W=.42*pow(max(0.,1.-y*.92),.75)*smoothstep(-.12,.2,y),d=abs(x+s)-W;
      vec3 c=mix(vec3(.12,.02,.05),vec3(.3,.05,.08),fb(u*2.+vec2(0.,-t*.12)));c+=exp(-max(d,0.)*3.4)*vec3(.42,.1,.07);
      float k=smoothstep(.05,-.34,d);c=mix(c,mix(vec3(.8,.08,.16),vec3(1.,.5,.16),smoothstep(.1,.45,k)),smoothstep(.03,-.03,d));c=mix(c,vec3(1.,.8,.46),smoothstep(.5,.95,k)*smoothstep(.75,.2,y));
      return c;`,
    veil: .52, grain: { c: 10, f: 'ember', vx: 10, vy: 150, g: -120 }, fast: true,
  },
  // саван: ровный лён, и на нём две медные монеты; тление не идёт дальше кромки
  'gentle-repose': {
    gl: `float A=n(vec2(u.x*34.,floor(u.y*17.))),B=n(vec2(floor(u.x*17.),u.y*34.)),k=step(.5,fract(floor(u.x*17.)*.5+floor(u.y*17.)*.5));vec3 c=mix(vec3(.3,.27,.22),vec3(.6,.55,.46),.35+.4*mix(A,B,k)+.25*sin(u.x*1.6+u.y*1.4+.3*sin(t*.35)));
      for(int s=0;s<2;s++){vec2 p=(u-vec2(w*.62+(float(s)-.5)*.86,.5));float d=length(p),l=.5+.5*dot(normalize(p+.001),vec2(cos(t*.3+2.),sin(t*.3+2.)));c*=1.-.45*smoothstep(.34,.27,d);
      c=mix(c,mix(vec3(.4,.17,.07),vec3(.93,.58,.32),.25+.4*l*smoothstep(.0,.26,d)+.25*(1.-smoothstep(.0,.2,d))),smoothstep(.275,.255,d));c=mix(c,vec3(.3,.12,.05),smoothstep(.02,.005,abs(d-.205))*.7);}
      float e=min(min(u.x,w-u.x),min(u.y,1.-u.y));return mix(c,vec3(.16,.13,.11),smoothstep(.1,.02,e+.09*fb(u*7.)));`,
    veil: .48, grain: { c: 9, f: 'pane', vx: 10, vy: -10, g: 260 },
  },
  // кислота ещё ест: в металле дыры с горящими краями, край ползёт, пузыри лопаются
  'melfs-acid-arrow': {
    gl: `float v=fb(u*2.1+vec2(3.,1.))+.035*sin(t*.3+u.x*2.)+.015*sin(t*.5+u.y*5.),d=v-.56;vec3 c=mix(vec3(.16,.17,.22),vec3(.34,.36,.42),n(vec2(u.x*3.,u.y*40.))*.6+.4*u.y);
      c=mix(c,vec3(.02,.045,.02),smoothstep(-.005,.02,d));c+=smoothstep(.055,.0,abs(d))*vec3(.3,.5,.05)+exp(-abs(d)*16.)*vec3(.12,.24,.02);
      for(int i=0;i<7;i++){float q=float(i),f=fract(t*.08+q*.37);vec2 p=u-vec2(w*h(vec2(q,3.)),.08+.75*h(vec2(q,8.))+.12*f);float r=.03+.055*f;c+=smoothstep(.026,.0,abs(length(p)-r))*smoothstep(0.,.25,f)*smoothstep(1.,.7,f)*vec3(.34,.52,.1);}
      return c;`,
    veil: .52, grain: { c: 9, f: 'puff', vx: 10, vy: 40, g: 200 },
  },
  // тонкий шёлк поверх настоящего: складки ходят, цвет врёт, каждый раз другой
  'nystuls-magic-aura': {
    gl: `float x=u.x*1.25+.3*sin(u.y*1.9+t*.32)+.12*sin(u.y*4.-t*.4),f=.5+.5*sin(x*3.4+.7*sin(x*1.7+t*.2)),H=x*.55+t*.06;
      vec3 c=(vec3(.44,.4,.47)+.2*cos(6.283*(H+vec3(0.,.33,.67))))*mix(.42,1.05,f);c+=pow(f,7.)*vec3(.2,.17,.2);
      return c*(.94+.1*n(vec2(u.x*30.,u.y*60.)));`,
    veil: .49, grain: { c: 10, f: 'dash', vx: 70, vy: 50, g: 40 },
  },
  // верёвка висит ни на чём и покачивается, вверху приоткрыт светлый лаз
  'rope-trick': {
    gl: `float X=w*.62,k=1.-u.y,x=u.x-X-.09*sin(t*.3)*k*k-.015*sin(t*.5+u.y*4.)*k;vec3 c=mix(vec3(.05,.05,.1),vec3(.12,.13,.24),u.y+.3*fb(u*1.7+vec2(t*.03,0.)));
      vec2 p=(u-vec2(X,1.))*vec2(1.,2.1);float d=length(p);c+=exp(-max(d-.42,0.)*4.)*vec3(.34,.27,.14)*(.9+.1*sin(t*.5));c=mix(c,vec3(.95,.82,.55),smoothstep(.46,.38,d));c=mix(c,vec3(.55,.37,.16),smoothstep(.035,.015,abs(d-.45)));
      float R=.062,s=x/R,b=fract(u.y*5.5+s*.42);vec3 r=mix(vec3(.4,.26,.12),vec3(.8,.6,.34),sqrt(max(0.,1.-s*s))*(.35+.65*smoothstep(.0,.35,b)*smoothstep(1.,.65,b)));
      return mix(c,r,smoothstep(1.12,.92,abs(s)));`,
    veil: .46, grain: { c: 9, f: 'dash', vx: 10, vy: 60, g: 120 },
  },
  // молот из света висит сам и медленно поворачивается, показывая то боёк, то бок
  'spiritual-weapon': {
    gl: `float a=t*.26,C=.42+.58*abs(cos(a));vec2 o=vec2(w*.62,.54+.03*sin(t*.8)),p=u-o;p=mat2(.955,.296,-.296,.955)*p;vec3 c=mix(vec3(.12,.08,.03),vec3(.32,.23,.1),fb(u*1.8+vec2(t*.06,0.)));
      vec2 q=p-vec2(0.,.17);float d=max(abs(q.x)-.33*C,abs(q.y)-.13-.03*smoothstep(.2,.33,abs(q.x)/C)),H=max(abs(p.x)-.035,max(p.y-.06,-p.y-.46));d=min(d,H);d=min(d,length(p+vec2(0.,.47))-.055);
      c+=exp(-max(d,0.)*5.)*vec3(.46,.34,.12);float s=.5+.5*sin(a*2.+q.x*4.);
      c=mix(c,mix(vec3(.82,.55,.17),vec3(.93,.8,.5),smoothstep(-.12,.14,p.y-.1+.1*s)),smoothstep(.015,-.015,d));return c+smoothstep(.022,.0,abs(d+.03))*vec3(.1,.08,.04)*step(d,0.);`,
    veil: .54, grain: { c: 9, f: 'ember', vx: 60, vy: 80, g: -40 },
  },
  // два платиновых кольца продеты одно в другое: разойдутся, натянутся и вернутся
  'warding-bond': {
    gl: `float g=.21+.045*sin(t*.6);vec2 o=vec2(w*.62,.5);vec3 c=mix(vec3(.06,.08,.14),vec3(.17,.22,.34),fb(u*1.7+vec2(t*.04,0.))+.2*u.y);
      vec2 A=u-o+vec2(g,0.),B=u-o-vec2(g,0.);float a=abs(length(A)-.31),b=abs(length(B)-.31),T=.056;vec3 k=vec3(.36,.4,.5),l=vec3(.95,.97,1.);
      vec3 ca=mix(k,l,smoothstep(T,0.,a)*(.45+.4*sin(atan(A.y,A.x)*2.+t*.35))),cb=mix(vec3(.42,.36,.3),vec3(1.,.93,.8),smoothstep(T,0.,b)*(.45+.4*sin(atan(B.y,B.x)*2.-t*.35)));
      float ma=smoothstep(T+.012,T-.012,a),mb=smoothstep(T+.012,T-.012,b),z=smoothstep(-.06,.06,u.y-.5);c*=1.-.4*max(smoothstep(T+.08,T,a),smoothstep(T+.08,T,b));
      return mix(mix(mix(c,ca,ma),cb,mb),mix(mix(c,cb,mb),ca,ma),z);`,
    veil: .47, grain: { c: 9, f: 'pane', vx: 40, vy: 20, g: 120 },
  },
  // жемчужина удачи: перламутр переливается, а под ним проступают грани двадцатигранника
  'fortunes-favor': {
    gl: `vec2 p=(u-vec2(w*.62,.5))/.46;float d=length(p),z=sqrt(max(0.,1.-d*d));vec3 c=mix(vec3(.11,.08,.15),vec3(.3,.22,.34),fb(u*1.7+vec2(t*.05,0.)));c+=exp(-max(d-1.,0.)*3.)*vec3(.18,.14,.18);
      float a=t*.09;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float A=atan(q.x,q.y)+3.1416,s=2.0944,f=cos(floor(.5+A/s)*s-A)*length(q),e=abs(f-.4),B=mod(A+.5236,1.0472)-.5236,g=min(e,abs(sin(B))*length(q)*step(.4,f)+step(f,.4));
      vec3 k=.74+.2*cos(6.283*(p.x*.25+p.y*.35+.3*fb(p*1.5+t*.06)+vec3(0.,.33,.67)));k*=.5+.55*z+.12*p.y;k-=smoothstep(.06,.015,g)*vec3(.24,.2,.16);k+=smoothstep(.2,.0,length(p-vec2(-.36,.42)))*.3;
      return mix(c,k,smoothstep(1.02,.97,d));`,
    veil: .5, grain: { c: 9, f: 'pane', vx: 50, vy: 40, g: 80 },
  },
  // золотой брусок стоит намертво, а воздух с пылью обтекает его
  'immovable-object': {
    gl: `vec2 p=u-vec2(w*.62,.5);float b=max(abs(p.x)-.52,abs(p.y)-.3),y=u.y+.22*sign(p.y+.001)*exp(-pow(max(abs(p.x)-.4,0.)*2.4,2.))*exp(-abs(p.y)*1.6);
      vec3 c=mix(vec3(.07,.07,.1),vec3(.2,.19,.24),fb(vec2(u.x*1.1-t*.16,y*4.)));float s=n(vec2(u.x*2.4-t*.55,floor(y*15.)*3.7));c+=smoothstep(.72,.95,s)*smoothstep(.5,.15,abs(fract(y*15.)-.5))*vec3(.34,.3,.26);
      c*=1.-.5*smoothstep(.09,.0,b);float e=min(.52-abs(p.x),.3-abs(p.y));vec3 g=mix(vec3(.62,.4,.12),vec3(.86,.63,.26),.5+.5*p.y/.3);g=mix(g,p.y>abs(p.x)-.22?vec3(1.,.9,.58):vec3(.42,.25,.08),smoothstep(.075,.06,e)*step(.0,abs(p.y)-abs(p.x)+.22+1.)*.85);g*=.9+.16*n(vec2(u.x*26.,u.y*4.));
      return mix(c,g,smoothstep(.012,-.012,b));`,
    veil: .50, grain: { c: 9, f: 'shard', vx: 160, vy: 0, g: 40 },
  },
  // подкладка кармана: звёздная изнанка, жёлтый шов, и в глубине поблёскивает спрятанный ключ
  wristpocket: {
    gl: `vec3 c=mix(vec3(.07,.05,.14),vec3(.2,.14,.36),fb(u*1.6+vec2(t*.03,t*.02)));for(int i=0;i<9;i++){float q=float(i);vec2 p=u-vec2(w*h(vec2(q,1.)),.18+.78*h(vec2(q,6.)));c+=exp(-dot(p,p)*900.)*(.4+.25*sin(t*.5+q*2.))*vec3(.85,.8,1.);}
      vec2 p=u-vec2(w*.66,.56+.02*sin(t*.5));float r=.5+.08*sin(t*.4);p=mat2(cos(r),-sin(r),sin(r),cos(r))*p;float d=abs(length(p-vec2(-.24,0.))-.1)-.032;d=min(d,max(abs(p.y)-.028,max(-p.x-.13,p.x-.36)));d=min(d,max(abs(abs(p.x-.27)-.055)-.024,max(p.y-.02,-p.y-.13)));
      c+=exp(-max(d,0.)*9.)*vec3(.2,.13,.04);c=mix(c,mix(vec3(.62,.38,.12),vec3(1.,.87,.5),.5+.5*sin(p.x*5.+t*.6)),smoothstep(.014,-.01,d));
      float y=.13+.1*pow(abs(u.x/w-.5)*2.,3.),s=abs(u.y-y);c=mix(c,vec3(.11,.08,.2),smoothstep(.0,-.02,u.y-y+.06)*.7);
      return mix(c,vec3(1.,.86,.52),smoothstep(.028,.012,s)*smoothstep(.36,.3,abs(fract(u.x*4.2)-.5)));`,
    veil: .46, grain: { c: 9, f: 'dash', vx: 30, vy: 20, g: 160 },
  },
};
