// МАТЕРИАЛЫ ЖРЕЦА, ЧАСТЬ ПЕРВАЯ (заход 3, порция 5.6): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: в ящике листаются карточки, мысли бегут строками, под плащом складки. Все спокойные.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // картотека: корешки карточек стоят рядами в глубину, ряд за рядом медленно переваливается вперёд
  'knowledge-of-the-ages': {
    gl: `vec3 c=vec3(.09,.055,.03);
      for(int i=0;i<6;i++){float q=(float(i)+fract(t*.11))/6.,id=mod(float(i)-floor(t*.11),23.),y=mix(1.02,-.12,q);
      float top=y,x=u.x/w,tab=.16+.62*h(vec2(id,3.)),m=smoothstep(.0,.02,top-u.y),tb=smoothstep(.1,.085,abs(x-tab))*smoothstep(.0,.02,top+.13-u.y);
      vec3 pap=mix(vec3(.4,.28,.15),vec3(.52,.42,.27),h(vec2(id,9.)))*mix(.42,1.,q);c=mix(c,pap*(.86+.2*n(u*9.+id*7.)),max(m,tb));
      c-=smoothstep(.02,.0,abs(u.y-top+.075))*m*vec3(.16,.14,.12)*step(.1,x)*step(x,.9);c+=smoothstep(.018,.0,abs(u.y-top))*vec3(.14,.11,.07)*(1.-tb);}
      return c;`,
    veil: .5, grain: { c: 9, f: 'pane', vx: 70, vy: -120, g: 130 },
  },
  // чужие мысли: строки быстрого почерка бегут в разные стороны, одна ближе, другие глубже
  'read-thoughts': {
    gl: `vec3 c=mix(vec3(.035,.05,.12),vec3(.09,.12,.25),fb(u*1.7+vec2(t*.04,0.)));
      for(int i=0;i<5;i++){float q=float(i),s=mod(q,2.)<.5?1.:-1.,y=.12+q*.19,x=u.x*(3.2+q*.5)+s*t*(.1+.026*q)+q*11.,wd=smoothstep(.2,.34,n(vec2(x*.55,q*3.)));
      float z=n(vec2(x*4.3,q*5.)),l=y+.05*(z-.5)+(.008+.05*z*z)*sin(x*15.+4.*n(vec2(x*2.1,q+9.)));c+=smoothstep(.05,.004,abs(u.y-l))*wd*mix(vec3(.2,.28,.52),vec3(.5,.62,.86),fract(q*.37+.2));}
      return c;`,
    veil: .46, grain: { c: 10, f: 'dash', vx: 210, vy: -30, g: 0 },
  },
  // видения прошлого: выцветшая сепия, пыль поднимается вверх, а не падает, края выгорели
  'visions-of-the-past': {
    gl: `vec2 p=u-vec2(w*.5,.5);float e=length(p*vec2(1.5/w,1.25)),f=fb(u*1.5+vec2(0.,-t*.05));
      vec3 c=mix(vec3(.4,.3,.17),vec3(.17,.105,.055),smoothstep(.15,.95,e+.3*f-.12));c*=.88+.12*sin(u.x*1.1+t*.2);
      for(int i=0;i<2;i++){float q=float(i);vec2 a=u*(5.+q*3.)+vec2(sin(t*.23+q)*.4,-t*(.32+.14*q)),j=floor(a),b=fract(a)-.5;float z=h(j+q*19.),z2=h(j*1.7+q*7.+3.);c+=smoothstep(.1+.1*z2,.0,length(b-(vec2(z2,fract(z*37.))-.5)*.66))*step(.8,z)*vec3(.32,.24,.14);}
      float sc=floor(u.x*31.+4.);c+=step(.965,h(vec2(sc,2.)))*vec3(.035,.028,.018);
      return c;`,
    veil: .44, grain: { c: 11, f: 'puff', vx: 40, vy: -150, g: -60 },
  },
  // венец света: из-под нижнего края медленно ходят широкие лучи, основа остаётся тёмной
  'corona-of-light': {
    gl: `vec2 p=u-vec2(w*.5,-.55);float a=atan(p.x,p.y),r=length(p),s=0.;
      s+=pow(.5+.5*sin(a*9.+t*.21),5.)+.7*pow(.5+.5*sin(a*14.-t*.16+1.7),7.);
      vec3 c=mix(vec3(.15,.085,.03),vec3(.05,.035,.05),u.y);c+=s*vec3(.46,.31,.11)*smoothstep(1.75,.55,r);c+=smoothstep(.95,.5,r)*vec3(.34,.21,.07);
      return c;`,
    veil: .44, grain: { c: 9, f: 'dash', vx: 60, vy: -210, g: -30 },
  },
  // платье обманщика: ромбы арлекина в полутени, свет из-под полы проходит по ним наискось
  'blessing-of-the-trickster': {
    gl: `vec2 q=vec2(u.x*2.3+.05*sin(u.y*5.+t*.5),u.y*1.55+.04*sin(u.x*3.-t*.4)),r=vec2(q.x+q.y,q.x-q.y),i=floor(r),f=abs(fract(r)-.5);
      float m=mod(i.x+i.y,2.),g=.5+.5*sin(u.x*1.2-u.y*1.4-t*.32);vec3 c=mix(vec3(.13,.055,.2),vec3(.055,.14,.115),m);
      c*=.62+.95*g*g;float e=.5-max(f.x,f.y);c+=smoothstep(.05,.012,e)*vec3(.3,.23,.1)*(.35+.65*g);
      return c;`,
    veil: .42, grain: { c: 10, f: 'pane', vx: 120, vy: -90, g: 120 },
  },
  // двойник: дым, одинаковый по обе стороны от середины, и между половинами тонкий шов
  'invoke-duplicity': {
    gl: `float x=abs(u.x-w*.5);vec2 p=vec2(x,u.y)*1.9;float f=fb(p+vec2(-t*.09,t*.03)+.7*fb(p*1.4+t*.05)),g=fb(p*1.7+vec2(t*.05,-t*.07)+4.);
      vec3 c=mix(vec3(.09,.035,.13),vec3(.46,.17,.44),smoothstep(.3,.78,f));c=mix(c,vec3(.17,.12,.34),.55*smoothstep(.42,.8,g));
      c+=smoothstep(.03,.0,x)*vec3(.3,.2,.34)*(.6+.4*sin(u.y*5.+t*.6));
      return c;`,
    veil: .46, grain: { c: 9, f: 'puff', vx: 160, vy: -20, g: 0 },
  },
  // плащ теней: тёмно-лиловая ткань лежит тяжёлыми складками, они едва дышат
  'cloak-of-shadows': {
    gl: `float a=u.x*1.55+.42*u.y*sin(u.x*.9+1.)+.16*sin(u.y*2.2+t*.22),f=.5+.5*sin(a*4.2+.5*sin(t*.17+u.x)),h2=.5+.5*sin(a*9.1+2.+t*.09);
      vec3 c=mix(vec3(.018,.012,.04),vec3(.2,.15,.36),pow(f,2.2));c+=pow(h2,6.)*vec3(.075,.06,.13);c*=.72+.42*u.y;c+=smoothstep(.07,.0,abs(f-.93))*vec3(.08,.07,.15);
      return c;`,
    veil: .38, grain: { c: 8, f: 'puff', vx: 90, vy: 40, g: 120 },
  },
  // отречение: дуги рун поворачиваются навстречу друг другу, как кольца замка
  'arcane-abjuration': {
    gl: `vec2 p=u-vec2(w*.5,.5);float r=length(p),a=atan(p.y,p.x);vec3 c=mix(vec3(.13,.1,.3),vec3(.045,.04,.12),smoothstep(.1,1.5,r));
      for(int i=0;i<4;i++){float q=float(i),z=.24+q*.33,s=mod(q,2.)<.5?1.:-1.,b=a*(3.+q*2.)/6.2832+s*t*(.05+.012*q),k=floor(b*3.),f=fract(b*3.);
      float d=abs(r-z);c+=smoothstep(.022,.0,abs(d-.085))*vec3(.25,.22,.5);float g=step(.22,h(vec2(mod(k,(3.+q*2.)*3.),q)))*smoothstep(.0,.1,f-.2)*smoothstep(.0,.1,.8-f);c+=smoothstep(.055,.02,d)*g*vec3(.42,.38,.78);}
      return c;`,
    veil: .44, grain: { c: 11, f: 'hex', vx: 110, vy: -110, g: 40 },
  },
  // благословлённое оружие: кованая сталь, следы молота, в глубине ещё горячие прожилки
  'blessing-of-the-forge': {
    gl: `vec2 p=u*vec2(2.7,3.1),g=floor(p),f=fract(p);float b=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 q=vec2(float(i),float(j));float z=length(q+.25+.5*vec2(h(g+q),h(g+q+17.))-f);b=max(b,smoothstep(.62,.1,z)*(.6+.4*h(g+q+5.)));}
      vec3 c=mix(vec3(.12,.125,.14),vec3(.35,.36,.4),b)*(.85+.3*u.y);float v=abs(fb(u*1.7+vec2(3.,t*.02))-.47),k=.7+.3*sin(t*.6+u.x*2.);
      c+=smoothstep(.1,.0,v)*vec3(.42,.13,.03)*k;c+=smoothstep(.022,.0,v)*vec3(.42,.27,.1)*k;
      return c;`,
    veil: .44, grain: { c: 10, f: 'ember', vx: 130, vy: -120, g: 160 },
  },
  // благословлённый доспех: стальные пластины внахлёст на заклёпках, в щелях догорает жар горна
  'blessing-of-the-forge-armor': {
    gl: `float y=u.y*2.6,i=floor(y),f=fract(y),x=u.x*1.35+.5*mod(i,2.),j=floor(x),g=fract(x);vec3 c=mix(vec3(.13,.14,.17),vec3(.4,.43,.49),smoothstep(.0,.95,f))*(.84+.26*h(vec2(i,j)));
      float s=min(f,min(g,1.-g)*.74),k=.68+.32*sin(t*.55+j*1.7+i);c*=.5+.5*smoothstep(.0,.13,s);c+=smoothstep(.13,.0,s)*vec3(.5,.17,.04)*k;c+=smoothstep(.03,.0,s)*vec3(.3,.18,.06)*k;
      vec2 q=vec2((min(g,1.-g)-.15)*.74,(f-.74)*.385);float d=length(q);c=mix(c,vec3(.56,.58,.62)*(1.+q.y*7.),smoothstep(.055,.04,d));c*=1.-.4*smoothstep(.02,.0,abs(d-.058));
      return c;`,
    veil: .44, grain: { c: 11, f: 'shard', vx: 110, vy: -60, g: 300 },
  },
};
