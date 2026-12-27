// МАТЕРИАЛЫ СЛЕДОПЫТА (заход 1, порция 3.7): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Охра на стене пещеры, мох, ивовая завеса, ночь с глазами, слои планов, стальные зубья, лента фей, жуки, их волна. Быстрых нет.

/** @typedef {import('../glass-mats.js').Mat} Mat */


/** @type {Record<string, Mat>} */
export const MATS = {
  // ПРЕДПОЧТИТЕЛЬНЫЙ ПРОТИВНИК: охряная стена пещеры, по ней при свете костра ходит нарисованное стадо
  'favored-foe': {
    gl: `float r=fb(u*2.3),l=.8+.2*sin(t*.7)*sin(t*.43+1.);vec3 c=mix(vec3(.15,.07,.04),vec3(.36,.18,.09),r)*l;
      c*=1.-.35*smoothstep(.06,.0,abs(fb(u*1.5+4.)-.5));
      for(int i=0;i<3;i++){float q=float(i),s=1.-.22*q;vec2 p=(u-vec2(mod(q*1.02+t*.05,w+1.)-.5,.42+.12*mod(q,2.)))/s;
      float b=length((p-vec2(0.,.05+.09*smoothstep(-.3,.25,p.x)))*vec2(.62,1.25+.3*smoothstep(.1,-.3,p.x)))-.2;b=min(b,length((p-vec2(.33,.05))*vec2(1.,.86))-.11);
      for(int j=0;j<4;j++){float k=float(j),x=-.24+k*.15+step(1.5,k)*.06,g=.035*sin(t*1.1+k*2.+q);b=min(b,length(vec2(p.x-x-g*(.1-p.y)*4.,max(0.,abs(p.y+.2)-.13)))-.035);}
      b=min(b,abs(length(p-vec2(.46,.22))-.13)-.022+step(p.x,.44)*.2);
      c=mix(c,mix(vec3(.62,.2,.07),vec3(.78,.36,.14),r)*l,smoothstep(.03,-.02,b)*.86);}
      return c;`,
    veil: .42, grain: { c: 8, f: 'ember', vx: 60, vy: 40, g: 170 },
  },
  // МАСКИРОВКА: кора и мох, по ним медленно ползёт свет сквозь листву
  'hide-in-plain-sight': {
    gl: `float a=fb(vec2(u.x*1.1+.25*sin(u.y*4.),u.y*4.6)),b=fb(u*2.1+7.);vec3 c=mix(vec3(.08,.05,.03),vec3(.3,.2,.12),smoothstep(.3,.75,a));
      c*=1.-.55*smoothstep(.09,.0,abs(a-.48));float m=smoothstep(.47,.6,b+.1*(u.y-.5));
      vec3 g=mix(vec3(.12,.2,.05),vec3(.32,.46,.14),fb(u*7.));c=mix(c,g,m*.92);
      float s=smoothstep(.52,.72,fb(u*1.5+vec2(t*.045,sin(t*.11)*.3)));c+=s*vec3(.13,.13,.05);return c;`,
    veil: .42, grain: { c: 9, f: 'shard', vx: 50, vy: 60, g: 330 },
  },
  // ПРИРОДНАЯ ЗАВЕСА: плети ивы свисают в три ряда и качаются, за ними зелёный сумрак
  'natures-veil': {
    gl: `vec3 c=mix(vec3(.02,.07,.05),vec3(.13,.24,.13),u.y*fb(u*1.4+vec2(t*.03,0.))*1.6);
      for(int i=0;i<3;i++){float q=float(i),k=.62-.1*q,h0=1.-u.y,x=u.x+q*.19+.11*h0*h0*sin(t*.42+q*1.9+floor(u.x)*.3),f=(fract(x/k)-.5)*k,id=floor(x/k)+q*9.;
      float r=(.13+.04*q),y=u.y*3.4+id*1.7,v=abs(fract(y)-.5),e=smoothstep(r,.0,abs(abs(f)-.085)+v*.1),L=.2+.5*h(vec2(id,3.));
      c=mix(c,mix(vec3(.1,.22,.07),vec3(.36,.52,.2),.28*q+.4*v),e*step(L-.45,u.y));c=mix(c,vec3(.2,.17,.08),smoothstep(.024,.008,abs(f)));}
      return c;`,
    veil: .42, grain: { c: 9, f: 'dash', vx: 120, vy: -40, g: 120 },
  },
  // УГРОЗА ИЗ ЗАСАДЫ: ночь, звёзды закрывает зверь, глаза открываются то тут, то там
  'dread-ambusher': {
    gl: `vec3 c=mix(vec3(.03,.02,.08),vec3(.12,.08,.24),fb(u*1.3+vec2(t*.02,0.)));vec2 g=floor(u*6.),f=fract(u*6.)-.5;float z=h(g);
      c+=step(.8,z)*smoothstep(.2,.02,length(f-vec2(h(g+3.)-.5,h(g+5.)-.5)*.5))*(.35+.3*sin(t*.8+z*40.))*vec3(.8,.78,1.);
      float b=smoothstep(.4,.62,fb(vec2(u.x*1.1-t*.06,u.y*1.3+2.)));c=mix(c,vec3(.02,.012,.045),b*.9);
      for(int i=0;i<2;i++){float q=float(i),T=t*.21+q*.5,o=smoothstep(.0,.2,sin(T*6.283));vec2 e=vec2(w*(.22+.56*h(vec2(floor(T+.0),q+1.))),.36+.3*h(vec2(floor(T),q+7.)));
      vec2 p=u-e;p.x=abs(p.x)-.15;p.y-=p.x*.32;float d=length(p*vec2(1.,2.3/max(.12,o)));c=mix(c,vec3(.94,.74,.2),smoothstep(.1,.07,d)*o);c=mix(c,vec3(.03,.02,.05),smoothstep(.035,.018,abs(p.x))*smoothstep(.09,.07,d)*o);}
      return c;`,
    veil: .44, grain: { c: 8, f: 'shard', vx: 220, vy: -60, g: 30 },
  },
  // ПЛАНАРНЫЙ ВОИН: одно и то же место на трёх планах, слои чуть расходятся и сходятся
  'planar-warrior': {
    gl: `vec3 c=vec3(.03,.03,.07);float d=.13+.05*sin(t*.5);
      for(int i=0;i<3;i++){float q=float(i),a=q*2.094+t*.17;vec2 p=u+vec2(cos(a),sin(a))*d;vec2 g=vec2(p.x+p.y*.58,p.y*1.155)*.92;vec2 f=fract(g);
      float e=min(min(f.x,1.-f.x),min(min(f.y,1.-f.y),abs(f.x+f.y-1.)*.72));float s=step(1.,f.x+f.y),k=.5+.5*sin(dot(floor(g)+s*.5,vec2(2.3,4.1))+t*.4);
      vec3 z=i==0?vec3(.95,.24,.36):i==1?vec3(.22,.9,.5):vec3(.28,.5,1.);c+=z*(smoothstep(.1,.0,e)*.5+k*.2);}
      return c;`,
    veil: .56, grain: { c: 9, f: 'pane', vx: 170, vy: -90, g: 20 },
  },
  // ДОБЫЧА УБИЙЦЫ: челюсти капкана ходят над тёмной сталью, цепь лежит между ними
  'slayers-prey': {
    gl: `vec3 c=mix(vec3(.07,.075,.09),vec3(.19,.2,.24),fb(vec2(u.x*1.2,u.y*6.)));c=mix(c,vec3(.3,.13,.06),smoothstep(.56,.75,fb(u*2.6+3.))*.5);
      float x=u.x/.21,f=fract(x)-.5,b=.04*sin(t*.55);vec2 r=abs(vec2(f*.21,u.y-.5-.03*sin(u.x*3.)))-vec2(.05,.0);float o=mod(floor(x),2.),l=length(max(r*vec2(1.,o>.5?2.4:1.),0.))-.05;
      c=mix(c,vec3(.03),smoothstep(.05,.02,abs(l)));c+=smoothstep(.028,.0,abs(l))*vec3(.32,.35,.4);
      for(int i=0;i<2;i++){float s=i==0?1.:-1.,y=.5+s*(.5-u.y)*-1.;y=i==0?1.-u.y:u.y;float g=abs(fract(u.x/.3+float(i)*.5)-.5)*2.,e=.1+b+.3*(1.-g);
      c=mix(c,vec3(.02,.02,.03),smoothstep(e+.05,e+.01,y));c=mix(c,mix(vec3(.34,.37,.43),vec3(.74,.78,.84),smoothstep(.0,.42,y)*.8*g+.2),smoothstep(e,e-.03,y));}
      return c;`,
    veil: .44, grain: { c: 8, f: 'shard', vx: 130, vy: 40, g: 380 },
  },
  // ЗАМАНИВАЮЩИЙ ТРЮК: атласная лента чужих чар вьётся витками, с изнанки она тёмная
  'beguiling-twist': {
    gl: `vec3 c=mix(vec3(.08,.04,.12),vec3(.2,.1,.24),fb(u*1.5+vec2(0.,t*.03)));
      for(int i=0;i<2;i++){float q=float(i),p=u.x*2.7-t*.12+q*3.14,y=.5+.31*sin(p),k=cos(p),b=.08+.14*k*k,d=u.y-y;
      float m=smoothstep(b+.02,b-.02,abs(d));vec3 z=mix(mix(vec3(.26,.14,.4),vec3(.42,.26,.62),smoothstep(-b,b,d)),mix(vec3(.78,.28,.5),vec3(1.,.66,.8),smoothstep(-b,b,d)),smoothstep(-.3,.3,k));
      float v=q<.5?1.:smoothstep(-.1,.35,k);c=mix(c,z*(.74+.1*sin(d*34.)),m*v);c=mix(c,vec3(.05,.02,.08),smoothstep(.04,.0,abs(abs(d)-b))*.5*v);}
      return c;`,
    veil: .46, grain: { c: 8, f: 'dash', vx: 150, vy: -80, g: 40 },
  },
  // РОЙ: ПРИКРЫТЬ: жуки ползут по плитке, каждый своей дорогой, спинки зелёные и медные
  'gathered-swarm-cover': {
    gl: `vec3 c=mix(vec3(.04,.06,.03),vec3(.13,.17,.07),fb(u*2.2));
      for(int i=0;i<8;i++){float q=float(i),v=.045+.03*h(vec2(q,1.)),d=mod(q,2.)*2.-1.,x=mod(q*1.13+h(vec2(q,2.))+d*t*v+40.,w+.5)-.25,p=x*2.6+q*1.9,y=.14+.72*h(vec2(q,4.))+.09*sin(p);
      vec2 o=u-vec2(x,y);float a=atan(.234*cos(p),1.)*d,s=.18+.04*h(vec2(q,6.));if(d<0.)o.x=-o.x;
      o=mat2(cos(a),-sin(a),sin(a),cos(a))*o/s;float e=length(o*vec2(.74,1.));vec3 k=mod(q,4.)<.5?vec3(.66,.42,.12):mix(vec3(.16,.42,.12),vec3(.32,.58,.2),h(vec2(q,8.)));
      c=mix(c,vec3(.02,.03,.015),smoothstep(1.15,.92,e));c=mix(c,k,smoothstep(.86,.68,length((o+vec2(.2,0.))*vec2(.84,1.14))));
      c*=1.-.6*smoothstep(.13,.02,abs(o.y))*step(e,.8);c+=smoothstep(.34,.0,length((o+vec2(.3,-.36))*vec2(1.,1.9)))*vec3(.3,.34,.22);}
      return c;`,
    veil: .44, grain: { c: 8, f: 'puff', vx: 90, vy: -170, g: -30 },
  },
  // ИЗВИВАЮЩАЯСЯ ВОЛНА: жуки идут валом, вал за валом; на гребне блестят спинки
  'writhing-tide': {
    gl: `vec3 c=mix(vec3(.05,.09,.08),vec3(.2,.3,.24),u.y);
      for(int i=0;i<3;i++){float q=float(i),y=.8-.27*q+.1*sin(u.x*(2.1+.3*q)-t*(.26+.06*q)+q*2.),d=y-u.y;
      vec2 g=vec2(u.x*2.7-t*(.14+.04*q),d*3.5);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;float e=length(f*vec2(.86,1.2)),z=h(floor(g)+q*7.);
      vec3 k=mix(vec3(.1,.26,.08),vec3(.3,.54,.17),z)*(1.-.18*q);if(z>.82)k=vec3(.52,.34,.1);vec3 b=mix(vec3(.02,.04,.015),k*(1.1-d*.8),smoothstep(.5,.38,e));b+=smoothstep(.2,.0,length(f+vec2(.12,.16)))*.16;
      c=mix(c,b,smoothstep(.0,.035,d));c+=smoothstep(.05,.0,abs(d))*vec3(.12,.18,.08);}
      return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: -170, vy: -90, g: 40 },
  },
};
