// МАТЕРИАЛЫ ПЛУТА (заход 1, порция 3.8): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: после отхода плитка в складках плаща, после прицеливания в ней стоит точка прицела, на враге петля.
// Все спокойные: стекло без надобности не греет.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // ночная мостовая уходит назад под быстрыми ногами, в ней тёплые отсветы окон
  'cunning-dash': {
    gl: `vec2 p=vec2(u.x*1.7+t*.42,u.y*2.3);p.x+=.5*mod(floor(p.y),2.);vec2 i=floor(p),f=fract(p)-.5;
      float d=max(abs(f.x)*.95,abs(f.y)),s=smoothstep(.49,.36,d),l=h(i);
      vec3 c=mix(vec3(.05,.045,.07),mix(vec3(.13,.12,.18),vec3(.22,.2,.28),l),s);
      c+=s*smoothstep(.55,.95,n(vec2(p.x*.5,p.y*.45)))*vec3(.5,.3,.1);
      return c;`,
    veil: .42, grain: { c: 8, f: 'dash', vx: 300, vy: -30, g: 80 },
  },
  // складки зелёного плаща: плитка завернулась в него, фибула держит
  'cunning-disengage': {
    gl: `float a=u.x*1.5+u.y*1.25+.22*sin(u.y*2.3+t*.35),f=.5+.5*sin(a*3.6+.7*sin(a*1.4+t*.18));
      vec3 c=mix(vec3(.03,.09,.075),vec3(.2,.38,.32),f*f);c*=.75+.35*u.y;
      vec2 q=(u-vec2(w*.5,.86))*vec2(1.,1.);float r=length(q);c=mix(c,vec3(.72,.52,.2),smoothstep(.13,.09,r));c=mix(c,vec3(.3,.18,.06),smoothstep(.07,.04,r));
      return c;`,
    veil: .42, grain: { c: 9, f: 'pane', vx: 150, vy: -40, g: 150 },
  },
  // глубокий вдох: всё тёмное и тихое, в середине стоит точка прицела
  'steady-aim': {
    gl: `vec2 p=u-vec2(w*.5+.02*sin(t*.7),.5+.03*sin(t*.5));float r=length(p),b=.5+.5*sin(t*.55);
      vec3 c=mix(vec3(.24,.17,.08),vec3(.035,.045,.075),smoothstep(.1,1.15+.18*b,r));
      float x=smoothstep(.045,.015,min(abs(p.x),abs(p.y)))*smoothstep(.16,.22,r)*smoothstep(.62,.5,r);
      c+=x*vec3(.6,.46,.2);c+=smoothstep(.05,.02,abs(r-.36))*vec3(.4,.31,.14);c+=smoothstep(.075,.03,r)*vec3(.75,.42,.12);
      return c;`,
    veil: .42, grain: { c: 7, f: 'dash', vx: 260, vy: -20, g: 40 },
  },
  // пальцы призрачной руки барабанят изнутри по стеклу
  'versatile-trickster': {
    gl: `vec3 c=mix(vec3(.03,.07,.14),vec3(.07,.16,.27),fb(u*1.8+vec2(t*.06,-t*.04)));
      for(int i=0;i<5;i++){float q=float(i),k=.5+.5*sin(t*1.05-q*1.15);vec2 p=u-vec2(w*.5+(q-2.)*.44,.46+.17*sin(q*1.05)+.05*k);
      p.x*=1.25;p.y*=.78;float d=length(p);c+=smoothstep(.27,.05,d)*vec3(.12,.34,.46)*(.55+.45*k);c+=smoothstep(.05,.0,abs(d-.2-.03*k))*vec3(.13,.3,.38)*k;}
      return c;`,
    veil: .42, grain: { c: 7, f: 'puff', vx: 130, vy: -80, g: -30 },
  },
  // расколотый фарфор: маска снята, под трещинами то, что прятали
  'insightful-fighting': {
    gl: `vec2 p=u*vec2(1.35,1.9),i=floor(p),f=fract(p);float a=9.,b=9.;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h(i+g),h(i+g+17.3))*.8+.1;float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}
      float e=smoothstep(.16,.03,b-a),z=.5+.5*sin(t*.5+u.x*1.1);
      vec3 c=mix(vec3(.33,.29,.26),vec3(.46,.41,.37),fb(u*2.2));c=mix(c,mix(vec3(.2,.03,.05),vec3(.62,.13,.13),z),e);
      return c;`,
    veil: .46, grain: { c: 9, f: 'shard', vx: 170, vy: -60, g: 260 },
  },
  // верёвочная сеть на листве: цель в силке
  'ambush-master': {
    gl: `float s=.03*sin(t*.5+u.y*2.);vec2 p=vec2(u.x+u.y+s,u.x-u.y-s)*1.45,f=abs(fract(p)-.5);
      vec3 c=mix(vec3(.03,.075,.03),vec3(.14,.27,.09),fb(u*3.+vec2(t*.05,0.)));
      float A=smoothstep(.1,.055,f.x),B=smoothstep(.1,.055,f.y),ta=.6+.4*sin((p.y)*22.),tb=.6+.4*sin((p.x)*22.);
      c=mix(c,vec3(.44,.32,.17)*ta,A);c=mix(c,vec3(.5,.37,.2)*tb,B);c=mix(c,vec3(.6,.46,.26),smoothstep(.17,.1,length(f)));
      return c;`,
    veil: .44, grain: { c: 7, f: 'dash', vx: 150, vy: -70, g: 210 },
  },
  // два удара в одном: два стальных росчерка, один бежит следом за другим
  'sudden-strike': {
    gl: `vec3 c=mix(vec3(.045,.05,.085),vec3(.11,.1,.16),fb(u*2.));
      for(int i=0;i<2;i++){float s=float(i)*2.-1.,x=u.x-w*(.5+s*.17),y=u.y-.5,d=abs(x*.5+s*y*.62+.16*y*y),q=clamp(.5+y*.95,0.,1.);
      float g=.5+.5*sin(q*3.+t*.95-float(i)*1.2);float th=.13*sin(q*3.14);
      c+=smoothstep(th,th*.25,d)*mix(vec3(.24,.29,.4),vec3(.62,.68,.8),g*g);c+=smoothstep(.3,.0,d)*vec3(.09,.06,.03);}
      return c;`,
    veil: .42, grain: { c: 6, f: 'dash', vx: 320, vy: -40, g: 30 },
  },
  // лайка перчатки: строчка бежит по шву, под ней алая подкладка
  panache: {
    gl: `float y=.5+.24*sin(u.x*1.35+t*.22),d=u.y-y;
      vec3 a=mix(vec3(.3,.05,.08),vec3(.52,.12,.15),.5+.5*sin(u.x*6.+u.y*2.+t*.25)),b=mix(vec3(.4,.35,.3),vec3(.52,.47,.4),fb(u*3.));
      vec3 c=mix(b,a,smoothstep(-.03,.03,d));c*=1.-.45*smoothstep(.09,.0,abs(d));
      float l=abs(d+.15),k=smoothstep(.28,.4,abs(fract(u.x*3.1)-.5));c=mix(c,vec3(.78,.58,.22),smoothstep(.05,.02,l)*k);
      return c;`,
    veil: .46, grain: { c: 9, f: 'pane', vx: 170, vy: -90, g: 190 },
  },
  // золочёный шнур, перевитый на винный шёлк
  'elegant-maneuver': {
    gl: `float s=.12*sin(t*.55+u.x*1.2);vec3 c=mix(vec3(.12,.03,.07),vec3(.32,.08,.15),.5+.5*sin(u.x*3.2-u.y*1.5+t*.2));
      for(int i=0;i<2;i++){float p=float(i)*3.1416,y=.5+s+.23*sin(u.x*2.5+p+t*.28),z=cos(u.x*2.5+p+t*.28),d=abs(u.y-y);
      float r=.13+.025*z,m=smoothstep(r,r-.05,d);vec3 g=mix(vec3(.34,.2,.05),vec3(.74,.55,.22),.5+.5*sin((u.x*1.4+(u.y-y)*1.5)*9.));
      c=mix(c,g*(.72+.28*z)*(1.-.5*d/r),m);}
      return c;`,
    veil: .44, grain: { c: 7, f: 'dash', vx: 200, vy: -60, g: 120 },
  },
  // из темноты проступают лица, шевелят губами и тонут
  'whispers-of-the-dead': {
    gl: `vec3 c=mix(vec3(.025,.06,.07),vec3(.08,.17,.18),fb(u*1.7+vec2(t*.05,-t*.07)));
      for(int i=0;i<3;i++){float q=float(i),a=.5+.5*sin(t*.42+q*2.1),m=.5+.5*sin(t*1.1+q*1.7);vec2 p=u-vec2(w*(.2+.3*q)+.05*sin(t*.3+q),.5+.05*cos(t*.36+q*2.));
      float f=smoothstep(.42,.24,length(p*vec2(1.2,.86)));vec3 z=vec3(.33,.5,.49);
      float e=smoothstep(.1,.05,length((vec2(abs(p.x)-.115,p.y-.07))*vec2(1.,.75))),o=smoothstep(.09,.04,length((p-vec2(0.,-.18))*vec2(1.,1.25-.45*m)));
      z=mix(z,vec3(.03,.08,.09),max(e,o));c=mix(c,z,f*a*.9);}
      return c;`,
    veil: .42, grain: { c: 8, f: 'puff', vx: 110, vy: -70, g: -40 },
  },
  // кладка, сквозь которую плывёт бесплотное: там, где оно, стена прозрачна
  'ghost-walk': {
    gl: `vec2 p=vec2(u.x*1.9,u.y*3.);p.x+=.5*mod(floor(p.y),2.);vec2 i=floor(p),f=fract(p);
      float m=min(min(f.x,1.-f.x)*1.1,min(f.y,1.-f.y)),s=smoothstep(.03,.12,m);
      vec3 b=mix(vec3(.06,.07,.09),mix(vec3(.16,.17,.21),vec3(.24,.24,.28),h(i)),s);
      float x=w*.5+w*.36*sin(t*.33),g=length((u-vec2(x,.5+.08*sin(t*.6)))*vec2(.8,.92));float k=smoothstep(.62,.12,g);
      vec3 z=mix(vec3(.12,.3,.31),vec3(.42,.64,.62),smoothstep(.45,.1,g));
      return mix(b,z*(.86+.14*s),k*.88);`,
    veil: .42, grain: { c: 9, f: 'puff', vx: 120, vy: -30, g: -20 },
  },
  // зеркальные грани: каждая отражает не то, что перед ней, и плитку глаз проскакивает
  'psychic-veil': {
    gl: `vec2 p=vec2(u.x*2.1+u.y*.5,u.y*2.1),i=floor(p),f=fract(p);float s=step(f.x+f.y,1.),q=h(i+s*13.),a=.5+.5*sin(t*.62+q*6.28);
      vec3 c=mix(vec3(.13,.05,.23),vec3(.45,.21,.56),a*a);c=mix(c,vec3(.62,.38,.62),smoothstep(.75,1.,a)*.6);
      float e=min(abs(f.x+f.y-1.)*.7,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));c+=smoothstep(.07,.0,e)*vec3(.3,.2,.34);
      return c;`,
    veil: .44, grain: { c: 9, f: 'shard', vx: 190, vy: -70, g: 50 },
  },
};
