// РИСУНКИ НА ВИДЕОКАРТЕ для заклинаний 8 и 9 круга, часть вторая: из чего на время становится сама плитка (B: её середина и полуразмеры). Песок на поющей
// пластине, самоцвет, адамант, шкура, дерево, камень, золото, лёд, живые жилы, старость, разрыв, чужие миры. Большое, во весь лист: spells89-lens.js.

const SUN = 'normalize(vec3(-.45,-.65,.62))';
const BOX = 'uniform vec4 B; float box(vec2 p){vec2 e=abs(p-B.xy)-B.zw+9.;return length(max(e,0.))+min(max(e.x,e.y),0.)-9.;}\n';

// ---------- Песок на поющей пластине: где пластина стоит, там он и собирается. N0, N1 два узора, MX между ними, ORD собрался, SH дрожит ----------
export const SANDS = `${BOX}uniform vec2 N0; uniform vec2 N1; uniform float MX; uniform float ORD; uniform float DENS; uniform float SH; uniform vec3 CO; uniform float AL; uniform float t;
float fig(vec2 u,vec2 k){vec2 a=u*3.14159;return cos(k.x*a.x)*cos(k.y*a.y)-cos(k.y*a.x)*cos(k.x*a.y);}
vec4 look(vec2 p){float d=box(p);if(d>.5)return vec4(0.);vec2 u=(p-B.xy)/B.zw;float f=mix(fig(u,N0),fig(u,N1),MX);vec2 g=floor(p*1.25);float s=h(g),s2=h(g+17.);float w=mix(1.,exp(-abs(f)*7.),ORD);float gr=step(1.-DENS*mix(.34,1.05,ORD)*w,s);float hump=exp(-abs(f)*5.)*ORD*DENS;
 float an=.5+.5*sin(f*9.-t*22.);vec3 c=mix(CO*.65,vec3(1.),s2*.7);float a=gr*(.72+.28*s2);float bg=.42*AL*max(ORD,.4)*smoothstep(.5,-2.,d);vec3 o=vec3(.03,.04,.09)*bg+CO*an*SH*ORD*.16*(1.-hump);o=mix(o,c,a*AL)+CO*hump*.12*AL;return vec4(clamp(o,0.,1.),min(.95,max(bg+an*SH*ORD*.1,a*AL)));}`;

