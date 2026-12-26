// МАТЕРИАЛЫ ОБЩИХ ДЕЙСТВИЙ: горят в шторке «Общие действия», пока дело держится. Подготовка: лук, что натянули сценой (basic.js), так и остался натянутым под стеклом кнопки.

/** @type {Record<string, import('../glass-mats.js').Mat>} */
export const MATS = {
  // тетивы сходятся в одну точку справа, где их держат пальцы; от неё по каждой медленно бежит напряжение
  ready: {
    gl: `vec3 c;
      float k=clamp(u.x/w,0.,1.),y=u.y-.5;
      float wood=fb(vec2(u.x*1.1,u.y*7.));
      c=mix(vec3(.13,.07,.03),vec3(.36,.2,.08),wood);
      float s=0.,g=0.;
      for(int i=0;i<4;i++){float q=float(i)-1.5;
      float line=q*.34*(1.-k*.93)+.008*sin(t*2.1+q*2.+u.x*3.)*(1.-k);
      float d=abs(y-line);
      s+=smoothstep(.055,.0,d);
      g+=smoothstep(.2,.0,d)*(.5+.5*sin(k*7.+t*1.1+q*1.3));}
      c+=s*vec3(.4,.26,.1)+g*vec3(.16,.08,.02);
      c+=smoothstep(.5,.0,length(vec2((1.-k)*w*.8,y)))*vec3(.16,.09,.03);
      c=min(c,vec3(.74,.46,.2));
      return c;`,
    veil: .4, grain: { c: 7, f: 'dash', vx: 260, vy: -10, g: 20 },
  },
  // уклонение: струи воздуха огибают того, кто всё время уходит в сторону
  dodge: {
    gl: `vec3 c;
      vec2 q=vec2(w*(.5+.18*sin(t*.5)),.5);
      vec2 d=u-q; float r=length(d*vec2(.8,1.25));
      float y=u.y+sign(d.y)*.3*exp(-r*r*5.);
      float a=fb(vec2(u.x*.9-t*.22,y*8.));
      c=mix(vec3(.05,.12,.16),vec3(.16,.42,.5),smoothstep(.25,.75,a));
      c+=smoothstep(.55,.8,a)*vec3(.32,.42,.4);
      c*=1.-.45*exp(-r*r*7.);
      return c;`,
    veil: .4, grain: { c: 7, f: 'dash', vx: 260, vy: -20, g: 10 },
  },
  // рывок: пыль дороги, что ещё стелется следом за бегущим, гуще у земли
  dash: {
    gl: `vec3 c;
      float f=fb(vec2(u.x*1.5+t*.34,u.y*3.)+fb(u*2.2+t*.1)*.7);
      float low=smoothstep(1.05,.0,u.y);
      c=mix(vec3(.12,.08,.05),vec3(.52,.36,.2),smoothstep(.2,.75,f)*low+.12);
      c+=smoothstep(.62,.8,f)*low*vec3(.34,.26,.15);
      return c;`,
    veil: .4, grain: { c: 7, f: 'puff', vx: 240, vy: -30, g: -6 },
  },
  // отход: волна отлива уходит от берега, за ней остаётся мокрый песок
  disengage: {
    gl: `vec3 c;
      float k=u.x/w,e=.52+.2*sin(t*.42)+.07*fb(vec2(u.y*3.,t*.16));
      float f=fb(vec2(u.x*2.4+t*.16,u.y*3.4));
      vec3 sea=mix(vec3(.04,.13,.18),vec3(.12,.36,.42),f),sand=mix(vec3(.15,.12,.09),vec3(.36,.29,.2),fb(u*6.));
      c=mix(sand,sea,smoothstep(e-.05,e+.05,k));
      c+=smoothstep(.09,.0,abs(k-e))*(.35+.5*f)*vec3(.6,.68,.66);
      return c;`,
    veil: .4, grain: { c: 7, f: 'puff', vx: 230, vy: 10, g: 60 },
  },
  // укрытие наполовину: низкая каменная стена, за ней открытое небо с медленными облаками
  'cover-half': {
    gl: `vec3 c;
      float row=floor(u.y*4.),x=u.x*1.7+.5*mod(row,2.);
      vec2 b=abs(fract(vec2(x,u.y*4.))-.5);
      float gap=max(smoothstep(.44,.5,b.x),smoothstep(.36,.48,b.y));
      vec3 stone=mix(vec3(.2,.19,.2),vec3(.4,.37,.34),h(vec2(floor(x),row))*.6+.4*fb(u*7.))*(1.-.65*gap);
      vec3 sky=mix(vec3(.07,.1,.2),vec3(.24,.32,.46),fb(vec2(u.x*1.2-t*.12,u.y*2.2)));
      c=mix(stone,sky,smoothstep(.49,.52,u.y));
      return c;`,
    veil: .4, grain: { c: 7, f: 'shard', vx: 150, vy: -30, g: 240 },
  },
  // укрытие на три четверти: сплошная кладка с бойницей, в щели живой дневной свет
  'cover-three': {
    gl: `vec3 c;
      float row=floor(u.y*4.),x=u.x*1.7+.5*mod(row,2.);
      vec2 b=abs(fract(vec2(x,u.y*4.))-.5);
      float gap=max(smoothstep(.44,.5,b.x),smoothstep(.36,.48,b.y));
      c=mix(vec3(.17,.16,.18),vec3(.37,.34,.32),h(vec2(floor(x),row))*.6+.4*fb(u*7.))*(1.-.65*gap);
      float d=abs(u.x-w*.8),l=smoothstep(.13,.09,d)*smoothstep(.46,.38,abs(u.y-.5));
      float day=.75+.25*fb(vec2(t*.2,u.y*2.));
      c=mix(c,vec3(.56,.4,.2)*day,l);
      c+=exp(-d*3.2)*.16*day*vec3(1.,.72,.38);
      return c;`,
    veil: .4, grain: { c: 7, f: 'shard', vx: 150, vy: -30, g: 240 },
  },
};
