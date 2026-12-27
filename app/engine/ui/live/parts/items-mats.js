// МАТЕРИАЛЫ ВЕЩЕЙ ПО РОДАМ (заход 4, порция 6.1): чем живёт плитка, пока вещь действует. Как писать: ../glass-mats.js.
// Рисунок один на род и продолжает его сцену, вещество берёт у самой вещи: D густое, M само, L блик (items-tone.js). Все спокойные.

/** @typedef {import('../glass-mats.js').Mat} Mat */
/** @typedef {import('./items-tone.js').Tone} Tone */
/** @param {string} c @param {number} k */
const v3 = (c, k) => `vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255 * k).toFixed(3)).join(',')})`;

/** Род → [рисунок, вуаль, на что рассыпается]. @type {Record<string, [string, number, Mat['grain']]>} */
const KIN = {
  // две шестерни в зацеплении медленно проворачиваются
  'механизм щёлкнул и пошёл': [`vec3 c=D*(.55+.4*u.y);
    for(int i=0;i<4;i++){float q=float(i),m=mod(q,2.)*2.-1.;vec2 p=u-vec2(w*.5+(q-1.5)*.92,.5+m*.16);float a=atan(p.y,p.x)+m*t*.13+q*.2,l=length(p),R=.5+.045*smoothstep(-.35,.35,sin(a*11.));
    float b=smoothstep(R,R-.05,l);c=mix(c,mix(D,M,.55+.35*m*p.y/.5),b);c+=smoothstep(.06,.0,abs(l-R))*L*.35;c=mix(c,D*.5,smoothstep(.17,.12,l));c+=smoothstep(.045,.0,abs(l-.16))*L*.25;}
    return c;`, .42, { c: 8, f: 'shard', vx: 150, vy: 60, g: 260 }],
  // густые потёки сползают сверху, у каждого тяжёлая капля на конце
  'бросили или рассыпали': [`vec3 c=mix(D*.6,D,u.y)+M*.18*fb(u*2.4+vec2(0.,t*.08));
    for(int i=0;i<6;i++){float q=float(i),x=w*(q+.5)/6.+.06*sin(q*4.),s=.1+.05*h(vec2(q,3.)),y=1.-(.35+.35*h(vec2(q,1.))+.14*sin(t*(.14+.05*h(vec2(q,2.)))+q*2.));float d=abs(u.x-x);
    float b=max(smoothstep(s*.75,s*.35,d)*smoothstep(y-.02,y+.05,u.y),smoothstep(s,s*.7,length((u-vec2(x,y))*vec2(1.,.8))));c=mix(c,M,b*.85);c+=L*.35*b*smoothstep(s*.4,.0,abs(d-s*.3));}
    return c;`, .42, { c: 7, f: 'puff', vx: 130, vy: -20, g: 220 }],
  // полоса клинка с долом, свет ходит по ней от корня к острию
  'клинок отозвался': [`float y=abs(u.y-.5),e=u.x/w;vec3 c=D*(.5+.3*fb(vec2(u.x*1.4,u.y*9.)));float b=smoothstep(.42,.39,y);
    c=mix(c,mix(M*.55,M,smoothstep(.0,.4,u.y-.5+.2)),b);c=mix(c,D*.8,smoothstep(.09,.06,y));c+=smoothstep(.03,.0,abs(y-.39))*L*.35;
    float g=.5+.5*sin(e*5.-t*.7);c+=b*g*g*g*L*.3;return c;`, .42, { c: 7, f: 'dash', vx: 230, vy: -40, g: 80 }],
  // плёнка масла: медленные разводы, в глубине висит осадок
  'порошок или склянка': [`vec2 p=u*1.5+vec2(t*.05,-t*.03);float f=fb(p+1.4*vec2(fb(p*1.3+t*.04),fb(p*1.1+5.)));vec3 c=mix(D*.6,M,smoothstep(.28,.72,f));
    c+=smoothstep(.05,.0,abs(f-.5))*L*.3;c+=smoothstep(.75,.95,n(u*13.+vec2(0.,t*.25)))*D*.5;return c;`, .42, { c: 6, f: 'puff', vx: 120, vy: 10, g: 160 }],
  // налито: поверхность качается, пузырьки идут вверх
  'выпили, съели, намазали': [`float s=.7+.035*sin(u.x*2.2+t*.55)+.02*sin(u.x*4.7-t*.4),b=smoothstep(s+.02,s-.02,u.y);vec3 c=mix(D*.35,mix(D,M,smoothstep(-.1,.8,u.y+.2*fb(u*2.-t*.05))),b);
    c+=smoothstep(.05,.0,abs(u.y-s))*L*.45;
    for(int i=0;i<7;i++){float q=float(i),k=fract(t*(.045+.02*h(vec2(q,4.)))+h(vec2(q,5.)));vec2 p=u-vec2(w*h(vec2(q,6.))+.05*sin(t*.5+q),k*s);float r=.07+.05*h(vec2(q,7.)),l=length(p);c+=b*(smoothstep(r,r*.55,l)*.16+smoothstep(r*.6,.0,length(p-vec2(-r*.3,r*.3)))*.2)*L*sin(k*3.14);}
    return c;`, .42, { c: 7, f: 'puff', vx: 90, vy: -120, g: 260 }],
  // насечка рукояти: косая сетка, свет перекатывается по ней, как при повороте в руке
  'предмет сработал в руке': [`vec2 p=vec2(u.x+u.y,u.x-u.y)*3.2,q=abs(fract(p)-.5);float k=smoothstep(.5,.3,max(q.x,q.y)),l=.5+.5*sin(u.x*1.5-u.y*.8-t*.45);
    vec3 c=mix(D*.45,mix(D,M,.35+.6*l),k);c+=smoothstep(.3,.12,max(q.x,q.y))*l*L*.16;return c;`, .42, { c: 7, f: 'shard', vx: 150, vy: -20, g: 240 }],
  // полотнище: складки ходят от верёвки вниз
  'ткань и кожа взмахнули': [`float a=u.x*3.4+.9*sin(u.y*1.4+t*.3)+(1.-u.y)*.8*sin(u.x*1.3-t*.35),f=.5+.5*sin(a*2.);vec3 c=mix(D*.55,M,f*f*(.65+.35*u.y));
    c+=pow(f,8.)*L*.22;c+=.05*sin(u.y*60.)*M;c*=.75+.25*smoothstep(.0,.2,u.y);return c;`, .42, { c: 9, f: 'pane', vx: 170, vy: -40, g: 80 }],
  // веер карт: край за краем, медленно сдвигаются
  'случайность: карта, зуб, находка': [`vec3 c=D*.5;for(int i=0;i<7;i++){float q=float(i),a=(q-3.)*.16+.03*sin(t*.3+q);vec2 p=u-vec2(w*(q+.5)/7.+.05*sin(t*.22+q*1.7),.32);p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
    float d=max(abs(p.x)-.3,abs(p.y)-.56);c=mix(c,mix(D,M,.35+.09*q+.25*p.y),smoothstep(.015,-.015,d));c+=smoothstep(.035,.0,abs(d+.03))*L*.3;}
    return c;`, .42, { c: 11, f: 'pane', vx: 160, vy: -130, g: 160 }],
  // жгут: пряди скручены и медленно затягиваются
  'наложила беду на врага': [`float y=(u.y-.5)*2.,a=u.x*3.6-t*.22;vec3 c=D*.4;for(int i=0;i<3;i++){float q=float(i)*2.094,s=sin(a+q),z=cos(a+q),d=abs(y-s*.55);
    float b=smoothstep(.36,.26,d);c=mix(c,mix(D*.7,M,.5+.45*z)*(1.-d*1.1),b*step(-.45,z));c+=b*step(.0,z)*smoothstep(.12,.0,abs(d-.12))*L*.22;}
    return c;`, .42, { c: 7, f: 'dash', vx: 140, vy: -60, g: 120 }],
  // стена пластин внахлёст, по ней проходит вздох света
  'включилась и держит защиту': [`vec2 p=u*vec2(1.9,2.6);float r=floor(p.y);p.x+=mod(r,2.)*.5;vec2 id=vec2(floor(p.x),r),f=fract(p)-vec2(.5,.0);float d=length(f*vec2(1.,.82))-.62;
    float l=.5+.5*sin(id.x*.7+id.y*1.1-t*.5);vec3 c=mix(D*.55,mix(D,M,.4+.5*l),smoothstep(.02,-.3,d)+.25);c+=smoothstep(.09,.0,abs(d+.06))*L*(.14+.26*l);return c*(.75+.35*f.y);`, .42, { c: 11, f: 'hex', vx: 150, vy: -40, g: 160 }],
  // клёпаные щиты ребром, между ними тлеет принятый удар
  'вещь защитила': [`float x=u.x*1.5,i=floor(x),f=fract(x)-.5,y=u.y-.5+abs(f)*.35;vec3 c=mix(D*.5,M*.85,smoothstep(-.4,.45,y)*(.75+.25*h(vec2(i,2.))));c+=smoothstep(.045,.0,abs(abs(y)-.33))*L*.28;
    c+=smoothstep(.1,.0,.5-abs(f))*L*.38*(.6+.4*sin(t*.6+i*1.9));c+=smoothstep(.07,.04,length(vec2(f,u.y-.5)))*L*.3;return c;`, .42, { c: 11, f: 'shard', vx: 170, vy: 40, g: 240 }],
  // огранка: грани, в каждой свой свет, он медленно переходит с одной на другую
  'камень или украшение зажглось': [`vec2 p=u-vec2(w*.5,.5),d=vec2(w*.5,.5)-abs(p);float k=(d.x+d.y-.3)*.75,e=min(min(d.x,d.y),k),s=e==k?2.+step(0.,p.x):e==d.x?step(0.,p.x):4.+step(0.,p.y),r=smoothstep(.205,.215,e);
    s=mix(s*2.3+smoothstep(.095,.105,e)*1.7+step(0.,p.y)*.9,9.+floor((u.x+u.y*.5)*1.1),r);float l=.5+.5*sin(s*2.1+t*.45);vec3 c=mix(D*.75,M,.12+.85*l);c+=l*l*L*.13;c+=(smoothstep(.03,.0,abs(e-.21))+.5*smoothstep(.025,.0,abs(e-.1)))*L*.28;return c;`, .42, { c: 8, f: 'shard', vx: 150, vy: -90, g: 200 }],
  // льняное плетение, сквозь него бьётся тепло
  'лечит или снимает беду': [`vec2 p=u*8.;vec2 f=abs(fract(p)-.5);float o=mod(floor(p.x)+floor(p.y),2.),s=mix(f.x,f.y,o);vec3 lin=vec3(.36,.32,.25)*(.62+.5*smoothstep(.5,.1,s));
    float d=length((u-vec2(w*.5,.5))*vec2(.55,1.)),b=.5+.5*sin(t*.9);vec3 c=mix(lin,M*.9,smoothstep(.75,.0,d)*(.38+.3*b));c+=smoothstep(.3,.0,d)*L*.12*b;return c;`, .44, { c: 10, f: 'pane', vx: 120, vy: -70, g: 40 }],
  // разворот: у корешка тень, строки выцветают и проступают снова
  'книга или карта раскрылась': [`float x=u.x-w*.5,s=smoothstep(.0,.55,abs(x));vec3 pg=vec3(.42,.36,.26)*(.42+.55*s)*(.9+.15*fb(u*5.));float y=u.y*6.,r=floor(y),ln=smoothstep(.34,.2,abs(fract(y)-.5));
    float wd=step(.24,h(vec2(floor(u.x*5.5+r*3.),r)))*step(.12,abs(x)),a=.45+.4*sin(t*.35+r*1.3+x*.8);vec3 c=mix(pg,D*.55,ln*wd*a);c+=ln*wd*M*.28*(1.-a);return c;`, .44, { c: 12, f: 'pane', vx: 150, vy: -110, g: 60 }],
  // под плиткой плывут облака, по ним скользит воздух
  'полёт': [`float f=fb(vec2(u.x*1.1-t*.1,u.y*2.6+.2*t*.1)),g=fb(vec2(u.x*2.3-t*.2,u.y*4.+7.));vec3 c=mix(D*.75,M*.9,u.y*.55+.15);c=mix(c,L*.52,smoothstep(.42,.75,f+.35*(1.-u.y)-.1));
    c+=smoothstep(.62,.8,g)*L*.1;return c;`, .46, { c: 8, f: 'puff', vx: 240, vy: -60, g: -30 }],
  // сложенный лист: сгибы, грани по очереди ловят свет
  'перенос в другое место': [`vec2 p=u*vec2(1.25,1.25);vec2 i=floor(p),f=fract(p);float o=mod(i.x+i.y,2.),z=o>.5?f.x-f.y:f.x+f.y-1.,k=step(0.,z),l=.5+.5*sin(i.x*1.7+i.y*2.3+k*2.1+t*.4);
    vec3 c=mix(D*.55,M,.2+.7*l);c+=smoothstep(.05,.0,abs(z))*L*.3;c+=smoothstep(.04,.0,min(min(f.x,1.-f.x),min(f.y,1.-f.y)))*L*.18;return c;`, .42, { c: 12, f: 'pane', vx: 60, vy: -160, g: 30 }],
  // обожжённая глина: трещины, внутри тлеет
  'фигурка или кость ожила': [`vec2 p=u*2.2,i=floor(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(float(x),float(y));float d=length(g+.2+.6*vec2(h(g),h(g+3.))-p);if(d<a){b=a;a=d;}else if(d<b)b=d;}
    float e=b-a;vec3 c=mix(vec3(.12,.1,.085),vec3(.36,.31,.26),fb(u*3.)*(.5+.6*smoothstep(.0,.4,e)));c+=smoothstep(.22,.02,e)*M*(.85+.2*sin(t*.7+u.x*2.));return c;`, .42, { c: 9, f: 'shard', vx: 110, vy: 30, g: 300 }],
  // кольчуга: ряды колец, тяжёлая волна проходит насквозь
  'доспех отозвался': [`vec2 p=u*vec2(2.5,2.9);p.y+=.16*sin(u.x*1.6-t*.5);p.x+=mod(floor(p.y),2.)*.5;vec2 f=fract(p)-.5;float l=length(f),l2=length(f-vec2(0.,.5)),k=.5+.5*sin(u.x*1.6-t*.5+1.2);
    vec3 c=D*.4;c+=smoothstep(.13,.04,abs(l-.38))*mix(M*.6,M,k)*(.75+.5*f.y);c+=smoothstep(.11,.03,abs(l2-.38))*M*.4;return c;`, .42, { c: 6, f: 'shard', vx: 140, vy: 10, g: 320 }],
  // меха: гармошка складок сходится и расходится, в глубине угли
  'усилила заклинание': [`float s=5.+1.1*sin(t*.42),x=(u.x-w*.5)*s*.55,f=abs(fract(x)-.5)*2.;vec3 c=mix(D*.4,M*.8,f*(.55+.45*u.y));c+=smoothstep(.85,1.,f)*L*.2;
    float e=fb(vec2(u.x*3.,u.y*4.-t*.25));c+=smoothstep(.55,.0,u.y)*smoothstep(.35,.75,e)*mix(M,L,.35)*.55;return c;`, .42, { c: 7, f: 'ember', vx: 90, vy: -170, g: -40 }],
  // мягкая земля, по ней один за другим проступают следы невидимой тяжести и затягиваются
  'призвали помощника': [`float f=fb(u*4.);vec3 c=mix(D*.5,mix(D,M,.6),f*.9);for(int i=0;i<6;i++){float q=float(i),k=fract(q/6.-t*.05),a=smoothstep(.0,.14,k)*smoothstep(1.,.45,k);
    vec2 p=u-vec2(w*(q+.5)/6.,.5+(mod(q,2.)-.5)*.42);float l=length(p*vec2(1.,1.3));c*=1.-.6*a*smoothstep(.24,.12,l);c+=a*smoothstep(.06,.0,abs(l-.235))*L*.3*smoothstep(.12,-.2,p.y);}
    return c;`, .42, { c: 8, f: 'puff', vx: 100, vy: -30, g: 200 }],
  // струны: каждая дрожит своей волной и держит звук
  'инструмент зазвучал волной': [`vec3 c=mix(D*.45,D*.9,fb(vec2(u.x*1.2,u.y*7.)));for(int i=0;i<5;i++){float q=float(i),y=.14+q*.18,m=sin(3.14159*u.x/w),d=abs(u.y-y-.035*m*sin(u.x*(2.2+q*.7)+q)*sin(t*(.7+.13*q)+q*2.));
    c+=smoothstep(.1,.0,d)*M*.4;c+=smoothstep(.026,.0,d)*L*.55;}return c;`, .42, { c: 7, f: 'dash', vx: 200, vy: -50, g: 40 }],
  // линза на мелкой сетке: под ней всё крупнее и ярче, она медленно ходит по плитке
  'особое зрение': [`vec2 o=vec2(w*(.5+.2*sin(t*.13)),.5+.08*sin(t*.19+1.)),p=u-o;float l=length(p),in1=smoothstep(.44,.36,l);vec2 q=o+p*mix(1.,.45+.35*l,in1),g=abs(fract(q*5.)-.5);
    float m=smoothstep(.25,.5,max(g.x,g.y));vec3 c=mix(D*.4,D*.8,m);c=mix(c,mix(D,M,.65)+m*M*.34,in1);c+=smoothstep(.035,.0,abs(l-.4))*L*.42;c+=in1*smoothstep(.16,.0,length(p-vec2(-.15,.16)))*L*.16;return c;`, .42, { c: 7, f: 'hex', vx: 150, vy: -50, g: 40 }],
  // дерево посоха, в сердцевине течёт свет
  'посох или жезл ударил светом': [`float y=abs(u.y-.5),v=.04*sin(u.x*1.7+t*.3);vec3 c=vec3(.21,.15,.1)*(.55+.7*fb(vec2(u.x*.9,u.y*11.)));float d=abs(u.y-.5-v),k=.6+.4*fb(vec2(u.x*1.6-t*.35,3.));
    c+=smoothstep(.36,.0,d)*M*.55*k;c+=smoothstep(.09,.0,d)*L*.5*k;c*=.65+.35*smoothstep(.5,.35,y);return c;`, .42, { c: 7, f: 'ember', vx: 190, vy: -50, g: 0 }],
  // почти ничего: прозрачная толща, в ней дрожат тонкие края
  'невидимость': [`float f=fb(u*1.3+vec2(t*.04,-t*.03));float a=abs(fract(f*5.)-.5);vec3 c=mix(vec3(.12,.13,.17),vec3(.27,.29,.36),u.y*.6+.3*f);c+=smoothstep(.12,.0,a)*mix(M,L,.5)*.22;return c;`, .46, { c: 8, f: 'puff', vx: 130, vy: -30, g: -10 }],
  // разрез: края разошлись, внутри вещество удара
  'особый удар оружием': [`float y=u.y-.5+.2*(u.x/w-.5)*2.,s=.13*sin(3.14159*clamp(u.x/w,0.,1.))*(1.+.12*sin(t*.6))+.02*sin(u.x*7.),d=abs(y)-s;vec3 c=mix(D*.45,D*.95,fb(u*3.));
    c+=smoothstep(.2,.0,d)*M*.35;c=mix(c,mix(M,L,.3)*(.7+.3*fb(vec2(u.x*3.-t*.2,u.y*5.))),smoothstep(.015,-.02,d));c+=smoothstep(.03,.0,abs(d))*L*.3;return c;`, .42, { c: 7, f: 'dash', vx: 210, vy: 40, g: 120 }],
  // пергамент: край тлеет, строки ещё светятся
  'прочитали свиток, он рассыпался': [`float e=min(min(u.x,w-u.x),min(u.y,1.-u.y))-.1*fb(u*4.+t*.03);vec3 c=vec3(.4,.32,.21)*(.55+.45*fb(u*3.));float y=u.y*5.,r=floor(y),ln=smoothstep(.32,.18,abs(fract(y)-.5))*step(.25,h(vec2(floor(u.x*6.+r*2.),r)));
    c=mix(c,mix(D,M,.5+.4*sin(t*.5+r)),ln*.75);c=mix(c,vec3(.07,.05,.045),smoothstep(.06,.0,e));c+=smoothstep(.04,.0,abs(e-.055))*vec3(.7,.3,.08)*(.7+.3*sin(t*.7+u.x*3.));return c;`, .44, { c: 6, f: 'ember', vx: 110, vy: -120, g: -30 }],
};

/** Роды, у которых есть материал. */
export const MAT_KINS = Object.keys(KIN);
/** @type {Map<string, Mat>} */
const made = new Map();
/** Материал рода в веществе вещи. @param {string} kin @param {Tone} T @returns {Mat | undefined} */
export function MAT_OF(kin, T) {
  const m = KIN[kin]; if (!m) return undefined; const k = `${kin} ${T.id}`, was = made.get(k); if (was) return was;
  const mat = { gl: `vec3 D=${v3(T.deep, .62)},M=${v3(T.mid, .56)},L=${v3(T.lite, .8)};${m[0]}`, veil: m[1], calm: true, grain: m[2] }; made.set(k, mat); return mat;
}