// ---------- Самоцвет вокруг плитки: огранка от краёв, внутри гуляет свет. UP сколько наросло, ROT поворот света, HOT вспышка ----------
export const JEWEL = `${BOX}uniform float UP; uniform float ROT; uniform float HOT; uniform float AL; uniform vec3 CO;
vec4 look(vec2 p){vec2 q=(p-B.xy)/B.zw,a=abs(q);float asp=B.z/B.w;vec2 e=(1.-a)*vec2(asp,1.);float c0=(e.x+e.y)*.7071-.32,dd=min(min(e.x,e.y),c0);if(dd<0.)return vec4(0.);
 // чья это грань: сторона и поясок
 vec2 N=e.x<e.y?vec2(sign(q.x),0.):vec2(0.,sign(q.y));float id=e.x<e.y?1.:2.;if(c0<min(e.x,e.y)){N=normalize(sign(q));id=3.+sign(q.x)*.5+sign(q.y);}float bl=dd<.2?0.:dd<.42?1.:2.;N*=bl<.5?.85:bl<1.5?.45:0.;vec3 V=normalize(vec3(N,1.));
 float gr=smoothstep(UP*1.5-.0,UP*1.5-.35,length(q-sign(q)*vec2(1.))*.55+.35*h(vec2(id,bl)));gr=max(gr,step(1.,UP));if(gr<=0.)return vec4(0.);
 vec2 r=q*vec2(asp,1.)*1.1+V.xy*1.7+vec2(ROT,ROT*.4);float k1=abs(fract(r.x*.9+r.y*.6)-.5)*2.,k2=abs(fract(r.x*.55-r.y*1.1+.3)-.5)*2.;float in_=smoothstep(.55,.95,k1)*.7+smoothstep(.6,.98,k2)*.7;float l=max(dot(V,${SUN}),0.);
 vec3 c=CO*(.22+.75*l)+CO*in_*.75+vec3(1.)*pow(in_*.75,3.)*.7;float ed=exp(-abs(dd-.2)*46.)+exp(-abs(dd-.42)*46.)*.7+exp(-dd*30.);float cn=exp(-abs(e.x-e.y)*30.)*step(dd,.42)*.4;c+=(ed+cn)*.6;c+=HOT*(.5+in_);float al=(bl>1.5?.56:.8)+.2*in_+ed*.2+HOT*.2;al=clamp(al,0.,.97)*gr*AL;return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Адамант: тёмное зеркало кованого металла. FR граница, до которой он дошёл; HT куда ударили (x, y, сила): по металлу бежит свет, а сам он стоит ----------
export const ADAMANT = `${BOX}uniform float FR; uniform vec4 HT; uniform float t; uniform float AL;
vec4 look(vec2 p){float d=box(p);if(d>.6)return vec4(0.);vec2 u=(p-B.xy)/B.w;float br=fb(vec2(u.x*1.3,u.y*26.))*.6+n(vec2(u.x*5.,u.y*70.))*.4;float ed=smoothstep(-9.,-1.,d);vec2 g=(p-B.xy)/B.zw;vec3 N=normalize(vec3(ed*g*1.1+vec2(0.,(br-.5)*.32),1.));
 vec3 r=reflect(vec3(0.,0.,-1.),N);float y=-r.y+u.y*-.42+u.x*.1;vec3 c=mix(vec3(.05,.06,.09),vec3(.24,.28,.36),smoothstep(-.8,.1,y));c=mix(c,vec3(.03,.035,.06),.8*smoothstep(.2,.0,abs(y-.16)));c=mix(c,vec3(.62,.7,.84),smoothstep(.34,.72,y));c*=.8+.4*br;
 float hx=dot(N,${SUN});c+=pow(max(hx,0.),26.)*vec3(.9,.95,1.)*.6;c+=exp(-abs(d+1.6)*1.1)*vec3(.55,.62,.75)*.8;vec2 q=p-HT.xy;float l=length(q);c+=HT.z*(exp(-l*.035)*vec3(1.,.95,.85)+exp(-abs(l-HT.w)*.1)*vec3(.75,.85,1.)*.7);
 float a=smoothstep(.6,-.8,d)*AL;float x=(p.x-B.x+(p.y-B.y)*.5)/B.z,k=FR-x+.12*(n(p*.12)-.5);a*=smoothstep(-.01,.02,k);c+=exp(-abs(k)*22.)*vec3(.7,.85,1.)*step(FR,1.6);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Шкура на плитке: волоски лежат, их треплет ветер. KIND 0 тигр, 1 леопард, 2 волк, 3 медведь, 4 лиса, 5 зебра; FR докуда выросла, RUF взъерошена ----------
export const FUR = `${BOX}uniform float KIND; uniform float FR; uniform float RUF; uniform float t; uniform float AL;
vec3 coat(vec2 u){float f=fb(u*1.5+4.);if(KIND<.5){float s=sin(u.x*7.+2.6*fb(u*vec2(1.6,2.4))+1.2*sin(u.y*3.));vec3 c=mix(vec3(.93,.52,.14),vec3(.98,.84,.6),smoothstep(.3,1.,abs(u.y)));return mix(c,vec3(.09,.06,.05),smoothstep(.45,.62,s*(.8+.5*f)));}
 if(KIND<1.5){vec2 g=u*3.1;vec2 j=floor(g);float m=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 k=j+vec2(float(x),float(y));vec2 o=k+.5+.55*(vec2(h(k),h(k+5.))-.5);m=min(m,length((g-o)*vec2(1.,1.15))+.13*(n(g*3.)-.5));}vec3 c=mix(vec3(.9,.66,.3),vec3(.97,.86,.62),f);c=mix(c,vec3(.66,.38,.14),smoothstep(.36,.28,m));return mix(c,vec3(.1,.07,.05),smoothstep(.13,.07,abs(m-.33))*step(.42,n(g*2.1)+.12));}
 if(KIND<2.5)return mix(vec3(.24,.25,.29),vec3(.78,.78,.8),smoothstep(.25,.75,f+.28*u.y));if(KIND<3.5)return mix(vec3(.2,.12,.07),vec3(.5,.32,.18),smoothstep(.3,.8,f));if(KIND<4.5)return mix(vec3(.86,.38,.1),vec3(.98,.93,.86),smoothstep(.2,.85,u.y+.5*(f-.5)));
 float z=sin(u.x*8.5+1.7*sin(u.y*1.7+f*2.)+2.*f);return mix(vec3(.95,.93,.9),vec3(.08,.07,.08),smoothstep(-.12,.12,z));}
vec4 look(vec2 p){float d=box(p);vec2 u=(p-B.xy)/B.w;float wd=.45*sin(u.x*1.9-t*4.2+u.y)+.3*(fb(u*1.4-vec2(t*1.3,0.))-.5);vec2 dir=normalize(vec2(.62+wd*(.5+RUF),1.-.6*RUF*sin(t*30.+u.x*9.)*.5));vec2 ac=vec2(-dir.y,dir.x);
 float x=dot(p,ac),y=dot(p,dir);float len=n(vec2(x*.62,floor(y*.11+n(vec2(x*.5,2.))*3.)))*.5+n(vec2(x*1.25,y*.09))*.5;float out_=d-4.5*len*(1.+RUF);if(out_>1.)return vec4(0.);vec3 c=coat(u+(vec2(n(vec2(x*.7,y*.1)),n(vec2(x*.7,y*.1+9.)))-.5)*.16);
 float tip=fract(y*.075+n(vec2(x*.9,1.))*5.);float l=.52+.62*len*(.55+.6*tip)+.42*wd*.6;c*=clamp(l,.25,1.35);c+=vec3(.9,.95,1.)*pow(max(len*tip,0.),4.)*.35;c*=1.-.45*smoothstep(-6.,2.,d);
 float k=FR-(p.x-B.x)/B.z+.3*(len-.5);float a=smoothstep(1.,-1.2,out_)*smoothstep(-.05,.05,k)*AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Вещество: 0 дерево, 1 камень, 2 золото, 3 лёд, 4 вода. Из K0 в K1, граница FR идёт слева направо, на ней старое горит светом нового ----------
export const MATTER = `${BOX}uniform float K0; uniform float K1; uniform float FR; uniform float AL; uniform float t;
float ht(vec2 u,float k){if(k<.5){float r=length(vec2(u.x*.16,u.y*1.1+.25*sin(u.x*.9))+vec2(.3,.9));return .5+.22*sin((r+.05*fb(u*3.))*46.)+.25*n(vec2(u.x*3.,u.y*50.));}if(k<1.5)return fb(u*2.3)*.9+.25*fb(u*9.);if(k<2.5)return .7*fb(u*2.6+3.)+.12*n(u*14.);if(k<3.5)return .55*abs(2.*fb(u*1.6)-1.)+.2*fb(u*5.);return .35*sin(u.x*4.+t*4.+2.*fb(u*1.5+t*.6))+.3*fb(u*2.6-t*.5);}
vec3 mt(vec2 u,float k){float h0=ht(u,k),e=.025;vec3 N=normalize(vec3(-(ht(u+vec2(e,0.),k)-h0)/e*.3,-(ht(u+vec2(0.,e),k)-h0)/e*.3,1.));float l=max(dot(N,${SUN}),0.),sp=pow(max(dot(N,normalize(${SUN}+vec3(0.,0.,1.))),0.),30.);float y=N.y*-1.4+.3*u.y;
 if(k<.5)return mix(vec3(.3,.16,.07),vec3(.72,.47,.25),h0)*(.55+.75*l)+sp*.12;if(k<1.5){float v=pow(1.-abs(2.*fb(u*1.2+fb(u*2.))-1.),12.);return mix(vec3(.42,.42,.45),vec3(.74,.73,.72),h0)*(.45+.85*l)-v*.22;}
 if(k<2.5){vec3 c=mix(vec3(.42,.2,.03),vec3(.95,.66,.16),smoothstep(-.7,.5,y+.5*(h0-.5)));c=mix(c,vec3(1.,.93,.62),smoothstep(.35,1.,y+l*.4));return c*(.75+.4*l)+sp*.8;}
 if(k<3.5){float cr=smoothstep(.06,.0,abs(fb(u*1.9+N.xy)-.5));return mix(vec3(.3,.58,.8),vec3(.86,.96,1.),h0*.8+.3*l)+cr*.35+sp*.8;}
 return mix(vec3(.05,.3,.46),vec3(.3,.72,.82),.5+.6*(h0-.3))+sp*.9+smoothstep(.45,.6,h0)*.18;}
vec4 look(vec2 p){float d=box(p);if(d>.6)return vec4(0.);vec2 u=(p-B.xy)/B.w;float x=(p.x-B.x)/B.z+.18*u.y,k=FR-x+.28*(fb(u*2.4+K1)-.5);vec3 a0=K0<0.?vec3(0.):mt(u,K0),a1=mt(u,K1);float m=smoothstep(-.015,.015,k),al=mix(K0<0.?0.:1.,K1<0.?0.:1.,m);vec3 c=K1<0.?a0:mix(a0,a1,m);if(K0<0.)c=a1;float g=exp(-abs(k)*16.);
 vec3 gc=K1<.5?vec3(1.,.72,.4):K1<1.5?vec3(.9,.92,1.):K1<2.5?vec3(1.,.85,.4):vec3(.6,.95,1.);c*=1.-.42*smoothstep(-7.,0.,d);c+=exp(-abs(d+1.6)*.9)*.22;c+=gc*g*.95;al=max(al,g*.9)*smoothstep(.6,-.8,d)*AL;return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Жизнь прорастает из середины: жилы ветвятся до RAD, BEAT удар сердца, FLESH сколько уже стало плотью ----------
export const VITAL = `${BOX}uniform float RAD; uniform float BEAT; uniform float FLESH; uniform float AL; uniform float t;
vec4 look(vec2 p){float d=box(p);if(d>.6)return vec4(0.);vec2 q=p-B.xy;float r=length(q*vec2(.8,1.1));vec2 u=q/B.w;vec2 w=u*1.15+.35*(vec2(fb(u*1.7+3.),fb(u*1.7+8.))-.5);float a=pow(1.-abs(2.*n(w*1.5+2.)-1.),9.),b=pow(1.-abs(2.*n(w*3.4+6.)-1.),8.)*.8,c0=pow(1.-abs(2.*n(w*7.5)-1.),7.)*.5;
 float k=RAD-r+16.*(n(u*3.)-.5),in_=smoothstep(0.,14.,k),v=(a*in_+b*smoothstep(12.,34.,k)+c0*smoothstep(30.,60.,k));float run=exp(-pow((r-RAD*BEAT)/16.,2.))*step(.01,BEAT);
 vec3 c=mix(vec3(.75,.08,.1),vec3(1.,.72,.36),clamp(v*.7+run,0.,1.));float he=exp(-r*r/(130.+240.*(1.-BEAT)))*(.75+.6*(1.-BEAT));float fl=FLESH*smoothstep(20.,60.,k)*(.7+.5*fb(u*5.));vec3 cl=mix(vec3(.42,.26,.2),vec3(.8,.58,.44),fb(u*2.5+1.));
 float A=clamp(v*(.75+.5*run)+he,0.,1.);vec3 o=mix(cl*fl*.85,c*(1.+.6*run),A);A=max(A,fl*.85);float ed=exp(-max(k,0.)*.09)*step(0.,k)*.55;o+=vec3(1.,.5,.25)*ed*.6;A=max(A,ed);return vec4(clamp(o,0.,1.),A)*smoothstep(.6,-1.,d)*AL;}`;

// ---------- Старость: лак пожелтел, пошёл сеткой трещин, снизу ползёт ржавчина и мох, сверху ложится пыль. A возраст 0…1 ----------
export const AGED = `${BOX}uniform float A; uniform float t;
vec2 vo(vec2 p){vec2 j=floor(p);float m=9.,m2=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 k=j+vec2(float(x),float(y));float d=length(k+vec2(h(k),h(k+7.))-p);if(d<m){m2=m;m=d;}else m2=min(m2,d);}return vec2(m,m2);}
vec4 look(vec2 p){float d=box(p);if(d>.6)return vec4(0.);vec2 u=(p-B.xy)/B.w;float f=fb(u*1.4+2.),g=fb(u*5.);vec2 v=vo(u*3.4+.5*g),v2=vo(u*8.+3.);float gap=v.y-v.x,g2=v2.y-v2.x;float cr=smoothstep(.11*A,.0,gap)*smoothstep(.15,.4,A+.3*(f-.5)),cr2=smoothstep(.1*A,.0,g2)*smoothstep(.4,.75,A+.4*(f-.5))*.7;
 float lit=smoothstep(.2*A+.02,.1*A,gap)*(1.-cr)*A*.4;float ru=smoothstep(.62-.5*A,.78-.42*A,f+.24*u.y+.12*g)*smoothstep(.2,.7,A);vec3 rc=mix(vec3(.3,.12,.05),vec3(.72,.36,.14),g*1.2);float mo=smoothstep(.64,.74,fb(u*2.4+9.)+.2*u.y)*smoothstep(.45,.9,A);rc=mix(rc,vec3(.22,.29,.12)*(.6+g),mo);
 float du=smoothstep(.1,-1.1,u.y+.35*(g-.5))*smoothstep(.5,1.,A);vec3 c=vec3(.46,.33,.16);float a=.46*A;c=mix(c,rc,ru);a=max(a,ru*.86);c=mix(c,vec3(.6,.57,.52)*(.8+.4*n(p*.8)),du*.75);a=max(a,du*.72);c=mix(c,vec3(.95,.86,.66),lit);a=max(a,lit);c=mix(c,vec3(.05,.03,.04),max(cr,cr2));a=max(a,max(cr,cr2)*.95);a*=smoothstep(.6,-.8,d);return vec4(c*a,a);}`;

// ---------- Клинок-разрыв: в форме лезвия вырезано само пространство, внутри далёкие звёзды, край горит. Остриём вправо; PW раскрылся, HIT рубит ----------
export const RIP = `uniform float t; uniform float PW; uniform float HIT; uniform vec2 DR;
vec4 look(vec2 p){vec2 u=vec2(p.x/R.x,(p.y-R.y*.5)/(R.y*.5));float x=(u.x-.05)/.9;float w=.5*pow(clamp(x*4.,0.,1.),.6)*(1.-.35*x)*smoothstep(1.02,.62,x)*PW;w+=.07*(n(vec2(u.x*26.,t*7.))-.5)*step(.02,w);float y=u.y+.16*sin(x*2.6)-.08;float d=abs(y)-w;if(x<-.05||x>1.06)return vec4(0.);
 float in_=smoothstep(.03,-.03,d)*step(0.,x);vec2 q=p*.055+DR;float neb=fb(q*.55+t*.05);vec3 c=mix(vec3(.01,.0,.03),vec3(.3,.07,.42),smoothstep(.45,.85,neb));c+=vec3(.1,.25,.6)*smoothstep(.6,.85,fb(q*.8+9.));for(int i=0;i<2;i++){vec2 g=q*(1.3+float(i)*1.4)+DR*float(i);float s=h(floor(g)+float(i)*7.);c+=step(.84,s)*smoothstep(.3,.0,length(fract(g)-.5))*(.7+.5*sin(t*3.+s*50.));}
 float e=exp(-abs(d)*(R.y*.5)*.55)+exp(-abs(d)*(R.y*.5)*.12)*.42;e*=smoothstep(-.03,.03,x)*smoothstep(1.06,.96,x)*step(.02,PW);vec3 ec=mix(vec3(.86,.16,.62),vec3(1.,.94,1.),clamp(e*.8+HIT*.4,0.,1.));float a=max(in_,clamp(e*(.95+HIT),0.,1.));vec3 o=mix(c*in_,ec,clamp(e*(.8+HIT*.4),0.,1.));return vec4(clamp(o,0.,1.)*max(a*.0+1.,0.)*step(.001,a),a);}`;

// ---------- Чужие миры в разломах: W[4] вес каждого (дальний мир, разлом, червоточина, тёмный холод); SPL поделено ли на четверти ----------
export const WORLDS = `${BOX}uniform vec4 W; uniform float SPL; uniform float t; uniform float AL; uniform float WIDE;
vec3 far0(vec2 u){float f=fb(u*1.5+vec2(t*.1,0.)),g=fb(u*3.+f*2.-t*.15);vec3 c=mix(vec3(.2,.02,.24),vec3(.85,.3,.7),smoothstep(.3,.8,g));float r=length(u-vec2(0.,.0));c+=vec3(.6,1.,.5)*smoothstep(.09,.0,abs(r-.42-.12*sin(t*1.3)+.25*(f-.5)))*.6;return c;}
vec3 rift(vec2 u){float a=1.-abs(2.*fb(u*1.3+vec2(0.,t*.08))-1.),b=1.-abs(2.*fb(u*3.1+4.)-1.);vec3 c=vec3(.06,.03,.16)+vec3(.2,.12,.4)*fb(u*2.);return c+vec3(.7,.55,1.)*pow(a,16.)*1.6+vec3(.5,.4,1.)*pow(b,14.)*.8;}
vec3 worm(vec2 u){float r=length(u)+.02;float s=log(r)*3.2+t*2.4;vec2 d=mat2(cos(s),-sin(s),sin(s),cos(s))*u/r;float f=n3(vec3(d*2.2,log(r)*1.6+t*1.5));vec3 c=mix(vec3(.02,.14,.24),vec3(.3,.95,.95),smoothstep(.4,.85,f));return c*smoothstep(.02,.5,r)+vec3(.95,1.,1.)*exp(-r*7.);}
vec3 cold(vec2 u){vec2 g=u*6.;float s=h(floor(g));vec3 c=mix(vec3(.01,.02,.06),vec3(.1,.2,.36),fb(u*1.4+t*.04));c+=step(.8,s)*smoothstep(.32,.0,length(fract(g)-.5))*vec3(.8,.92,1.);float f=1.-abs(2.*fb(u*2.6+3.)-1.);return c+vec3(.55,.8,1.)*pow(f,12.)*.45;}
vec4 look(vec2 p){float d=box(p)-WIDE;if(d>1.)return vec4(0.);vec2 u=(p-B.xy)/B.w;float a=0.;vec3 c=vec3(0.);float x=u.x/(B.z/B.w)*2.+.12*(n(vec2(u.y*5.,1.))-.5);float q=x<-1.?0.:x<0.?1.:x<1.?2.:3.;vec4 k=mix(W,vec4(q<.5,q>.5&&q<1.5,q>1.5&&q<2.5,q>2.5)*(.35+.65*W),SPL);
 float s=B.z/B.w*.75*SPL;if(k.x>.01)c+=k.x*far0(u+vec2(s,0.));if(k.y>.01)c+=k.y*rift(u+vec2(s*.33,0.));if(k.z>.01)c+=k.z*worm(u-vec2(s*.33,0.));if(k.w>.01)c+=k.w*cold(u-vec2(s,0.));
 float m=min(abs(x),abs(abs(x)-1.));c+=SPL*exp(-m*18.)*vec3(.9,.85,1.);a=smoothstep(1.,-1.,d)*AL;return vec4(clamp(c,0.,1.)*a,a);}`;
