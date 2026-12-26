// МАТЕРИАЛЫ ОБЩИХ ДЕЙСТВИЙ. Подготовка: лук, что натянули сценой (basic.js), так и остался натянутым под стеклом кнопки.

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
      c+=s*vec3(.62,.44,.2)+g*vec3(.34,.19,.05);
      c+=smoothstep(.5,.0,length(vec2((1.-k)*w*.8,y)))*vec3(.4,.26,.09);
      return c;`,
    veil: .4, grain: { c: 7, f: 'dash', vx: 260, vy: -10, g: 20 },
  },
};
