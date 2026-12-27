// МАТЕРИАЛЫ ПЯТОГО КРУГА, ПЕРВАЯ ПОЛОВИНА (заход 2, порция 4.2): чем живёт плитка, пока заклинание действует. Как писать: ../glass-mats.js.
// Плитка держит то же вещество, что показала сцена (spells5a*.js): под «Удержанием чудовища» янтарь, в «Наблюдении» туман шара.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // янтарь: толща, пузырьки всплывают еле-еле, внутри тёмный силуэт застывшего
  'hold-monster': {
    gl: `float f=fb(u*1.5+vec2(t*.02,0.));vec3 c=mix(vec3(.3,.12,.02),vec3(.78,.42,.09),f*.8+.25*u.y);
      vec2 p=u-vec2(w*.68,.46);float b=length(p*vec2(1.,1.5))-.2-.05*sin(atan(p.y,p.x)*6.);for(int i=0;i<3;i++){float q=float(i)-1.;b=min(b,abs(p.x-q*.16-p.y*q*.5)+.0-.018+step(.42,abs(p.y))*.4);}c=mix(c,vec3(.16,.06,.02),smoothstep(.06,-.02,b)*.75);
      vec2 g=vec2(u.x*4.,u.y*4.-t*.05),k=floor(g),q=fract(g)-.5;float r=.08+.14*h(k),d=length(q+.25*vec2(h(k+3.)-.5,h(k+7.)-.5));c+=smoothstep(.05,.0,abs(d-r))*vec3(.4,.3,.12)*step(.62,h(k+1.));
      return c;`,
    veil: .47, grain: { c: 9, f: 'puff', vx: 10, vy: 30, g: 30 },
  },
  // шар: туман ходит кругом, посередине просвет, в нём чьё-то окно
  scrying: {
    gl: `vec2 p=u-vec2(w*.64,.5);float d=length(p),a=atan(p.y,p.x);vec2 q=vec2(a*.9+t*.06,d*2.6-t*.05);float f=fb(vec2(cos(a)*d*2.4+t*.05,sin(a)*d*2.4-t*.04)+fb(u*2.));
      vec3 c=mix(vec3(.05,.07,.2),vec3(.34,.4,.72),f);c=mix(c,vec3(.6,.64,.94),smoothstep(.55,.85,f)*.5);
      float o=smoothstep(.36,.12,d);c=mix(c,vec3(.1,.13,.34),o*.7);c+=smoothstep(.05,.0,abs(d-.46))*vec3(.2,.26,.42)*(.5+.5*sin(a*2.+.6));c+=.0*q.x;
      return c;`,
    veil: .5, grain: { c: 9, f: 'puff', vx: 40, vy: 20, g: 20 },
  },
  // доска стола: слои дерева, а по ней бродят искры, что оживили вещи
  'animate-objects': {
    gl: `float y=u.y*4.+.35*fb(vec2(u.x*1.1,u.y*3.)),g=fract(y),k=floor(y);vec3 c=mix(vec3(.2,.1,.05),vec3(.5,.29,.13),.35+.65*fb(vec2(u.x*2.2+k*7.,u.y*17.)));c*=.72+.28*smoothstep(.0,.08,g)*smoothstep(1.,.92,g);
      for(int i=0;i<4;i++){float q=float(i),s=t*.28+q*1.7;vec2 p=u-vec2(w*fract(q*.27+.12+t*.018),.22+.18*mod(q,3.)+.12*abs(sin(s*1.6)));float d=length(p);c+=exp(-d*d*260.)*vec3(.95,.7,1.)+exp(-d*8.)*vec3(.2,.1,.26);}
      return c;`,
    veil: .47, grain: { c: 9, f: 'shard', vx: 60, vy: -80, g: 320 },
  },
  // ветер: длинные слои воздуха идут вбок, один быстрее другого
  'control-winds': {
    gl: `vec3 c=mix(vec3(.1,.17,.24),vec3(.24,.36,.46),u.y);float s=0.;for(int i=0;i<4;i++){float q=float(i),y=.16+.23*q+.07*sin(u.x*1.7-t*(.4+.1*q)+q*2.),d=abs(u.y-y),v=n(vec2(u.x*1.1-t*(.5+.14*q),q*9.));s+=smoothstep(.075,.0,d)*smoothstep(.32,.8,v);}
      return c+s*vec3(.42,.52,.58)+.1*fb(vec2(u.x*2.-t*.5,u.y*4.));`,
    veil: .48, grain: { c: 9, f: 'dash', vx: 260, vy: -20, g: 0 },
  },
  // завод: латунные шестерни медленно цепляют друг друга
  'dominate-person': {
    gl: `vec3 c=mix(vec3(.13,.08,.04),vec3(.28,.17,.07),fb(u*3.));for(int i=0;i<3;i++){float q=float(i),s=mod(q,2.)*2.-1.,R=.3+.1*mod(q,2.);vec2 p=u-vec2(w*(.16+.35*q),.46+.18*s);float r=length(p),a=atan(p.y,p.x)+s*t*.16+q,k=floor(R*34.),T=smoothstep(-.25,.25,sin(a*k))*.055,e=smoothstep(.014,-.014,r-R-T)*smoothstep(-.012,.012,r-R*.32);
      float sp=smoothstep(.0,.05,abs(sin(a*2.5))*r-.03)*smoothstep(R*.42,R*.5,r)*smoothstep(R*.84,R*.78,r);vec3 m=mix(vec3(.4,.24,.08),vec3(.86,.62,.26),.5+.5*sin(a+2.2))*(.8+.2*sin(r*70.));c=mix(c,m*(1.-.72*sp),e*.92);}
      return c;`,
    veil: .52, grain: { c: 9, f: 'shard', vx: 80, vy: 50, g: 420 },
  },
  // жила: по чёрному ходят красные глотки, от края к середине
  enervation: {
    gl: `vec3 c=mix(vec3(.04,.02,.06),vec3(.14,.08,.17),fb(u*2.+vec2(0.,t*.03)));for(int i=0;i<3;i++){float q=float(i),y=.22+.28*q+.09*sin(u.x*2.1+q*2.4+t*.1),k=fract(u.x*.42+q*.37+t*.075),f=exp(-pow((k-.5)*9.,2.)),d=abs(u.y-y),R=.035+.05*f;
      c=mix(c,vec3(.02,.01,.03),smoothstep(R+.05,R,d));c=mix(c,mix(vec3(.26,.14,.34),vec3(.86,.14,.2),f),smoothstep(R,R-.03,d));c+=smoothstep(.02,.0,abs(d-R*.3))*step(u.y,y+R)*vec3(.16,.1,.14);c+=f*exp(-d*13.)*vec3(.34,.03,.06);}
      return c;`,
    veil: .46, grain: { c: 9, f: 'ember', vx: -60, vy: 0, g: 60 },
  },
  // резинка: полосы вытягиваются вбок и подтягиваются обратно
  'far-step': {
    gl: `float s=.5+.5*sin(t*.4),x=u.x/w-.5,y=(u.y-.5)*(1.+(.5+.5*s)*exp(-x*x*9.)*.9),b=y*7.+.25*sin(x*6.+t*.2),k=abs(fract(b)-.5);vec3 c=mix(vec3(.09,.05,.22),vec3(.32,.2,.62),smoothstep(.42,.08,k)*(.55+.45*n(vec2(u.x*1.2-t*.22,floor(b)*3.))));
      c+=smoothstep(.1,.0,k)*vec3(.24,.2,.4)*smoothstep(.2,.9,n(vec2(u.x*1.6-t*.3,floor(b)*5.+2.)));return c;`,
    veil: .47, grain: { c: 9, f: 'dash', vx: 240, vy: 0, g: 0 },
  },
  // хитин и мельтешение: спинки ползут, каждая в свою сторону
  'insect-plague': {
    gl: `vec3 c=mix(vec3(.09,.1,.03),vec3(.24,.26,.09),fb(u*3.));for(int i=0;i<3;i++){float q=float(i);vec2 g=u*(4.+q*1.3)+vec2(t*(.1+.05*q)*(mod(q,2.)*2.-1.),t*.06*q+q*3.),k=floor(g),p=fract(g)-.5;float a=h(k+q)*6.28+.5*sin(t*.5+h(k)*9.);p+=.18*vec2(h(k+5.)-.5,h(k+9.)-.5);p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float d=length(p*vec2(1.,2.1));
      float e=smoothstep(.34,.28,d);c=mix(c,vec3(.05,.06,.02),smoothstep(.42,.3,d)*.7);c=mix(c,mix(vec3(.3,.34,.1),vec3(.66,.7,.26),smoothstep(.16,-.1,p.y+.05))*(1.-.55*smoothstep(.03,.0,abs(p.y))),e);}
      return c;`,
    veil: .53, grain: { c: 7, f: 'dash', vx: 120, vy: -60, g: 60 },
  },
  // мячи: дуги золотых следов одна в одной, ни одной сбитой
  'skill-empowerment': {
    gl: `vec3 c=mix(vec3(.2,.1,.06),vec3(.42,.25,.1),fb(u*1.6));for(int i=0;i<5;i++){float q=float(i),s=fract(t*.075+q*.2),x=w*(.12+.76*abs(s*2.-1.)),z=fract(s*2.),y=.14+3.*z*(1.-z)*.92;vec2 p=u-vec2(x,y);float d=length(p);vec3 K=q<.5?vec3(1.,.5,.36):q<1.5?vec3(.4,.72,1.):q<2.5?vec3(.42,.88,.5):q<3.5?vec3(.8,.5,1.):vec3(1.,.72,.3);c=mix(c,K*(1.-.9*d*3.),smoothstep(.11,.09,d));c+=exp(-d*9.)*K*.16;}
      float X=(u.x/w-.5)/.38,A=.14+2.76*.25*(1.-X*X);c+=smoothstep(.03,.0,abs(u.y-A))*step(abs(X),1.)*vec3(.3,.22,.09);return c;`,
    veil: .49, grain: { c: 9, f: 'puff', vx: 30, vy: -90, g: 380 },
  },
  // бронзовая чешуя с гравировкой, по линиям идёт дух
  'summon-draconic-spirit': {
    gl: `vec2 g=vec2(u.x*4.6,u.y*5.2),k=floor(g);g.x+=mod(k.y,2.)*.5;k=floor(g);vec2 p=fract(g)-vec2(.5,.05);float d=length(p*vec2(1.,.85)),v=.8+.4*h(k),e=smoothstep(.07,.0,abs(d-.56*mix(.86,1.05,h(k+2.))));
      vec3 c=mix(vec3(.17,.1,.06),vec3(.46,.29,.13)*v,smoothstep(.62,.1,d)*.8+.1);float z=smoothstep(.55,1.,sin(u.x*1.5+u.y*1.1-t*.42)*.5+.5);c=mix(c,vec3(.05,.03,.02),e*.7);c+=e*z*vec3(.3,.95,.86)*.85+z*vec3(.02,.12,.11);return c;`,
    veil: .49, grain: { c: 9, f: 'ember', vx: 40, vy: -50, g: 40 },
  },
  // полотно света: нити тянутся вверх, у низа гуще
  'wall-of-light': {
    gl: `float x=u.x*9.+.4*sin(u.y*3.+t*.2),k=floor(x),f=smoothstep(.5,.1,abs(fract(x)-.5)),v=n(vec2(k*3.7,u.y*1.3-t*.2));vec3 c=mix(vec3(.62,.43,.13),vec3(.3,.19,.07),smoothstep(.0,1.,u.y));
      c+=f*smoothstep(.3,.85,v)*vec3(.42,.35,.2);c+=exp(-u.y*5.)*vec3(.36,.3,.16);return c;`,
    veil: .52, grain: { c: 9, f: 'ember', vx: 0, vy: -130, g: -60 },
  },
  // кладка: плиты разной ширины, швы, трещины, крошка сыплется
  'wall-of-stone': {
    gl: `float x=u.x*2.3+.13*sin(u.y*3.+1.),k=floor(x),q=fract(x),z=h(vec2(k,3.));vec3 c=mix(vec3(.24,.21,.2),vec3(.52,.47,.43),fb(u*vec2(3.,4.)+k*5.))*(.8+.4*z);float y=u.y+.03*n(vec2(u.x*5.,k)),T=.86-.2*z;c*=mix(1.,.6,smoothstep(.0,.03,y-T));c*=1.-.72*smoothstep(.045,.0,min(q,1.-q));
      float r=abs(u.y-.4-.25*z-.18*(fb(vec2(u.x*3.,k*7.))-.5)*2.);c*=1.-.45*smoothstep(.022,.0,r)*step(.35,z);float s=fract(t*.06+z*3.);vec2 p=vec2((q-.5)*.4,u.y-1.+s*1.1);c+=smoothstep(.02,.008,length(p))*vec3(.24);return c+.05*smoothstep(.06,.0,q-.03)*step(.03,q);`,
    veil: .49, grain: { c: 9, f: 'shard', vx: 40, vy: 0, g: 560 },
  },
  // годовые кольца, и по ним, от коры к сердцу, идёт бугор
  'tree-stride': {
    gl: `vec2 p=(u-vec2(w*.7,.42))*vec2(.8,1.);float a=atan(p.y,p.x),d=length(p)*(1.+.07*sin(a*3.+1.)+.04*sin(a*7.)),m=fract(t*.05)*1.8,b=exp(-pow((d-1.7+m)*7.,2.))*exp(-pow((a-2.6)*1.6,2.));d+=b*.05;float r=d*11.+.6*fb(u*2.),k=fract(r);
      vec3 c=mix(vec3(.5,.31,.15),vec3(.28,.15,.07),smoothstep(.55,.98,k)*smoothstep(1.,.97,k));c*=.78+.4*fb(vec2(d*6.,a*2.));c=mix(c,vec3(.17,.09,.05),smoothstep(.05,.0,abs(sin(a*2.5+1.))*d-.012)*step(d,.5));c+=b*vec3(.24,.34,.12);return c;`,
    veil: .49, grain: { c: 9, f: 'dash', vx: 60, vy: -40, g: 200 },
  },
  // чаща: ветви качаются, сквозь них просвет
  'wrath-of-nature': {
    gl: `vec3 c=mix(vec3(.04,.1,.05),vec3(.2,.32,.12),fb(u*1.8+vec2(t*.03,0.))*.8+.2*u.y);for(int i=0;i<5;i++){float q=float(i),s=mod(q,2.)*2.-1.,x=w*(.1+.2*q)+s*(.18+.05*sin(t*.55+q))*u.y*u.y+.04*sin(u.y*6.+q),d=abs(u.x-x),W=.055*(1.-u.y*.6);c=mix(c,vec3(.1,.06,.03),smoothstep(W+.02,W,d));c=mix(c,vec3(.44,.28,.13),smoothstep(W*.5,.0,d+.012*s));
      vec2 p=vec2(u.x-x-s*.09,fract(u.y*3.+q*.4)-.5);float l=length(p*vec2(9.,2.4)+vec2(p.y*s*2.,0.));c=mix(c,mix(vec3(.2,.44,.14),vec3(.5,.74,.26),h(vec2(q,floor(u.y*3.+q*.4)))),smoothstep(.95,.7,l)*.85);}
      return c;`,
    veil: .52, grain: { c: 9, f: 'dash', vx: 130, vy: 30, g: 180 },
  },
  // ядовитый туман переваливается через себя
  cloudkill: {
    gl: `vec2 q=vec2(fb(u*1.7+vec2(t*.05,0.)),fb(u*1.7+vec2(4.,t*.04)));float f=fb(u*1.4+q*1.5+vec2(-t*.05,.0));vec3 c=mix(vec3(.12,.17,.03),vec3(.55,.62,.16),smoothstep(.22,.78,f));c+=smoothstep(.62,.84,f)*vec3(.16,.17,.05);return c*(.82+.2*u.y);`,
    veil: .52, grain: { c: 9, f: 'puff', vx: 30, vy: 10, g: 50 },
  },
  // горит изнутри: языки вверх, понизу угли
  immolation: {
    gl: `vec2 p=vec2(u.x*2.3+.25*sin(u.y*5.-t*2.2),u.y*1.5-t*.95);float f=fb(p)*.72+.28*n(p*3.+vec2(0.,-t*.8)),y=u.y*1.05,k=smoothstep(.12,.72,f+.42-y);vec3 c=mix(vec3(.12,.03,.02),vec3(.72,.19,.04),k);c=mix(c,vec3(.98,.6,.16),smoothstep(.5,1.,k)*smoothstep(.9,.1,y));c+=exp(-u.y*9.)*(.4+.6*n(vec2(u.x*7.,t*.5)))*vec3(.4,.14,.03);return c;`,
    veil: .5, fast: true, grain: { c: 7, f: 'ember', vx: 30, vy: -190, g: -120 },
  },
  // стекло: два контура одной плитки расходятся и сходятся
  mislead: {
    gl: `vec3 c=mix(vec3(.1,.13,.2),vec3(.24,.29,.4),fb(u*1.3+vec2(t*.03,t*.02)));float s=.1+.07*sin(t*.36);for(int i=0;i<2;i++){float q=float(i)*2.-1.;vec2 p=u-vec2(w*.5+q*s*1.6,.5+q*s*.4),b=abs(p)-vec2(w*.3,.27);float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.05;c+=smoothstep(.026,.0,abs(d))*vec3(.46,.54,.66)*(.55+.45*q*sin(u.x*2.+t*.3));c+=smoothstep(.0,-.05,d)*vec3(.05,.06,.09);c+=smoothstep(.1,.0,abs(fract((u.x+u.y*.7)*.5-t*.02+float(i)*.4)-.5))*smoothstep(.0,-.03,d)*vec3(.06,.07,.09);}
      return c;`,
    veil: .46, grain: { c: 9, f: 'pane', vx: 40, vy: -20, g: 160 },
  },
  // радужка оглядывается: влево, вправо, зрачок дышит
  'mislead-senses': {
    gl: `vec2 o=vec2(w*.62+.24*sin(t*.33),.5+.05*sin(t*.5)),p=u-o;float d=length(p),a=atan(p.y,p.x),r=.15+.02*sin(t*.6);vec3 c=mix(vec3(.13,.08,.24),vec3(.25,.17,.42),fb(u*2.));float I=smoothstep(.44,.41,d);vec3 K=mix(vec3(.72,.52,1.),vec3(.3,.16,.62),smoothstep(r,.42,d))*(.72+.42*n(vec2(a*7.,d*4.)));c=mix(c,K,I);c=mix(c,vec3(.03,.02,.08),smoothstep(r+.02,r-.02,d));c*=1.-.5*smoothstep(.04,.0,abs(d-.43));vec2 l=p-vec2(-.1,.13);c+=smoothstep(.06,.03,length(l))*vec3(.7,.7,.8);return c;`,
    veil: .52, grain: { c: 9, f: 'ember', vx: 60, vy: -20, g: 60 },
  },
  // камешки листа висят и покачиваются, каждый сам
  telekinesis: {
    gl: `vec3 c=mix(vec3(.08,.08,.17),vec3(.2,.2,.38),u.y*.7+.3*fb(u*1.5+vec2(0.,-t*.04)));for(int i=0;i<2;i++){float q=float(i);vec2 g=u*vec2(2.6+q,2.4+q)+vec2(q*3.3,.16*sin(t*(.5+.13*q)+floor(u.x*(2.6+q))*2.)),k=floor(g),p=fract(g)-.5-.22*vec2(h(k+4.)-.5,h(k+8.)-.5);float a=h(k)*6.28+t*.1*(h(k+2.)-.5)*4.;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float d=max(abs(p.x)*1.1+abs(p.y)*.6,abs(p.y)*1.4),R=.16+.14*h(k+1.),e=smoothstep(R,R-.03,d);c+=exp(-length(p)*7.)*vec3(.08,.09,.2);c=mix(c,mix(vec3(.28,.25,.34),vec3(.68,.64,.78),smoothstep(-.18,.2,p.y+p.x*.4)),e*step(.3,h(k+6.)));}
      return c;`,
    veil: .5, grain: { c: 9, f: 'shard', vx: 10, vy: -60, g: -40 },
  },
  // шёлк с узором: цвет ткани медленно меняется, рисунок тот же
  seeming: {
    gl: `vec2 g=u*vec2(3.,3.4);g.x+=.12*sin(u.y*4.+t*.3);vec2 p=vec2(g.x+g.y,g.x-g.y)*.5,k=floor(p),q=fract(p)-.5;float d=max(abs(q.x),abs(q.y)),a=atan(q.y,q.x),r=length(q),f=smoothstep(.03,.0,r-.2-.09*cos(a*4.)),z=.5+.5*sin(t*.16);vec3 B=mix(vec3(.4,.13,.27),vec3(.13,.24,.42),z),c=B*(.72+.35*sin(u.x*4.+u.y*2.+.6*sin(t*.3)));c=mix(c,B*1.45,f*.8);c+=smoothstep(.035,.0,abs(d-.46))*vec3(.44,.32,.12);c+=smoothstep(.06,.02,r)*vec3(.6,.44,.18);return c+.0*k.x;`,
    veil: .5, grain: { c: 9, f: 'pane', vx: 20, vy: 10, g: 160 },
  },
  // круг мелом, а в круге другое небо
  'teleportation-circle': {
    gl: `vec2 p=u-vec2(w*.6,.5);float d=length(p),a=atan(p.y,p.x),o=smoothstep(.4,.38,d);vec3 c=mix(vec3(.1,.11,.17),vec3(.2,.2,.29),fb(u*4.));vec3 S=mix(vec3(.62,.72,.8),vec3(.15,.4,.68),smoothstep(-.35,.3,p.y));S=mix(S,vec3(.86,.9,.96),smoothstep(.5,.72,fb(vec2(p.x*2.-t*.05,p.y*3.)+3.))*.85);c=mix(c,S,o);float b=.6+.4*n(vec2(a*12.,d*30.));
      c+=(smoothstep(.022,.0,abs(d-.41))+smoothstep(.016,.0,abs(d-.62)))*b*vec3(.66,.7,.8);float s=abs(fract(a*1.91+t*.02)-.5);c+=smoothstep(.12,.05,s)*smoothstep(.055,.03,abs(d-.515))*b*vec3(.5,.54,.64);return c;`,
    veil: .53, grain: { c: 9, f: 'puff', vx: 70, vy: 20, g: 90 },
  },
  // сон: месяц стоит, облака плывут под ним, звёзды дышат
  dream: {
    gl: `vec3 c=mix(vec3(.36,.24,.5),vec3(.07,.07,.24),smoothstep(.05,.8,u.y));vec2 m=u-vec2(w*.78,.66);float d=length(m),k=length(m-vec2(.09,.04));c+=smoothstep(.2,.18,d)*smoothstep(.155,.18,k)*vec3(.86,.78,.52)+exp(-d*5.)*vec3(.12,.1,.12);vec2 g=u*6.,q=fract(g)-.5,i=floor(g);c+=smoothstep(.08,.0,length(q))*step(.8,h(i))*(.45+.4*sin(t*.5+h(i)*20.))*vec3(.8,.8,.7);
      for(int j=0;j<3;j++){float z=float(j),y=.1+.17*z+.12*fb(vec2(u.x*1.5+t*(.05+.02*z)+z*5.,z));c=mix(c,mix(vec3(.62,.58,.86),vec3(.34,.29,.56),z*.42),smoothstep(.035,-.02,u.y-y)*(.75-.2*z));}return c;`,
    veil: .49, grain: { c: 9, f: 'puff', vx: 30, vy: -20, g: 10 },
  },
  // сургуч с оттиском: застыл, но нутро ещё помнит жар
  geas: {
    gl: `vec2 p=u-vec2(w*.66,.5);float d=length(p),a=atan(p.y,p.x),R=.42+.035*sin(a*5.)+.025*sin(a*9.+2.);vec3 c=mix(vec3(.2,.13,.09),vec3(.42,.31,.2),fb(vec2(u.x*2.,u.y*9.)));c*=1.-.4*smoothstep(R+.09,R,d);float g=.5+.5*sin(t*.5);vec3 W=mix(vec3(.4,.05,.09),vec3(.72,.14,.18),fb(u*3.)+.25*smoothstep(-.3,.4,p.y));W+=smoothstep(.3,.0,d)*g*vec3(.24,.1,.02);c=mix(c,W,smoothstep(R,R-.025,d));
      float s=min(abs(d-.28),abs(d-.33));c*=1.-.45*smoothstep(.025,.0,s);c+=smoothstep(.018,.0,abs(d-.262))*vec3(.3,.12,.1);float r=abs(fract(a*1.273)-.5)*d;c*=1.-.4*smoothstep(.03,.012,r)*step(d,.2)*step(.06,d);return c;`,
    veil: .5, grain: { c: 9, f: 'shard', vx: 40, vy: 30, g: 360 },
  },
  // звенья из самоцвета натянуты поперёк, внутри ворочается дым
  'planar-binding': {
    gl: `vec3 c=mix(vec3(.13,.05,.12),vec3(.4,.16,.2),fb(u*1.7+vec2(fb(u*2.+t*.05),-t*.07)));for(int i=0;i<2;i++){float q=float(i),y=.27+.46*q+.03*sin(u.x*2.+t*.4+q*3.),x=u.x*2.5+q*.4,k=floor(x),X=(fract(x)-.5)/2.5;vec2 p=vec2(X,u.y-y);vec2 b=abs(p)-vec2(.11,.045);float d=abs(length(max(b,0.))-.06),e=smoothstep(.034,.022,d);c*=1.-.45*smoothstep(.07,.02,d);c=mix(c,mix(vec3(.1,.34,.54),vec3(.68,.93,1.),smoothstep(-.09,.1,p.y+.3*p.x)*.8+.2*h(vec2(k,q))),e);float l=abs(p.y);c=mix(c,vec3(.44,.78,.92),smoothstep(.028,.018,l)*smoothstep(.13,.16,abs(X)));}
      return c;`,
    veil: .51, grain: { c: 9, f: 'pane', vx: 50, vy: -30, g: 320 },
  },
  // листва, а в ней двое глаз: смотрят, моргают
  awaken: {
    gl: `vec3 c=vec3(.05,.13,.06);for(int i=0;i<3;i++){float q=float(i);vec2 g=u*vec2(3.4+q*.7,4.4+q*.8)+vec2(q*2.7+.05*sin(t*.4+q),q*1.9),k=floor(g),p=fract(g)-.5;float a=h(k+q)*6.28+.12*sin(t*.5+h(k)*8.);p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float l=abs(p.y)-.24*(1.-4.*p.x*p.x);c=mix(c,vec3(.03,.08,.04),smoothstep(.06,.0,l)*.7);c=mix(c,mix(vec3(.16,.36,.13),vec3(.46,.7,.27),h(k+4.))*(1.-.4*smoothstep(.03,.0,abs(p.y)))*(.7+.15*q),smoothstep(.0,-.03,l));}
      float o=1.-.94*smoothstep(.94,1.,sin(t*.42));for(int i=0;i<2;i++){float m=float(i)*2.-1.;vec2 p=(u-vec2(w*.68+m*.17,.55))*vec2(1.,1./o);float d=length(p*vec2(1.15,.9));c=mix(c,vec3(.04,.08,.04),smoothstep(.15,.13,d));c=mix(c,vec3(.93,.92,.78),smoothstep(.125,.11,d));vec2 e=p-vec2(.04*sin(t*.3),0.);c=mix(c,vec3(.09,.07,.12),smoothstep(.06,.05,length(e)));}return c;`,
    veil: .52, grain: { c: 9, f: 'dash', vx: 90, vy: 20, g: 160 },
  },
  // тень на гончарном круге: вертится, а с одного бока уже золото
  creation: {
    gl: `float x=u.x/w,R=.32+.1*sin(u.y*5.+.8)+.03*sin(u.y*13.),X=(x-.5)/R*.72,e=smoothstep(1.,.96,abs(X)),s=n(vec2(asin(clamp(X,-1.,1.))*2.2+t*.32,floor(u.y*9.)*3.1));vec3 c=mix(vec3(.08,.05,.15),vec3(.16,.11,.28),fb(u*2.));vec3 D=mix(vec3(.2,.14,.36),vec3(.5,.42,.74),s*sqrt(max(0.,1.-X*X))),G=mix(vec3(.38,.22,.05),vec3(.95,.72,.26),.25+.75*exp(-pow((X+.35)*2.6,2.)));float q=.5+.12*sin(t*.22)+.05*n(vec2(u.x*6.,t*.2));c=mix(c,mix(G,D,smoothstep(q-.03,q+.03,u.y)),e);c+=e*smoothstep(.03,.0,abs(u.y-q))*vec3(.4,.34,.3);c*=1.-.28*e*smoothstep(.44,.5,abs(fract(u.y*9.)-.5));return c;`,
    veil: .52, grain: { c: 9, f: 'shard', vx: 130, vy: 10, g: 260 },
  },
};
