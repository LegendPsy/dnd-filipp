// МАТЕРИАЛЫ РАС, часть первая (порция 6.5): чем живёт плитка, пока умение действует. Каждый продолжает свою сцену из races.js и races-body.js. Как писать:
// ../glass-mats.js. Все спокойные.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // чёрно-синее перо под лупой: стержень наискось, от него ровные бородки, по ним медленно ходит холодный отлив
  'blessing-of-the-raven-queen': { gl: `vec2 p=u-vec2(w*.5,.5);p=mat2(.985,-.17,.17,.985)*p;float a=abs(p.y+.03*sin(p.x*1.1)),s=p.x-a*1.15,b=sin(s*46.+2.*n(vec2(s*3.,a*5.))),lit=.5+.5*b,sh=.5+.5*sin(p.x*1.5-a*2.6-t*.45+1.5*fb(p*1.3));
    vec3 c=mix(vec3(.03,.03,.07),vec3(.12,.12,.24),lit*.7);c+=lit*sh*sh*mix(vec3(.1,.13,.42),vec3(.24,.1,.4),smoothstep(-.8,1.,p.x*.6))*.95;float gap=smoothstep(.62,.7,n(vec2(floor(s*7.3),4.)))*smoothstep(.2,.45,a);c*=1.-.6*gap*smoothstep(.0,.3,lit);
    c=mix(c,vec3(.42,.42,.56),smoothstep(.035,.012,a)*.85);c+=smoothstep(.55,.9,fb(vec2(u.x*1.2-t*.07,u.y*2.+t*.03)))*vec3(.1,.13,.2);return c;`, veil: .42, grain: { c: 6, f: 'dash', vx: 60, vy: 70, g: 90 } },
  // нутро заводной игрушки: латунные шестерни в полумраке, все крутятся от одной
  'tinker-toy': { gl: `vec3 c=vec3(.07,.05,.045)+.03*n(u*14.);for(int i=0;i<7;i++){float k=float(i),R0=.3+.12*sin(k*2.7),z=9.+floor(R0*18.),d=mod(k,2.)<.5?1.:-1.;vec2 p=u-vec2(k*.63+.06,.5+.24*sin(k*1.9+.6));float r=length(p),a=atan(p.y,p.x)+d*t*.032/R0+k*.5,g=R0+.034*clamp(sin(a*z)*2.4,-1.,1.);
    float m=smoothstep(g+.022,g-.022,r),h0=smoothstep(R0*.68,R0*.64,r)*smoothstep(R0*.28,R0*.32,r)*smoothstep(.16,.24,abs(sin(a*2.5))),l=.5+.5*sin(atan(p.y,p.x)*2.+.9);vec3 q=mix(vec3(.24,.14,.05),vec3(.66,.46,.18),l*.75+.25*n(vec2(r*60.,k)))*(.72+.28*step(.5,fract(k*.5)));
    q=mix(q,vec3(.3,.18,.07),smoothstep(.02,.0,abs(r-R0*.68))*.7);q*=1.-.7*smoothstep(.05,.035,r);c*=1.-.45*smoothstep(g+.09,g,r);c=mix(c,q,m*(1.-h0));}return c*.92;`, veil: .46, grain: { c: 6, f: 'dash', vx: 120, vy: -40, g: 300 } },
  // изнутри крыла: перья из тёплого света лежат внахлёст и дышат
  'radiant-soul': { gl: `vec3 c=vec3(.2,.13,.1);for(int i=0;i<9;i++){float k=float(i),o=k*.5-.25+.05*sin(t*.5+k*.6);vec2 p=vec2(u.x-o-(1.-u.y)*.52,u.y-.06);float y=p.y/1.15,W=.34*sqrt(clamp(y*(1.12-y)*2.6,0.,1.)),d=abs(p.x)/max(W,.02);if(d<1.){float ln=.5+.5*sin((p.x*.9+p.y)*60.);vec3 q=mix(vec3(.38,.25,.16),vec3(.68,.53,.32),(1.-d)*.55+.3*y+.14*ln);
    q+=smoothstep(.1,.0,d)*vec3(.22,.19,.13);q*=.82+.24*sin(t*.55-k*.7);c=mix(c,q,smoothstep(1.,.88,d));c*=1.-.25*smoothstep(.8,1.,d)*step(0.,p.x);}}return c;`, veil: .46, grain: { c: 7, f: 'puff', vx: 90, vy: -60, g: -40 } },
  // под коркой раскалённое: корка плавает, трещины то шире, то уже
  'radiant-consumption': { gl: `vec2 p=u*vec2(1.05,1.3);p+=.35*vec2(fb(p*1.6+t*.05),fb(p*1.6+vec2(9.,-t*.04)));float m=fb(p*1.7+3.)*.7+.3*fb(p*4.),e=.47+.035*sin(t*.45),z=m-e;vec3 hot=mix(vec3(.62,.27,.05),vec3(.86,.62,.26),smoothstep(.0,.16,z)*(.6+.4*fb(p*3.-t*.08)));
    vec3 cr=mix(vec3(.045,.03,.03),vec3(.16,.1,.08),fb(u*7.));cr+=smoothstep(-.09,.0,z)*vec3(.42,.13,.02);vec3 c=mix(cr,hot,smoothstep(-.008,.018,z));return c;`, veil: .46, grain: { c: 7, f: 'ember', vx: 130, vy: -120, g: -110 } },
  // тяжёлая ткань савана: редкие мягкие складки, ветер ходит под ней
  'necrotic-shroud': { gl: `vec2 p=u;p.x+=.22*sin(p.y*2.2+t*.22)+.3*fb(p*.9+t*.05);p+=.55*vec2(fb(p*.8+21.),fb(p*.8+33.));float a=sin(p.x*1.9+p.y*.9+3.4*fb(p*.7+4.)+t*.13),b=sin(p.x*4.3-p.y*2.1+3.*fb(p*1.1+9.)),f=.5+.5*(a*.55+b*.45);vec3 c=mix(vec3(.025,.02,.045),vec3(.27,.25,.34),f);
    c*=.88+.12*sin(u.x*150.)*sin(u.y*110.);c+=smoothstep(.62,.95,f)*vec3(.09,.09,.12);float s=fb(vec2(u.x*1.4+t*.05,u.y*1.6-t*.1));c+=smoothstep(.52,.85,s)*(1.-f)*vec3(.08,.22,.2);float w0=fb(u*vec2(2.2,3.)+17.);c*=1.-.6*smoothstep(.66,.7,w0);return c;`, veil: .42, grain: { c: 7, f: 'puff', vx: 70, vy: 40, g: -30 } },
  // лес на рассвете сквозь запотевшее стекло: свет между стволами, на стекле капли
  'hidden-step': { gl: `float q=u.x*1.7+.1*fb(u*2.)-t*.016,tr=smoothstep(.5,.72,n(vec2(q*2.2,.3)))+.7*smoothstep(.56,.74,n(vec2(q*4.1+20.,.6)));float mist=fb(vec2(u.x*.9-t*.06,u.y*1.7)+fb(u*1.3+t*.03));vec3 c=mix(vec3(.07,.15,.11),vec3(.36,.47,.34),smoothstep(.0,1.1,u.y)*.75+.25*mist);c*=1.-.6*min(1.,tr)*smoothstep(1.25,.15,u.y*.55+mist*.6);
    c=mix(c,vec3(.5,.58,.5),smoothstep(.4,.85,mist)*.5);for(int i=0;i<16;i++){float k=float(i);vec2 b=u-vec2(w*h(vec2(k,1.)),h(vec2(k,7.)));float r=.022+.05*h(vec2(k,3.)),l=length(b);c+=smoothstep(r,r*.75,l)*(-.09+.24*smoothstep(-r,r,-b.y+b.x*.3))*vec3(.8,1.,.85);c+=smoothstep(.012,.0,length(b-vec2(-r*.35,r*.4)))*.4;}return c;`, veil: .44, grain: { c: 7, f: 'puff', vx: 80, vy: -20, g: 60 } },
  // степная трава, сквозь которую кто-то мчится: стебли ложатся волной и встают
  'felines-agility': { gl: `vec3 c=mix(vec3(.17,.11,.04),vec3(.4,.27,.1),smoothstep(0.,1.1,u.y));float wv=.5+.5*sin(u.x*1.7-u.y*.5-t*.34+1.3*fb(u*.8-t*.05));c*=.6+.55*wv;for(int i=0;i<3;i++){float k=float(i),b=(.22+.2*wv+.05*sin(t*.3+k))*u.y*u.y*(1.+k*.3),x=(u.x-b)*(9.+k*5.)+k*7.,id=floor(x),z=fract(x)-.5+.3*(h(vec2(id,k))-.5),H0=(.62+.5*h(vec2(id,k+4.)))*(1.06-k*.14),W=.3*(1.-u.y/H0);
    float m=smoothstep(W+.1,W-.06,abs(z))*smoothstep(H0+.02,H0-.06,u.y);vec3 q=mix(vec3(.3,.2,.06),vec3(.74,.56,.24),u.y/H0*.7+.3*h(vec2(id,k+9.)));q*=.42+.86*wv;c=mix(c,q,m*.85);}return c;`, veil: .46, grain: { c: 7, f: 'dash', vx: 260, vy: -50, g: 40 } },
  // мыльная плёнка: цвета лениво текут, у кромки пузыри
  'nimble-disengage': { gl: `vec2 q=u*vec2(.8,1.2);q+=.7*vec2(fb(q*1.3+t*.05),fb(q*1.3+vec2(7.,-t*.045)));float f=fb(q*1.5)*2.3+u.y*.6;float z=fract(f*.8)*4.;vec3 A=vec3(.5,.38,.22),B=vec3(.46,.22,.4),C=vec3(.2,.27,.5),D=vec3(.2,.44,.44);vec3 c=z<1.?mix(A,B,z):z<2.?mix(B,C,z-1.):z<3.?mix(C,D,z-2.):mix(D,A,z-3.);c*=.6+.5*fb(q*2.+11.);
    for(int i=0;i<11;i++){float k=float(i),r=.04+.08*h(vec2(k,3.));vec2 b=u-vec2(w*h(vec2(k,1.))+.02*sin(t*.5+k),h(vec2(k,6.))>.5?.95-.04*h(vec2(k,8.)):.06);float l=length(b);c+=smoothstep(.022,.0,abs(l-r))*vec3(.3,.34,.36)+smoothstep(.02,.0,length(b-vec2(-r*.35,r*.35)))*.35;}return c;`, veil: .44, grain: { c: 7, f: 'puff', vx: 90, vy: -30, g: 30 } },
  // холодный пот: по сизой коже медленно ползут крупные капли и оставляют мокрые дорожки
  'grovel-cower-and-beg': { gl: `vec3 c=mix(vec3(.1,.12,.15),vec3(.25,.28,.32),fb(u*vec2(1.3,1.8)+2.));c*=.9+.16*n(u*24.);for(int i=0;i<9;i++){float k=float(i),x=w*(k+.35+.4*h(vec2(k,2.)))/9.,s=fract(t*(.018+.014*h(vec2(k,4.)))+h(vec2(k,5.))),y=1.12-1.28*(s+.035*sin(s*25.)),r=.045+.05*h(vec2(k,6.));vec2 b=u-vec2(x+.02*sin(u.y*7.+k),y);
    float tr=smoothstep(r*.55,r*.2,abs(b.x))*step(0.,b.y)*smoothstep(1.2,.0,b.y);c+=tr*vec3(.07,.1,.12);b.y*=b.y>0.?.72:1.;float l=length(b)/r;if(l<1.){c=mix(c,vec3(.34,.42,.48),.65*(1.-l*.4)*smoothstep(1.,.8,l));c+=smoothstep(.6,.86,l)*smoothstep(1.,.88,l)*step(b.y,0.)*vec3(.2,.24,.26);c+=smoothstep(.45,.0,length(b/r-vec2(-.3,.35)))*.4;}}return c;`, veil: .44, grain: { c: 7, f: 'puff', vx: 40, vy: 90, g: 380 } },
};
