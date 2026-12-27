// МАТЕРИАЛЫ ЧЕРТ (порция 6.4): чем живёт плитка, пока черта действует. Каждый продолжает свою сцену из feats.js. Как писать: ../glass-mats.js. Все спокойные.

/** @typedef {import('../glass-mats.js').Mat} Mat */
/** Клинок, по долу которого идёт стихия: сталь сверху и снизу, посередине русло; k — вещество русла. @param {string} body @param {Mat['grain']} grain @returns {Mat} */
const fuller = (body, grain) => ({ gl: `float y=u.y-.5+.035*sin(u.x*1.3+t*.2),a=abs(y),br=.5+.5*fb(vec2(u.x*.9,u.y*16.));vec3 c=mix(vec3(.1,.11,.15),vec3(.3,.32,.38),br*(.5+.5*smoothstep(-.5,.5,y)));c+=smoothstep(.03,.0,abs(a-.4))*vec3(.22,.23,.27);
    vec3 k;${body}float m=smoothstep(.27,.21,a+.04*(n(vec2(u.x*3.-t*.12,1.))-.5));c=mix(c*(1.-.45*smoothstep(.36,.27,a)),k,m);c+=smoothstep(.03,.0,abs(a-.25))*k*.5;return c;`, veil: .44, grain });

