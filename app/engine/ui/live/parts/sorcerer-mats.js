// МАТЕРИАЛЫ ЧАРОДЕЯ, ОСТАЛЬНЫЕ ИСТОКИ (заход 1, порция 3.10): чем живёт плитка, пока сила действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: хвост ушёл под плитку и остался чешуёй, серп растаял и остался серпами, капли висят.
// Все спокойные: стекло без надобности не греет.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // ── дракон ──
  // крупная чешуя внахлёст, по ней медленно ходит жар
  'elemental-affinity-res': {
    gl: `vec2 p=vec2(u.x*2.7,u.y*2.9);float r=floor(p.y);p.x+=mod(r,2.)*.5;vec2 f=vec2(fract(p.x)-.5,fract(p.y));float d=length(f*vec2(1.,.92)-vec2(0.,.92)),a=.5+.5*sin(u.x*1.4+u.y*2.-t*.55);
      vec2 q=vec2(p.x+.5,p.y-1.);vec3 c=mix(vec3(.2,.08,.04),vec3(.5,.24,.08),clamp(1.-f.y+.2*h(floor(p)),0.,1.));c*=.72+.5*a;
      c=mix(c,vec3(.07,.03,.02),smoothstep(.7,.84,d));c+=smoothstep(.1,.0,abs(d-.62))*vec3(.3,.18,.06)*(.4+.6*a);return c;`,
    veil: .46, grain: { c: 9, f: 'pane', vx: 170, vy: -60, g: 150 },
  },
  // перепонка крыла на просвет: пальцы веером и жилки, кровь под кожей
  'dragon-wings': {
    gl: `vec2 p=vec2(u.x-w*.06,1.18-u.y);float a=atan(p.x,p.y),r=length(p),k=a*4.3+.05*sin(t*.6+r*2.),s=abs(fract(k)-.5);
      float v=abs(fb(vec2(k*1.6,r*3.4))-.5);vec3 c=mix(vec3(.2,.05,.05),vec3(.5,.17,.1),smoothstep(.0,.5,s)*(.65+.35*sin(r*1.7-t*.5)));
      c+=smoothstep(.05,.0,v)*vec3(.2,.05,.03);c=mix(c,vec3(.36,.24,.17),smoothstep(.43,.48,s));return c;`,
    veil: .44, grain: { c: 9, f: 'pane', vx: 210, vy: -110, g: 40 },
  },
  // золотое дыхание: тёплые волны расходятся от середины и гаснут
  'draconic-presence-awe': {
    gl: `vec2 p=vec2(u.x-w*.5,(u.y-.45)*1.3);float r=length(p)+.16*fb(p*2.4+t*.05),b=.5+.5*sin(r*5.2-t*.9);vec3 c=mix(vec3(.2,.11,.03),vec3(.52,.34,.1),b*b);
      float z=abs(fract(atan(p.y,p.x)*3.5+r*.6)-.5);c+=smoothstep(.12,.02,z)*smoothstep(.2,.9,r)*vec3(.14,.1,.03);return c;`,
    veil: .46, grain: { c: 7, f: 'ember', vx: 60, vy: -120, g: -60 },
  },
  // чёрная корка, под ней жар; три борозды от когтей дышат
  'draconic-presence-fear': {
    gl: `float f=fb(u*vec2(2.6,3.)),k=smoothstep(.07,.0,abs(f-.48));vec3 c=mix(vec3(.05,.03,.04),vec3(.15,.06,.05),f);c+=k*vec3(.3,.08,.02);
      float g=.72+.28*sin(t*1.1),x=u.x-w*.5+(u.y-.5)*.5;for(int i=0;i<3;i++){float d=abs(x-(float(i)-1.)*.42-.05*sin(u.y*5.+float(i))),e=.075*smoothstep(.0,.22,u.y)*smoothstep(1.,.62,u.y);
      c=mix(c,vec3(.72,.24,.06)*g,smoothstep(e,e*.4,d)*step(.004,e));c+=smoothstep(e+.16,e,d)*vec3(.17,.04,.01)*g;}return c;`,
    veil: .42, grain: { c: 8, f: 'ember', vx: 190, vy: -30, g: 120 },
  },
  // ── божественная душа ──
  // перья в три ряда, кромки светятся; крыло дышит
  'otherworldly-wings': {
    gl: `vec2 p=vec2(u.x*3.+u.y*1.7,u.y*2.6+.3);float r=floor(p.y);p.x+=mod(r,2.)*.5;vec2 f=vec2(fract(p.x)-.5,fract(p.y));float e=f.y-(1.-2.4*f.x*f.x);
      vec3 c=mix(vec3(.3,.27,.24),vec3(.54,.5,.42),1.-f.y);c+=smoothstep(.06,.0,abs(f.x))*vec3(.1,.09,.05);c=mix(c,vec3(.2,.15,.1),smoothstep(-.02,.05,e));c+=smoothstep(.09,.0,abs(e+.04))*vec3(.18,.14,.05);
      c*=.86+.16*sin(u.x*1.5+u.y*.8-t*.6);return c;`,
    veil: .5, grain: { c: 9, f: 'pane', vx: 120, vy: -120, g: 30 },
  },
  // ── тень ──
  // тёмная шерсть, из неё смотрят волчьи глаза: медленно моргают
  'hound-of-ill-omen': {
    gl: `float s=n(vec2(u.x*13.+u.y*4.,u.y*2.4+u.x)),z=n(vec2(u.x*5.,u.y*1.6));vec3 c=mix(vec3(.04,.03,.08),vec3(.2,.15,.33),s*.6+z*.35);
      float l=smoothstep(.0,.6,abs(sin(t*.22)));for(int i=0;i<2;i++){float m=float(i)*2.-1.;vec2 d=vec2(u.x-w*.5-m*.32,u.y-.56);d.y-=m*d.x*.35;float e=length(d*vec2(1.,2.5/max(.08,l)));
      c+=smoothstep(.3,.05,e)*vec3(.2,.1,.32);c=mix(c,vec3(.72,.5,.95),smoothstep(.14,.09,e));c=mix(c,vec3(.05,.02,.1),smoothstep(.045,.02,length(d*vec2(1.6,.7)))*l);}return c;`,
    veil: .42, grain: { c: 7, f: 'puff', vx: 210, vy: -20, g: 60 },
  },
  // чернильный дым: свернулся клубами, края лиловые
  'umbral-form': {
    gl: `vec2 q=u*1.5+vec2(t*.04,-t*.06);float a=fb(q+1.6*vec2(fb(q*1.2+t*.05),fb(q*1.2+5.))),e=smoothstep(.09,.0,abs(a-.5)),e2=smoothstep(.06,.0,abs(a-.64));
      vec3 c=mix(vec3(.03,.02,.06),vec3(.13,.09,.22),a);return c+e*vec3(.24,.17,.42)+e2*vec3(.1,.07,.18);`,
    veil: .4, grain: { c: 7, f: 'puff', vx: 60, vy: -100, g: -50 },
  },
  // ── буря ──
  // капли висят в воздухе и чуть дрожат, ни одна не падает
  'storm-guide-rain': {
    gl: `vec3 c=mix(vec3(.06,.11,.18),vec3(.17,.26,.36),u.y+.25*fb(u*2.));for(int j=0;j<2;j++){float k=float(j),s=2.6+k*1.3;vec2 p=u*vec2(s,s*.72)+k*3.7,i=floor(p),f=fract(p)-.5;vec2 o=(vec2(n(i*3.1+k),n(i*5.3+k))-.5)*.44;
      o.y+=.025*sin(t*.9+i.x*2.+i.y);vec2 d=f-o;float y=d.y+.08,x=d.x*(1.2+max(0.,y)*4.2),m=length(vec2(x,y*.8))-.15*(.7+.6*n(i*7.7));c=mix(c,vec3(.34,.5,.64)*(1.-k*.3),smoothstep(.02,-.02,m));c+=smoothstep(.05,.02,length(d-vec2(-.05,.0)))*vec3(.34);}return c;`,
    veil: .44, grain: { c: 7, f: 'shard', vx: 30, vy: -20, g: 420 },
  },
  // струи ветра завернули обратно: подковы текут справа налево
  'storm-guide-wind': {
    gl: `vec2 p=vec2(u.x-w*.72,u.y-.5);float s=p.x>0.?length(p*vec2(.8,1.)):abs(p.y),l=p.x>0.?atan(p.y,p.x)*.5:sign(p.y)*(.78-p.x),b=s*9.+.5*sin(l*2.4);float r=floor(b),y=abs(fract(b)-.5);
      float m=smoothstep(.5,.85,n(vec2(l*1.5-t*.34+r*7.,r*3.1)));vec3 c=mix(vec3(.1,.15,.2),vec3(.22,.3,.37),fb(u*2.));return c+m*smoothstep(.42,.12,y)*vec3(.26,.3,.3);`,
    veil: .44, grain: { c: 9, f: 'dash', vx: -260, vy: -30, g: 10 },
  },
  // высокое небо: перистые облака идут по кругу
  'wind-soul': {
    gl: `vec2 p=vec2(u.x-w*.5,(u.y-.5)*1.5);float r=length(p),a=atan(p.y,p.x)+t*.1/(.6+r);vec2 q=vec2(cos(a),sin(a))*r;float f=fb(vec2(a*1.6+r*1.8,r*4.4)),g=fb(q*2.2);
      vec3 c=mix(vec3(.09,.2,.36),vec3(.2,.36,.52),u.y);return c+smoothstep(.46,.78,f*.65+g*.4)*vec3(.27,.26,.22);`,
    veil: .46, grain: { c: 7, f: 'puff', vx: 160, vy: -120, g: -40 },
  },
  // ── аберрация ──
  // две волны мысли идут навстречу и складываются
  'telepathic-speech': {
    gl: `float a=length(u-vec2(.1,.5)),b=length(u-vec2(w-.1,.5)),s=sin(a*8.-t*.9)+sin(b*8.-t*.9);vec3 c=mix(vec3(.12,.04,.12),vec3(.36,.15,.32),.5+.25*s);c+=smoothstep(1.1,1.9,s)*vec3(.26,.14,.22);
      for(int i=0;i<2;i++){float d=i==0?a:b;c+=smoothstep(.22,.06,d)*vec3(.3,.14,.25);}return c;`,
    veil: .44, grain: { c: 7, f: 'puff', vx: 130, vy: -70, g: -30 },
  },
  // глаза в живой ткани: каждый смотрит в свою сторону
  'revelation-sight': {
    gl: `vec3 c=mix(vec3(.16,.05,.13),vec3(.34,.13,.27),fb(u*vec2(3.,3.4)));for(int i=0;i<6;i++){float k=float(i);vec2 o=vec2((k+.5)/6.*w,.5+.24*(mod(k,2.)*2.-1.)*(.6+.5*n(vec2(k*3.,2.))));float R=.15+.07*n(vec2(k*5.,9.));
      vec2 d=u-o;float l=smoothstep(.0,.5,abs(sin(t*.075+k*1.9)));float e=length(d*vec2(1.,1./max(.2,l)));c=mix(c,vec3(.2,.07,.16),smoothstep(R+.05,R+.01,e));c=mix(c,vec3(.56,.52,.55),smoothstep(R,R-.03,e));
      vec2 g=.4*R*vec2(sin(t*.1+k*2.4),cos(t*.09+k*1.7));float q=length(d-g);c=mix(c,vec3(.12,.42,.4),smoothstep(R*.55,R*.45,q)*smoothstep(R,R-.02,e));c=mix(c,vec3(.03,.04,.06),smoothstep(R*.28,R*.18,q)*smoothstep(R,R-.02,e));}return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: 110, vy: -40, g: 90 },
  },
  // купола медуз поднимаются, бахрома тянется следом
  'revelation-fly': {
    gl: `vec3 c=mix(vec3(.08,.04,.14),vec3(.2,.1,.3),u.y);for(int i=0;i<5;i++){float k=float(i),y=fract(n(vec2(k*3.3,1.))+t*(.013+.005*k/5.))*1.7-.35,x=(k+.5)/5.*w+.07*sin(t*.2+k*2.);vec2 d=u-vec2(x,y);float R=.17+.07*n(vec2(k*7.,3.)),b=length(d*vec2(1.,1.25))-R;
      float z=smoothstep(-.025,.025,d.y)*smoothstep(.02,-.03,b);c+=z*(vec3(.3,.13,.26)+smoothstep(-.09,.0,b)*vec3(.22,.13,.2));float q=smoothstep(-.34,.0,d.y)*step(d.y,0.),s=abs(fract(d.x*11.+.35*sin(d.y*13.+t*.35+k))-.5);c+=q*step(abs(d.x),R*.82)*smoothstep(.22,.08,s)*vec3(.24,.1,.2);}return c;`,
    veil: .44, grain: { c: 7, f: 'puff', vx: 40, vy: -130, g: -60 },
  },
  // вода с бликами на дне, по ней бегут ряды ресничек
  'revelation-swim': {
    gl: `vec2 p=u*2.3;float a=abs(n(p+vec2(t*.13,t*.08))-.5)+abs(n(p*1.6-vec2(t*.1,-t*.07)+4.)-.5);vec3 c=mix(vec3(.05,.16,.22),vec3(.11,.32,.38),u.y);c+=smoothstep(.17,.03,a)*vec3(.2,.27,.24);
      float e=min(u.y,1.-u.y),k=u.x*8.+.6*sin(u.x*2.4-t*.9)*e*5.,s=abs(fract(k)-.5);c=mix(c,vec3(.5,.26,.42),smoothstep(.25,.14,s)*smoothstep(.24,.16,e));return c;`,
    veil: .44, grain: { c: 7, f: 'puff', vx: 150, vy: -30, g: -70 },
  },
  // слизь стекает толстыми потёками, под ней пузыри
  'revelation-slick': {
    gl: `float x=u.x*2.6+.3*fb(u*2.),k=floor(x),f=fract(x)-.5,L=.28+.5*n(vec2(k*3.3,1.))+.05*sin(t*.35+k*2.),b=u.y-(1.-L),d=length(vec2(f,min(0.,b)*2.2)),m=smoothstep(.5,.4,d)*step(-.24,b);
      vec3 c=mix(vec3(.24,.08,.19),vec3(.38,.16,.3),fb(u*2.4+vec2(0.,t*.05)));c=mix(c,vec3(.52,.27,.43),m);c+=m*smoothstep(.1,.02,abs(length(vec2(f+.12,min(0.,b+.06)*2.))-.2))*vec3(.16,.14,.15);return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: 20, vy: 30, g: 300 },
  },
  // ── заводная душа ──
  // обручи небесной сферы поворачиваются один внутри другого
  'bastion-of-law': {
    gl: `vec2 p=vec2(u.x-w*.5,(u.y-.5)*1.05);vec3 c=mix(vec3(.13,.09,.04),vec3(.26,.18,.08),fb(u*vec2(2.,6.)));for(int i=0;i<4;i++){float k=float(i),a=-.7+k*.47+.12*sin(t*.22+k*2.),R=.62*w-.02*k,y=R*(.16+.12*sin(t*.2+k*1.7));vec2 q=vec2(p.x*cos(a)+p.y*sin(a),p.y*cos(a)-p.x*sin(a));
      float e=(length(q/vec2(R,y))-1.)*y,o=smoothstep(.055,.03,abs(e));c=mix(c,q.y<0.?vec3(.62,.45,.18):vec3(.36,.25,.1),o);c+=smoothstep(.016,.0,abs(e-.012))*vec3(.2,.17,.1);}return c;`,
    veil: .46, grain: { c: 8, f: 'pane', vx: 180, vy: -80, g: 220 },
  },
  // шестерни в зацеплении: идут ровно, шаг в шаг
  'trance-of-order': {
    gl: `vec3 c=mix(vec3(.09,.07,.05),vec3(.17,.13,.08),fb(u*3.));for(int i=0;i<4;i++){float k=float(i),m=mod(k,2.)*2.-1.;vec2 d=u-vec2((k+.5)/4.*w,.5+m*.17);float R=w/8.*1.07,a=atan(d.y,d.x)+m*t*.09+k*.2,z=R*(.9+.1*smoothstep(-.25,.25,sin(a*14.))),r=length(d);
      float g=smoothstep(.015,-.015,r-z);vec3 b=mix(vec3(.27,.18,.07),vec3(.52,.37,.16),.5+.5*d.y/R);float o=smoothstep(.02,-.01,abs(r-R*.52)-R*.17)*smoothstep(.2,.28,abs(fract(a*.6366)-.5));c=mix(c,b,g*(1.-o));c+=smoothstep(.02,.0,abs(r-R*.14))*vec3(.2,.15,.06);}return c;`,
    veil: .46, grain: { c: 9, f: 'hex', vx: 160, vy: -60, g: 260 },
  },
  // ── луна ──
  // лунный грунт: моря и кратеры, по ним медленно идёт свет
  'lunar-empowerment-light': {
    gl: `float m=smoothstep(.42,.62,fb(u*1.5+3.));vec3 c=mix(vec3(.5,.53,.62),vec3(.27,.31,.43),m);for(int j=0;j<2;j++){float k=float(j),s=1.7+k*1.9;vec2 p=u*s+k*5.,i=floor(p),f=fract(p)-.5;vec2 o=(vec2(n(i*3.7+k),n(i*5.9+k))-.5)*.5;float R=.14+.16*n(i*2.3+k),d=length(f-o);
      c*=1.-.3*smoothstep(R,R*.6,d);c+=smoothstep(.07,.0,abs(d-R))*(.5+.5*dot(normalize(f-o+.001),vec2(-.7,.7)))*vec3(.17,.17,.18);}return c*(.78+.22*sin(u.x*1.2-t*.4));`,
    veil: .52, grain: { c: 7, f: 'puff', vx: 80, vy: -80, g: -20 },
  },
  // затмение: чёрный круг, вокруг него живёт корона
  'lunar-phenomenon-new': {
    gl: `vec2 p=vec2(u.x-w*.5,u.y-.5);float r=length(p),a=atan(p.y,p.x),f=n(vec2(a*2.6+3.,t*.16))*.6+n(vec2(a*6.+9.,t*.2+5.))*.4,R=.39;vec3 c=mix(vec3(.03,.03,.07),vec3(.09,.1,.19),fb(u*2.4));
      float d=max(0.,r-R);c+=exp(-d*(5.5+7.*f))*step(R,r)*vec3(.44,.5,.68);c=mix(c,vec3(.02,.02,.05),smoothstep(R+.01,R-.01,r));c+=smoothstep(.022,.0,abs(r-R))*vec3(.36,.4,.5);return c;`,
    veil: .42, grain: { c: 6, f: 'puff', vx: 90, vy: -50, g: -30 },
  },
  // серебряные серпы плывут по ночи, качаясь, как люльки
  'lunar-phenomenon-crescent': {
    gl: `vec3 c=mix(vec3(.05,.07,.16),vec3(.13,.17,.32),u.y+.3*fb(u*2.+t*.03));for(int i=0;i<4;i++){float k=float(i),b=.32*sin(t*.5+k*1.9);vec2 d=u-vec2((k+.5)/4.*w,.52+.13*(mod(k,2.)*2.-1.));d=vec2(d.x*cos(b)+d.y*sin(b),d.y*cos(b)-d.x*sin(b));float R=.25+.05*n(vec2(k*3.,2.));
      float m=max(length(d)-R,R*.92-length(d-vec2(0.,R*.44)));c+=smoothstep(.14,.0,m)*vec3(.07,.09,.15);c=mix(c,vec3(.6,.66,.8),smoothstep(.015,-.015,m));}return c;`,
    veil: .46, grain: { c: 8, f: 'shard', vx: 140, vy: -90, g: 40 },
  },
};
