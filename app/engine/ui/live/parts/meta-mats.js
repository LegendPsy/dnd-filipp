// МАТЕРИАЛЫ ПОРЦИИ 5.1 (заход 3): чем живёт плитка, пока держится договор, воззвание или исход дикой магии. Как писать: ../glass-mats.js.
// У колдуна вещество своё у каждого воззвания: сталь, взгляд, тень, рой, пустые рёбра, лёд. У варвара под любым цветом всегда жар ярости. Быстрых нет.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // ОРУЖИЕ ДОГОВОРА: тёмная сталь клинка с долом, по ней медленно тлеет письмо договора
  'pact-weapon': {
    gl: `float y=abs(u.y-.5);vec3 c=mix(vec3(.2,.18,.3),vec3(.08,.07,.15),smoothstep(.02,.42,y));c+=fb(vec2(u.x*1.3,u.y*16.))*.07;
      c+=smoothstep(.03,.0,abs(y-.36))*vec3(.2,.18,.32);c-=smoothstep(.05,.0,abs(y-.2))*.05;
      float q=0.;for(int i=0;i<7;i++){float f=float(i);vec2 p=u-vec2((f+.5)/7.*w,.5);float a=(h(vec2(f,3.))-.5)*1.2,s=abs(p.x+a*p.y-.05*sin(p.y*14.+f));
      float k=smoothstep(.05,.0,s)*smoothstep(.17,.12,abs(p.y));s=abs(p.y-.12*(h(vec2(f,7.))-.5)*1.6)+.0;k=max(k,smoothstep(.035,.0,s)*smoothstep(.1,.06,abs(p.x)));
      q+=k*(.5+.4*sin(t*.5-f*.8));}
      return c+q*vec3(.52,.3,.78);`,
    veil: .42, grain: { c: 9, f: 'shard', vx: 190, vy: -60, g: 120 },
  },
  // ВЗГЛЯД ДВУХ РАЗУМОВ: два глаза, свой и чужой, медленно глядят навстречу друг другу
  'gaze-of-two-minds': {
    gl: `vec3 c=mix(vec3(.06,.03,.11),vec3(.15,.08,.21),fb(u*1.8));float g=.5+.5*sin(t*.23);
      for(int i=0;i<2;i++){float f=float(i)*2.-1.;vec2 p=u-vec2(w*.5+f*w*.25,.5);float l=.4*(1.-pow(min(abs(p.x)/.74,1.),2.)),m=smoothstep(.0,.05,l-abs(p.y));
      vec3 k=f<0.?vec3(.56,.28,.84):vec3(.2,.6,.68);vec2 q=p-vec2(-f*(.05+.2*g),.03*sin(t*.31));float d=length(q),a=atan(q.y,q.x);
      vec3 e=mix(vec3(.2,.17,.27),vec3(.08,.06,.12),abs(p.x)*1.3);e=mix(e,k*(.5+.2*sin(a*11.)*smoothstep(.12,.3,d)),smoothstep(.32,.28,d));e+=k*.5*smoothstep(.05,.0,abs(d-.29));e*=1.-.93*smoothstep(.14,.1,d);
      e+=smoothstep(.07,.0,length(q-vec2(.08,.1)))*.6;c=mix(c,e,m);c+=k*.62*smoothstep(.055,.0,abs(l-abs(p.y)))*step(abs(p.x),.74);}
      return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: 90, vy: -60, g: 0 },
  },
  // ЕДИНСТВО С ТЕНЯМИ: косые тени ложатся одна на другую, между ними едва тлеет остаток света
  'one-with-shadows': {
    gl: `vec3 c=mix(vec3(.25,.21,.37),vec3(.13,.11,.22),u.y);c+=fb(u*2.4+vec2(t*.03,0.))*.05;
      for(int i=0;i<4;i++){float f=float(i),x=mod(f*.71+t*.02*(1.+f*.4)*(mod(f,2.)*2.-1.)+w,w+.8)-.4,k=u.x-x+(u.y-.5)*(.5+.12*f);
      c*=1.-.62*smoothstep(.27,.1,abs(k));}
      c+=smoothstep(.12,.0,min(min(u.x,w-u.x),min(u.y,1.-u.y)))*vec3(.1,.085,.17);return c;`,
    veil: .4, grain: { c: 8, f: 'puff', vx: 60, vy: 30, g: 0 },
  },
  // ПЛАЩ ИЗ МУХ: по мутной зелени плавно ползают мухи: сизые крылья, красные глаза
  'cloak-of-flies': {
    gl: `vec3 c=mix(vec3(.12,.15,.05),vec3(.27,.3,.1),fb(u*1.5+vec2(t*.04,-t*.03)));
      for(int i=0;i<11;i++){float f=float(i),a=h(vec2(f,1.))*6.28+.5*sin(t*.22+f*2.),x=(f+.15+.7*h(vec2(f,2.)))/11.*w+.07*sin(t*.3+f*1.7);
      vec2 p=u-vec2(x,.16+.68*h(vec2(f,3.))+.05*cos(t*.26+f*2.3));p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;vec2 q=vec2(p.x,abs(p.y));
      float v=length((mat2(.9,-.44,.44,.9)*(q-vec2(-.07,.062)))/vec2(.11,.045));
      c=mix(c,vec3(.5,.52,.44),smoothstep(1.25,.8,v)*.62);c+=smoothstep(.28,.0,abs(v-1.))*vec3(.13,.14,.12);
      float b=min(length(p/vec2(.105,.05)),length((p-vec2(.1,0.))/vec2(.05,.045)));c=mix(c,vec3(.015,.02,.012),smoothstep(1.25,.85,b));
      c+=smoothstep(.028,.0,length(q-vec2(.125,.03)))*vec3(.6,.12,.05);}
      return c;`,
    veil: .44, grain: { c: 11, f: 'puff', vx: 160, vy: -130, g: 0 },
  },
  // ПРИЗРАЧНЫЙ ВЗГЛЯД: плитка насквозь, за стенкой стенка, медленно плывут бледные рёбра
  'ghostly-gaze': {
    gl: `vec3 c=mix(vec3(.03,.08,.11),vec3(.06,.15,.19),fb(u*1.4+vec2(t*.03,0.)));
      for(int i=0;i<4;i++){float f=float(i),z=.16+f*.115;vec2 o=vec2(w*.5+.13*sin(t*.21+f*.9),.5+.05*cos(t*.17+f*1.3)),q=abs(u-o)-vec2(w*.5-z*1.3,.5-z);
      float d=abs(max(q.x,q.y));c+=smoothstep(.028,.0,d)*vec3(.3,.56,.62)*(.75-f*.14)*step(max(q.x,q.y),.05);c+=smoothstep(.12,.0,d)*vec3(.03,.09,.11);}
      c+=exp(-pow((u.x-w*(.5+.42*sin(t*.19)))*2.2,2.))*vec3(.05,.13,.15);return c;`,
    veil: .46, grain: { c: 8, f: 'dash', vx: 90, vy: 0, g: 0 },
  },
  // ГРОБНИЦА ЛЕВИСТУСА: глубокий лёд с гранями, внутри застыли пузыри, свет бродит в толще
  'tomb-of-levistus': {
    gl: `vec2 q=u*vec2(1.5,2.1),g=floor(q),f=fract(q);float a=9.,b=9.;vec2 id=g;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),r=o+vec2(h(g+o),h(g+o+7.))-f;float d=dot(r,r);if(d<a){b=a;a=d;id=g+o;}else if(d<b)b=d;}
      float e=sqrt(b)-sqrt(a);vec3 c=mix(vec3(.07,.2,.31),vec3(.17,.38,.5),h(id+2.));c+=smoothstep(.07,.0,e)*vec3(.26,.38,.42);
      c+=exp(-pow((u.x-w*(.5+.4*sin(t*.2))+(u.y-.5)*.6)*1.9,2.))*vec3(.07,.12,.14)*(.5+h(id));
      for(int i=0;i<6;i++){float k=float(i);vec2 p=u-vec2(h(vec2(k,1.))*w,.14+.72*h(vec2(k,2.)));float r=.03+.045*h(vec2(k,4.)),d=length(p);c+=smoothstep(.02,.0,abs(d-r))*vec3(.24,.32,.34);}
      return c;`,
    veil: .46, grain: { c: 10, f: 'shard', vx: 130, vy: 60, g: 260 },
  },
  // ВСПЛЕСК ДИКОСТИ: раскалённая ярость, сквозь неё ползут жилы чужих цветов
  'barbarian-wild-surge': {
    gl: `float n=fb(u*1.9+vec2(t*.05,-t*.07)),m=fb(u*2.6+vec2(-t*.06,t*.03)+n);vec3 c=mix(vec3(.15,.02,.02),vec3(.42,.09,.03),n);
      float v=smoothstep(.1,.0,abs(m-.5));c+=v*(.3+.3*cos(vec3(0.,2.1,4.2)+u.x*2.1+t*.17))*vec3(1.1,.8,1.);return c;`,
    veil: .46, grain: { c: 11, f: 'puff', vx: 140, vy: -170, g: -20 },
  },
  // ОРУЖИЕ СИЛЫ: раскалённая докрасна сталь, вдоль неё текут линии силы
  'barb-surge-4': {
    gl: `vec3 c=mix(vec3(.16,.04,.07),vec3(.3,.08,.08),fb(vec2(u.x*.9,u.y*5.)));
      for(int i=0;i<4;i++){float f=float(i),y=.17+f*.22+.045*sin(u.x*3.1+t*(.4+.1*f)+f*2.),d=abs(u.y-y);c+=smoothstep(.13,.0,d)*vec3(.12,.09,.24);c+=smoothstep(.03,.0,d)*vec3(.44,.38,.74)*(.65+.35*sin(u.x*2.-t*.7+f));}
      return c;`,
    veil: .44, grain: { c: 9, f: 'dash', vx: 220, vy: -30, g: 0 },
  },
  // МАГИЧЕСКОЕ ВОЗМЕЗДИЕ: злые шипы силы торчат внутрь от краёв и ждут удара
  'barb-surge-5': {
    gl: `vec3 c=mix(vec3(.2,.03,.06),vec3(.09,.02,.06),fb(u*1.7+t*.02));float e=min(u.y,1.-u.y),s=u.y<.5?0.:.5,x=u.x*3.2+s,k=abs(fract(x)-.5)*2.,i=floor(x);
      float L=.2+.13*h(vec2(i,s*4.))+.045*sin(t*.6+i*1.9),d=e-L*(1.-k);c+=smoothstep(.05,-.1,d)*vec3(.36,.2,.52);c+=smoothstep(.045,.0,abs(d))*vec3(.44,.3,.6);
      c+=exp(-pow((u.y-.5)*5.,2.))*vec3(.16,.03,.04)*(.7+.3*sin(t*.5+u.x*2.));return c;`,
    veil: .46, grain: { c: 9, f: 'shard', vx: 60, vy: -210, g: 60 },
  },
  // ЗАЩИТНЫЕ ОГНИ: шесть тёплых огней кружат строем вокруг плитки
  'barb-surge-6': {
    gl: `vec3 c=mix(vec3(.13,.05,.05),vec3(.2,.08,.06),fb(u*1.6));vec2 o=vec2(w*.5,.5);float g=abs(length((u-o)/vec2(w*.4,.3))-1.);c+=smoothstep(.12,.0,g)*vec3(.12,.07,.05);
      for(int i=0;i<6;i++){float f=float(i),a=f*1.047+t*.13;vec2 p=u-o-vec2(cos(a)*w*.4,sin(a)*.3);float d=length(p);vec3 k=.62+.38*cos(f*1.05+vec3(0.,2.1,4.2));c+=exp(-d*d*42.)*k*.55+smoothstep(.1,.0,d)*k*.42;}
      return c;`,
    veil: .46, grain: { c: 9, f: 'puff', vx: 110, vy: -110, g: 0 },
  },
  // ЦВЕТЫ И ЛОЗЫ: по горячей земле стелются лозы, цветы на них дышат
  'barb-surge-7': {
    gl: `vec3 c=mix(vec3(.12,.05,.03),vec3(.19,.09,.05),fb(u*2.1));
      for(int i=0;i<3;i++){float f=float(i),y=.2+f*.3+.1*sin(u.x*2.4+f*2.1+.12*sin(t*.4+f)),d=abs(u.y-y);c=mix(c,vec3(.12,.27,.09),smoothstep(.06,.03,d));c+=smoothstep(.02,.0,abs(d-.015))*vec3(.07,.13,.04);}
      for(int i=0;i<6;i++){float f=float(i),x=(f+.5)/6.*w,l=mod(f,3.),y=.2+l*.3+.1*sin(x*2.4+l*2.1+.12*sin(t*.4+l));vec2 p=u-vec2(x,y);float a=atan(p.y,p.x)+f+t*.06,r=length(p)/(.13+.012*sin(t*.7+f*1.7)),z=r-(.62+.34*cos(a*5.));
      c=mix(c,mix(vec3(.72,.24,.4),vec3(.84,.52,.24),h(vec2(f,3.))),smoothstep(.12,-.05,z));c=mix(c,vec3(.9,.76,.36),smoothstep(.3,.2,r));}
      return c;`,
    veil: .52, grain: { c: 10, f: 'puff', vx: 80, vy: -150, g: 90 },
  },
  // ПОДДЕРЖИВАЮЩАЯ МАГИЯ: в углях ярости лежат кости удачи, по граням ходит тёплый свет
  'bolstering-magic': {
    gl: `vec3 c=mix(vec3(.14,.04,.03),vec3(.27,.09,.04),fb(u*2.+vec2(0.,-t*.05)));
      for(int i=0;i<3;i++){float f=float(i),a=t*(.1+.03*f)*(mod(f,2.)*2.-1.)+f*1.3;vec2 p=u-vec2((f+.5)/3.*w,.5+.06*sin(t*.4+f*2.));p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
      float d=max(abs(p.x)*.87+p.y*.5,-p.y),r=.17;c=mix(c,vec3(.45,.2,.1),smoothstep(r+.02,r-.02,d));c+=smoothstep(.024,.0,abs(d-r))*vec3(.6,.42,.2);
      float k=min(abs(p.x)+step(p.y,.0)*0.,abs(abs(p.x)*.5-p.y*.87*-1.));c+=smoothstep(.03,.0,k)*smoothstep(r,r-.03,d)*vec3(.3,.18,.08);}
      return c;`,
    veil: .46, grain: { c: 9, f: 'shard', vx: 60, vy: -190, g: 120 },
  },
};