/** @type {Record<string, Mat>} */
export const MATS = {
  // печенье на противне: тёплая корка, шоколад, над ним ходит пар
  'chef-treats': { gl: `vec3 c=vec3(.16,.1,.07)+.04*n(u*9.);for(int i=0;i<6;i++){float q=float(i);vec2 p=u-vec2(.42+q*.86,.5+.07*sin(q*2.3));float r=length(p)+.03*sin(atan(p.y,p.x)*3.+q*2.);float m=smoothstep(.41,.37,r);
    float z=sqrt(max(0.,1.-r*r*5.6));vec3 k=mix(vec3(.4,.2,.08),vec3(.68,.43,.2),z*(.65+.5*(p.y-p.x*.5)+.2));k*=.85+.3*n(u*7.+q*4.);for(int j=0;j<4;j++){float a=float(j)*1.7+q*2.1;vec2 o=p-vec2(cos(a),sin(a))*.2;k=mix(k,vec3(.17,.08,.05),smoothstep(.085,.05,max(abs(o.x),abs(o.y*1.2))));}c=mix(c,k,m);}
    float s=fb(vec2(u.x*1.5+.4*sin(u.y*2.+t*.3),u.y*1.1-t*.16));c+=smoothstep(.45,.85,s)*vec3(.3,.26,.21)*.75;return c;`, veil: .46, grain: { c: 7, f: 'puff', vx: 90, vy: -90, g: -30 } },
  // готовый яд: густые разводы, со дна лениво идут пузыри
  'poisoner-brew': { gl: `vec2 p=u*1.25+vec2(t*.03,-t*.045),q=vec2(fb(p*1.5+t*.03),fb(p*1.5+8.));float f=fb(p+q*1.8),g=fb(p*1.4-q*1.5+20.);vec3 c=mix(vec3(.03,.08,.02),vec3(.24,.42,.08),smoothstep(.25,.72,f));c=mix(c,vec3(.24,.09,.32),.8*smoothstep(.5,.66,g));
    for(int i=0;i<8;i++){float k=float(i),s=fract(t*(.04+.03*h(vec2(k,2.)))+h(vec2(k,5.)));vec2 b=u-vec2(w*h(vec2(k,6.))+.06*sin(t*.5+k),s*1.15-.08);float r=.05+.075*h(vec2(k,7.)),l=length(b);c+=(smoothstep(r,r*.6,l)*.12+smoothstep(.03,.0,abs(l-r))*.22)*vec3(.6,.8,.3)*sin(s*3.14);}return c;`, veil: .44, grain: { c: 7, f: 'puff', vx: 80, vy: 30, g: 170 } },
  // сталь, по которой сползает плёнка яда: наплывы с тяжёлыми каплями
  'poisoner-coat': { gl: `float br=fb(vec2(u.x*1.1,u.y*14.));vec3 c=mix(vec3(.12,.13,.17),vec3(.34,.36,.42),br);c+=smoothstep(.035,.0,abs(u.y-.18))*.1;float e=.6+.13*sin(u.x*1.9+.6)+.09*sin(u.x*4.3);
    for(int i=0;i<7;i++){float q=float(i),x=w*(q+.5)/7.+.08*sin(q*5.),s=.5+.5*sin(t*(.13+.05*h(vec2(q,2.)))+q*1.9),y=.52-.36*s*h(vec2(q,8.)),d=abs(u.x-x);e=min(e,mix(y,1.2,smoothstep(.05,.17,d)));}
    float m=smoothstep(e-.03,e+.03,u.y),f=fb(u*vec2(2.,1.2)+vec2(0.,t*.09));vec3 k=mix(vec3(.05,.13,.02),vec3(.3,.46,.1),smoothstep(.2,.75,f));c=mix(c,k,m*.95);c+=smoothstep(.05,.0,abs(u.y-e-.03))*vec3(.3,.42,.13);return c;`, veil: .44, grain: { c: 6, f: 'puff', vx: 60, vy: 90, g: 260 } },
  'chromatic-infusion.fire': fuller('float f=fb(vec2(u.x*1.6-t*.3,u.y*3.2)+fb(u*2.2-t*.1));k=mix(vec3(.42,.07,.02),vec3(.85,.36,.07),smoothstep(.3,.75,f));k+=smoothstep(.66,.9,f)*vec3(.3,.26,.1);', { c: 6, f: 'puff', vx: 150, vy: -120, g: -120 }),
  'chromatic-infusion.cold': fuller('float a=1.-abs(2.*n(u*vec2(3.1,4.2)+n(u*2.)*1.6)-1.),l=.5+.5*sin(u.x*1.2-t*.4);k=mix(vec3(.14,.3,.46),vec3(.3,.5,.66),a);k+=pow(a,6.)*vec3(.26,.3,.32)*(.4+.6*l);', { c: 8, f: 'shard', vx: 150, vy: -30, g: 200 }),
  'chromatic-infusion.acid': fuller('float f=fb(vec2(u.x*1.3-t*.16,u.y*2.4)+1.3*fb(u*1.7+t*.05));k=mix(vec3(.16,.26,.02),vec3(.46,.62,.12),smoothstep(.28,.7,f));k+=smoothstep(.045,.0,abs(f-.52))*vec3(.22,.24,.08);', { c: 6, f: 'puff', vx: 110, vy: 40, g: 230 }),
  'chromatic-infusion.elec': fuller('float z=n(vec2(u.x*3.2-t*.32,u.y*4.+2.)),z2=n(vec2(u.x*5.1+t*.24,u.y*5.+30.));k=mix(vec3(.05,.08,.3),vec3(.12,.24,.6),fb(u*2.-t*.1));k+=(smoothstep(.09,.0,abs(z-.5))+.6*smoothstep(.06,.0,abs(z2-.5)))*vec3(.36,.46,.6);', { c: 7, f: 'dash', vx: 260, vy: -30, g: 0 }),
  'chromatic-infusion.poi': fuller('float f=fb(vec2(u.x*1.1-t*.1,u.y*2.)+1.7*fb(u*1.4-t*.05+5.));k=mix(vec3(.07,.11,.06),vec3(.3,.42,.18),smoothstep(.25,.75,f));k=mix(k,vec3(.26,.14,.32),.6*smoothstep(.55,.72,fb(u*1.7+vec2(t*.05,9.))));', { c: 7, f: 'puff', vx: 100, vy: -20, g: 40 }),
  // грозовая туча идёт вокруг плитки, изнутри медленно светлеет и гаснет дальняя молния
  'maelstrom-aura': { gl: `vec2 p=u-vec2(w*.5,.5);p.x*=.55;float r=length(p),a=2.2/(r+.45)+t*.14;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p*2.3;float f=fb(q+3.),g=fb(q*2.1+vec2(9.,t*.05));vec3 c=mix(vec3(.03,.05,.1),vec3(.24,.31,.42),smoothstep(.28,.72,f)*(.6+.4*g));
    float l=.5+.5*sin(t*.55);c+=l*l*smoothstep(.75,.1,length(u-vec2(w*.72,.4)))*vec3(.1,.16,.34)*g*1.6;float l2=.5+.5*sin(t*.41+2.);c+=l2*l2*smoothstep(.7,.1,length(u-vec2(w*.22,.6)))*vec3(.09,.14,.3)*g*1.6;return c;`, veil: .4, grain: { c: 7, f: 'puff', vx: 210, vy: -60, g: 0 } },
  // отполированная сталь: две линии сходятся в точку, и точка ждёт
  'precise-strike-aim': { gl: `vec2 g=vec2(w*.84,.5);float br=fb(vec2(u.x*1.1,u.y*18.));vec3 c=mix(vec3(.1,.11,.16),vec3(.27,.29,.36),br*(.5+.5*u.y));float x=clamp(u.x/g.x,0.,1.),y=abs(u.y-.5),e=.42*(1.-x)*(1.+.05*sin(t*.5));c=mix(c,mix(vec3(.28,.31,.4),vec3(.42,.46,.55),br)*(.75+.35*smoothstep(-.1,.1,u.y-.5)),smoothstep(e+.02,e-.02,y)*step(u.x,g.x));
    c+=smoothstep(.028,.0,abs(y-e))*step(u.x,g.x)*vec3(.4,.35,.22)*(.35+.65*x);float d=length(u-g),b=.62+.38*sin(t*.8);c+=smoothstep(.34,.0,d)*vec3(.5,.4,.2)*b*.8+smoothstep(.06,.02,d)*.5;return c;`, veil: .42, grain: { c: 6, f: 'dash', vx: 250, vy: 0, g: 0 } },
  // четыре силы в одной плитке: не смешиваются, теснят друг друга
  'chaotic-flare': { gl: `vec2 p=u*vec2(.8,1.1);p+=.8*vec2(fb(p*1.3+t*.05),fb(p*1.3+vec2(7.,-t*.04)));p+=.5*vec2(fb(p*2.+vec2(t*.04,3.)),fb(p*2.+13.));float a=n(p*1.5),b=n(p*1.5+vec2(31.,5.)),m=smoothstep(.42,.58,a),l=smoothstep(.42,.58,b);vec3 c=mix(mix(vec3(.44,.08,.06),vec3(.2,.14,.5),m),mix(vec3(.44,.3,.07),vec3(.2,.32,.42),m),l);
    c*=.62+.7*fb(p*3.);c+=(smoothstep(.05,.0,abs(a-.5))+smoothstep(.05,.0,abs(b-.5)))*vec3(.2,.17,.2);return c;`, veil: .42, grain: { c: 7, f: 'puff', vx: 190, vy: -70, g: 0 } },
  // ветер с пылью: длинные струи обгоняют друг друга
  'chaotic-flare-4': { gl: `float y=u.y+.1*sin(u.x*1.1-t*.35);vec3 c=mix(vec3(.12,.11,.12),vec3(.25,.23,.22),fb(vec2(u.x*.5-t*.16,y*2.)));for(int i=0;i<3;i++){float q=float(i);float s=fb(vec2(u.x*(.42+.12*q)-t*(.2+.08*q)+q*9.,y*(5.+q*2.)+q*3.));c+=smoothstep(.45,.85,s)*mix(vec3(.4,.35,.26),vec3(.3,.36,.42),q*.5)*.55;}return c;`, veil: .42, grain: { c: 6, f: 'dash', vx: 340, vy: -20, g: 0 } },
};
