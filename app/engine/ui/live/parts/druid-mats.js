// МАТЕРИАЛЫ ДРУИДА (заход 1, порция 3.9): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: медведь ушёл в плитку и остался мехом, ястреб перьями, гриб нитями и спорами.
// Все спокойные: стекло без надобности не греет.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // серебряные угли очага, по ним ходит тень листвы
  'hearth-of-moonlight-and-shadow': {
    gl: `float h=fb(vec2(u.x*2.2,u.y*2.6-t*.14)+fb(u*2.+vec2(0.,-t*.1))),e=smoothstep(1.05,.1,u.y+h*.5);
      vec3 c=mix(vec3(.04,.06,.12),vec3(.24,.38,.66),e);c+=smoothstep(.62,.9,h)*e*vec3(.24,.3,.32);
      vec2 p=u*vec2(1.7,2.)+vec2(.2*sin(t*.3),.12*sin(t*.23));vec2 i=floor(p),f=fract(p)-.5;float a=n(i*3.1)*6.28;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;
      float l=smoothstep(.02,-.04,length(f*vec2(1.,2.1))-.4);c*=1.-.55*l;c+=l*smoothstep(.05,.02,abs(f.y))*vec3(.03,.07,.06);
      return c;`,
    veil: .42, grain: { c: 7, f: 'puff', vx: 120, vy: -90, g: -40 },
  },
  // густой мех: пряди лежат рядами, дыхание проходит волной
  'spirit-totem-bear': {
    gl: `float br=.5+.5*sin(u.x*1.6-t*.55);vec2 p=vec2(u.x*3.4+.5*sin(u.y*3.+u.x),u.y*2.6-u.x*.35);float r=floor(p.y),y=fract(p.y);
      float s=n(vec2(p.x*4.2+r*7.,r*3.+y*.9)),h=n(vec2(p.x*9.+r*5.,y*1.4+r));
      vec3 c=mix(vec3(.13,.06,.03),vec3(.52,.29,.11),s*.65+h*.35);c*=.6+.5*y;c*=.82+.3*br;c+=smoothstep(.72,1.,h)*vec3(.2,.13,.05);
      return c;`,
    veil: .44, grain: { c: 7, f: 'dash', vx: 150, vy: -50, g: 180 },
  },
  // перья внахлёст, на каждом тёмные полосы; по крылу проходит ветер
  'spirit-totem-hawk': {
    gl: `float w0=.03*sin(u.x*2.-t*.8);vec2 p=vec2(u.x*2.4+u.y*.9,u.y*2.2+w0*3.);float r=floor(p.y);p.x+=mod(r,2.)*.5;vec2 f=vec2(fract(p.x)-.5,fract(p.y));
      float e=f.y-(1.-1.9*f.x*f.x),b=smoothstep(.3,.6,sin((f.y+abs(f.x)*.5)*17.));vec3 c=mix(vec3(.2,.3,.4),vec3(.42,.54,.62),f.y);
      c=mix(c,vec3(.1,.17,.25),b*.6);c+=smoothstep(.05,.01,abs(f.x))*vec3(.16,.18,.18);c=mix(c,vec3(.06,.1,.16),smoothstep(-.02,.1,e));c*=.86+.2*sin(u.x*1.7-t*.8);
      return c;`,
    veil: .44, grain: { c: 9, f: 'pane', vx: 230, vy: -90, g: 60 },
  },
  // перламутр: виток рога, цвет медленно переходит из лилового в бирюзовый
  'spirit-totem-unicorn': {
    gl: `vec2 p=vec2(u.x-w*.5,(u.y-.5)*1.25);float r=length(p),a=atan(p.y,p.x),s=.5+.5*sin(a*2.-log(r+.12)*6.5+t*.35);
      vec3 q=.5+.5*cos(vec3(0.,2.1,4.2)+r*2.4+s*1.4+t*.18);vec3 c=mix(vec3(.2,.2,.34),vec3(.4,.38,.52),s)+(q-.5)*vec3(.16,.13,.18);
      c+=smoothstep(.9,1.,s)*vec3(.14,.14,.12);return c;`,
    veil: .46, grain: { c: 8, f: 'shard', vx: 150, vy: -80, g: -10 },
  },
  // следы лап обходят дозором по кругу, один за другим
  'faithful-summons': {
    gl: `vec3 c=mix(vec3(.05,.08,.05),vec3(.13,.18,.1),fb(u*vec2(2.4,3.)));float b=t*.32;
      for(int i=0;i<9;i++){float k=float(i),a=(floor(b)-k)*.698,q=k+fract(b),o=smoothstep(8.6,4.,q)*smoothstep(.0,.6,q);
      float s=mod(floor(b)-k,2.)*2.-1.;vec2 o1=vec2(cos(a),sin(a)),P=vec2(w*.5,.5)+o1*vec2(w*.5-.26,.3)*(1.+s*.09),d=u-P;vec2 v=normalize(vec2(-sin(a)*(w*.5-.26),cos(a)*.3));
      vec2 z=vec2(d.x*v.y-d.y*v.x,dot(d,v))/.13;float m=length(z*vec2(1.,1.25)+vec2(0.,.35))-.52;for(int j=0;j<3;j++){float x=float(j)-1.;m=min(m,length(z-vec2(x*.52,.66-abs(x)*.22))-.24);}
      c+=smoothstep(.12,-.06,m)*o*vec3(.44,.4,.2);}
      return c;`,
    veil: .4, grain: { c: 7, f: 'puff', vx: 160, vy: -60, g: 90 },
  },
  // грибница: сеть нитей, в узлах медленно теплится свет
  'symbiotic-entity': {
    gl: `vec2 p=u*vec2(2.3,2.5)+vec2(t*.02,0.)+.35*vec2(fb(u*2.),fb(u*2.+9.)),i=floor(p),f=fract(p);float a=9.,b=9.;vec2 m=vec2(0.);
      for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=vec2(n((i+g)*7.3),n((i+g)*5.1+3.));float d=length(g+o-f);if(d<a){b=a;a=d;m=i+g;}else if(d<b)b=d;}
      float e=b-a;vec3 c=mix(vec3(.05,.08,.06),vec3(.12,.17,.11),fb(u*3.));c+=smoothstep(.16,.0,e)*vec3(.34,.38,.27);
      float g=.5+.5*sin(t*.8+n(m*4.)*12.);c+=smoothstep(.3,.02,a)*g*vec3(.2,.36,.14);return c;`,
    veil: .42, grain: { c: 7, f: 'puff', vx: 90, vy: -60, g: -20 },
  },
  // бледные шляпки покачиваются в темноте
  'fungal-infestation': {
    gl: `vec3 c=mix(vec3(.05,.06,.08),vec3(.12,.12,.15),u.y+.3*fb(u*3.));
      for(int i=0;i<7;i++){float k=float(i),h=.34+.34*n(vec2(k*3.7,1.)),x0=(k+.5)/7.*w,x=x0+.05*sin(t*.7+k*1.9)*u.y/h,r=.17+.08*n(vec2(k*5.1,4.));
      vec2 d=vec2(u.x-x,u.y-h);float s=smoothstep(.045,.025,abs(d.x))*step(u.y,h),o=step(0.,d.y)*smoothstep(.02,-.03,length(d*vec2(1.,1.35))-r);
      c=mix(c,vec3(.34,.32,.28),s*.8);vec3 q=mix(vec3(.3,.22,.38),vec3(.5,.42,.54),smoothstep(.0,r,d.y));c=mix(c,q,o);c+=o*smoothstep(.045,.02,length(d-vec2(-.05,.09)))*vec3(.16,.16,.12);c+=o*smoothstep(.03,.0,d.y)*vec3(.1,.13,.05);}
      return c;`,
    veil: .44, grain: { c: 8, f: 'puff', vx: 100, vy: -40, g: 60 },
  },
  // споры плывут слоями: дальние мелкие и тусклые, ближние крупнее
  'spreading-spores': {
    gl: `vec3 c=mix(vec3(.07,.1,.05),vec3(.2,.25,.11),fb(u*1.8+vec2(t*.05,t*.03)));
      for(int j=0;j<3;j++){float k=float(j),s=5.2-k*1.4;vec2 p=u*s+vec2(t*(.1+k*.05),t*(.06+k*.03)+k*7.),i=floor(p),f=fract(p)-.5;
      vec2 o=(vec2(n(i*3.3+k),n(i*4.7+k+5.))-.5)*.6;float z=n(i*6.1+k*3.),d=length(f-o);c+=smoothstep(.2+.1*z,.05,d)*step(.34,z)*vec3(.24,.28,.12)*(.6+k*.3);}
      return c;`,
    veil: .42, grain: { c: 6, f: 'puff', vx: 70, vy: -70, g: -50 },
  },
  // тлеющие угли, между ними встают зелёные ростки
  'summon-wildfire-spirit': {
    gl: `vec2 q=u*vec2(2.2,2.6);float f=fb(q+vec2(0.,-t*.05)),k=smoothstep(.12,.0,abs(f-.5)),g=.7+.3*sin(t*.6+u.x*2.6+f*5.);
      vec3 c=mix(vec3(.08,.05,.04),vec3(.17,.09,.06),f)+k*g*(1.1-u.y*.6)*vec3(.6,.22,.05);
      for(int i=0;i<6;i++){float j=float(i),x=(j+.5)/6.*w+.12*(n(vec2(j*4.3,2.))-.5),h=.3+.28*n(vec2(j*2.9,7.)),b=.035*sin(t*.6+j*2.);vec2 d=u-vec2(x+b*u.y/h,h);
      float s=smoothstep(.026,.012,abs(d.x))*step(u.y,h);vec2 l=vec2(abs(d.x)-.075,d.y-.05-abs(d.x)*.5);float m=smoothstep(.02,-.02,length(l*vec2(1.,1.9))-.075);c=mix(c,vec3(.26,.44,.14),max(s*.8,m));}
      return c;`,
    veil: .44, grain: { c: 6, f: 'ember', vx: 110, vy: -100, g: -70 },
  },
};
