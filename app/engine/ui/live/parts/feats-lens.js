// РИСУНКИ НА ВИДЕОКАРТЕ для черт (как это устроено: ../lens.js). Предмет с ровной заливкой линиями Алексей возвращал как «нарисовано»,
// поэтому сталь, хлеб, яд, облако, иней и глыбу считает рельеф, а свет на них даёт солнце слева сверху.

const SUN = 'normalize(vec3(-.5,-.68,.62))';

// ---------- Клинок: лежит вправо, рукоять у левого края. COAT докуда дошло (0 рукоять, 1 остриё), KIND чем покрыт: 0 вязким, 1 инеем, 2 жаром, 3 током ----------
export const BLADE = `uniform float t; uniform float COAT; uniform float KIND; uniform vec3 CD; uniform vec3 CM; uniform vec3 CL;
float film(vec2 p){return n(vec2(p.x*.05-t*.4,p.y*.12+3.))*7.+2.4*n(vec2(p.x*.11-t*.7,p.y*.2));}
vec4 look(vec2 p){float B=R.y*.17,g=R.x*.17,x=p.x,y=p.y-R.y*.5,s=(x-g)/(R.x-g-3.);vec4 o=vec4(0.);
 // рукоять: кожа виток к витку, навершие и крестовина
 if(x<g&&x>3.){float hw=B*.42,d=abs(y)-hw;if(d<1.){float c=sqrt(max(0.,1.-y*y/(hw*hw))),l=.35+.75*clamp(-y/hw*.6+.5*c,0.,1.);float st=.7+.3*abs(sin(x*.8+y*.55));o=vec4(mix(vec3(.17,.09,.06),vec3(.52,.32,.2),l)*st,1.)*smoothstep(.8,-.4,d);}}
 vec2 q=vec2(x-7.,y);float r=B*.62,l=length(q);if(l<r+1.){vec3 N=vec3(q/r,sqrt(max(0.,1.-l*l/(r*r))));float f=max(dot(N,${SUN}),0.);o=mix(o,vec4(vec3(.42,.28,.11)+vec3(.62,.5,.26)*f+pow(f,18.)*.6,1.),smoothstep(r+.6,r-.6,l));}
 if(s>0.&&s<1.){float hw=B*(1.-.2*s)*pow(clamp((1.-s)/.16,0.,1.),.62),m=smoothstep(.0,-.045,s-COAT*1.06+.05*(n(vec2(y*.16,9.))-.5));
  if(KIND<.5)hw+=m*(1.2+3.4*smoothstep(.35,.8,n(vec2(x*.07-t*.25,step(0.,y)*7.))));else if(KIND<1.5)hw+=m*(1.+4.*pow(n(vec2(x*.42,step(0.,y)*5.)),2.));
  float d=abs(y)-hw,v=y/max(hw,.01),a=abs(v);
  if(d<1.){float ny=a<.27&&s<.8?-v*2.1:a>.84?sign(v)*.85:sign(v)*.42;vec3 N=normalize(vec3(.05*(n(vec2(x*.5,y*3.))-.5),ny,1.));float df=max(dot(N,${SUN}),0.),env=fb(vec2(x*.02+ny*1.7,ny*2.+5.));
   vec3 c=mix(vec3(.17,.19,.26),vec3(.86,.9,.97),clamp(df*.95+(env-.42)*1.25,0.,1.));c*=.93+.1*n(vec2(x*.12,y*4.));c+=smoothstep(.93,1.,a)*.35;
   if(m>0.){vec3 k;if(KIND<.5){float e=1.1,h0=film(p);vec3 F=normalize(vec3(-(film(p+vec2(e,0.))-h0)/e,-(film(p+vec2(0.,e))-h0)/e+v*.5,1.1));float f=max(dot(F,${SUN}),0.);k=mix(CD,CM,.15+.95*f)+pow(f,30.)*CL*1.1+CL*.22*smoothstep(.55,1.,a);k=mix(k,c*(CM*1.1+.12),.38*(1.-smoothstep(.5,1.,a)));}
    else if(KIND<1.5){float w=n(p*.13),z=1.-abs(2.*n(p*vec2(.22,.3)+w*2.)-1.),z2=1.-abs(2.*n(p*.6+4.)-1.);k=mix(CD,CM,.35+.5*z)+CL*(.4*pow(z,5.)+.3*pow(z2,7.));k=mix(k,c*CL,.22);}
    else if(KIND<2.5){float f=fb(vec2(x*.04-t*1.1,y*.09))+.38*(1.-a);k=mix(CD,CM,smoothstep(.25,.62,f));k=mix(k,CL,smoothstep(.62,.95,f));}
    else{float z=abs(n(vec2(x*.055-t*2.2,y*.12+floor(t*7.)*3.))-.5),z2=abs(n(vec2(x*.09+t*1.6,y*.2+40.))-.5);k=mix(c*CM*.95,CM,.25)+CL*(smoothstep(.05,.0,z)+.6*smoothstep(.035,.0,z2));}
    float fr=smoothstep(.07,.0,abs(s-COAT*1.06+.02))*step(COAT,.985);c=mix(c,k,m*(KIND>2.5?.85:.94))+fr*CM*.5;}
   o=mix(o,vec4(clamp(c,0.,1.),1.),smoothstep(.7,-.5,d));}}
 vec2 b=abs(vec2(x-g,y))-vec2(3.6,B*2.1);float d=length(max(b,0.))+min(max(b.x,b.y),0.)-2.;if(d<1.){float f=clamp(.5-(x-g)/9.-y/(B*7.),0.,1.);o=mix(o,vec4(vec3(.36,.23,.09)+vec3(.72,.57,.3)*f*f,1.),smoothstep(.7,-.5,d));}
 return vec4(o.rgb*o.a,o.a);}`;

// ---------- Печенье: BAKE от сырого теста до румяного, BITE сколько раз откусили (0–3), S своё у каждого ----------
export const BAKED = `uniform float BAKE; uniform float BITE; uniform float S; uniform float PUFF;
float H(vec2 u){float a=atan(u.y,u.x),r=length(u)/(.9+.05*sin(a*3.+S)+.05*n(vec2(a*2.2+S,2.)));float z=PUFF*sqrt(max(0.,1.-r*r*.92))*.5;z+=.055*fb(u*3.+S)*BAKE;z-=.12*BAKE*smoothstep(.09,.0,abs(fb(u*2.1+S*2.)-.46))*smoothstep(1.,.5,r);return z;}
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.x*.5);float a=atan(u.y,u.x),ro=.9+.05*sin(a*3.+S)+.05*n(vec2(a*2.2+S,2.)),r=length(u)/ro;if(r>1.04)return vec4(0.);
 float al=smoothstep(1.02,.97,r),in_=0.;for(int i=0;i<3;i++){if(float(i)>=BITE)break;float b=-.5+float(i)*.95;vec2 c=vec2(cos(b),sin(b))*(.86-.16*float(i));float d=length(u-c)-(.5+.03*sin(atan(u.y-c.y,u.x-c.x)*9.));al*=smoothstep(-.015,.02,d);in_=max(in_,smoothstep(.16,.02,d));}
 if(al<=0.)return vec4(0.);float e=.02,h0=H(u);vec3 N=normalize(vec3(-(H(u+vec2(e,0.))-h0)/e,-(H(u+vec2(0.,e))-h0)/e,1.25));
 vec3 raw=vec3(.93,.85,.66),C=mix(vec3(.87,.61,.29),vec3(.55,.3,.11),smoothstep(.55,1.,r+.35*(fb(u*2.6+S)-.45)));C=mix(raw,C,BAKE);C*=.86+.22*n(u*22.+S);C=mix(C,vec3(.96,.86,.63)*(.75+.35*n(u*16.)),in_*.8);
 float ch=0.;vec2 L=vec2(0.);for(int i=0;i<7;i++){float f=float(i),b=f*2.399+S,k=.2+.2*f*.42;vec2 c=vec2(cos(b),sin(b))*k,q=u-c;float an=h(vec2(f,S))*6.;q=mat2(cos(an),sin(an),-sin(an),cos(an))*q;float d=max(abs(q.x)*.9,abs(q.y)*1.15)-.085-.03*h(vec2(f,S+2.));float m=smoothstep(.02,-.02,d);if(m>ch){ch=m;L=q;}}
 float f=max(dot(N,${SUN}),0.);vec3 c=C*(vec3(.3,.27,.3)+vec3(1.08,1.,.86)*f);c=mix(c,mix(vec3(.13,.06,.04),vec3(.42,.24,.15),clamp(.45-L.y*5.-L.x*3.,0.,1.)),ch*.95);
 return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Половина горячего каравая: SIDE какая, OPEN насколько развёрнута мякишем к нам ----------
export const LOAF = `uniform float SIDE; uniform float OPEN;
float cut(float y){return 5.*sin(y*.14)+7.*(n(vec2(y*.12,4.))-.5)+3.*(n(vec2(y*.5,8.))-.5);}
float D(vec2 u){return length(vec2(max(abs(u.x)-R.x*.2,0.),u.y*1.04))-R.y*.44-2.*sin(u.x*.05+1.);}
float H(vec2 u){float d=-D(u)/(R.y*.44),z=sqrt(clamp(1.-(1.-d)*(1.-d),0.,1.))*22.;z+=2.6*fb(u*.09)+.9*n(u*.5);for(int i=0;i<3;i++){float k=u.x-u.y*.55-(float(i)-1.)*R.x*.19;z-=5.*smoothstep(6.,1.,abs(k))*smoothstep(R.y*.36,R.y*.2,abs(u.y));}return z;}
vec4 look(vec2 p){vec2 u=p-R*.5;float d=D(u),k=(u.x-cut(u.y))*SIDE;float al=smoothstep(.8,-.8,d)*smoothstep(-.6,.6,k);if(al<=0.)return vec4(0.);
 float e=1.,h0=H(u);vec3 N=normalize(vec3(-(H(u+vec2(e,0.))-h0),-(H(u+vec2(0.,e))-h0),1.5));float f=max(dot(N,${SUN}),0.);
 vec3 C=mix(vec3(.88,.58,.24),vec3(.5,.24,.08),smoothstep(.35,.7,fb(u*.045+3.)+.0018*u.y*u.y*.3));for(int i=0;i<3;i++){float q=u.x-u.y*.55-(float(i)-1.)*R.x*.19;C=mix(C,vec3(.97,.83,.56),.85*smoothstep(6.,2.,abs(q))*smoothstep(R.y*.36,R.y*.2,abs(u.y)));}
 C=mix(C,vec3(.97,.93,.86),.42*smoothstep(.52,.72,fb(u*.16+20.)));vec3 c=C*(vec3(.3,.26,.28)+vec3(1.1,1.02,.88)*f);
 // мякиш: поры, тепло изнутри
 float w=OPEN*17.*sqrt(max(0.,1.-pow(u.y/(R.y*.46),2.))),m=smoothstep(w,w-2.5,k)*step(.5,w);float po=smoothstep(.34,.62,n(u*vec2(.55,.34)+3.)),p2=smoothstep(.5,.75,n(u*.95+9.));
 vec3 cr=mix(vec3(.86,.7,.44),vec3(1.,.95,.8),po)*(1.-.22*p2);c=mix(c,cr,m);c*=1.-.35*smoothstep(3.,0.,abs(k-w))*step(1.,w);return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Варево за стеклом плитки: LV уровень, MIX от чистого к готовому яду, BOIL кипит, TILT плеснуло ----------
export const BREW = `uniform float t; uniform float LV; uniform float MIX; uniform float BOIL; uniform float TILT; uniform float AL;
vec4 look(vec2 p){vec2 e=abs(p-R*.5)-R*.5+9.;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-9.;float al=smoothstep(.5,-.7,d)*AL;if(al<=0.)return vec4(0.);
 float y=(R.y-p.y),x=p.x-R.x*.5,sf=LV*R.y+TILT*x*.18+1.6*sin(p.x*.05+t*2.1)+1.1*sin(p.x*.11-t*2.9)+BOIL*2.2*(n(vec2(p.x*.09,t*3.))-.5);float dp=sf-y;if(dp<-1.)return vec4(0.);
 vec2 q=p*.024;vec2 w=vec2(fb(q+vec2(t*.12,-t*.2)),fb(q+vec2(5.,t*.16)));float f=fb(q*1.3+w*2.1);
 vec3 A=mix(vec3(.3,.2,.07),vec3(.82,.66,.27),f),P=mix(vec3(.05,.12,.03),vec3(.36,.55,.12),smoothstep(.25,.75,f));P=mix(P,vec3(.24,.1,.32),.75*smoothstep(.5,.66,fb(q*1.7-w*1.6+30.)));vec3 c=mix(A,P,MIX);
 c*=1.05-.5*clamp(dp/R.y,0.,1.);
 for(int i=0;i<9;i++){float k=float(i),s=.35+.5*h(vec2(k,3.)),u=fract(t*s*(.4+.6*BOIL)+h(vec2(k,5.)));vec2 b=vec2(R.x*(.06+.88*h(vec2(k,7.)))+4.*sin(t*2.+k),R.y-u*sf);float r=(2.+4.5*h(vec2(k,9.)))*(.5+.6*u),l=length(p-b);c+=BOIL*step(l,r)*(.1+.5*smoothstep(r*.55,r,l))*vec3(.62,.74,.34);c+=BOIL*smoothstep(r*.4,0.,length(p-b+r*.35))*.55;}
 c+=smoothstep(2.6,0.,abs(dp-1.3))*mix(vec3(1.,.9,.6),vec3(.8,.95,.5),MIX)*.6;float a=al*smoothstep(-1.,.6,dp)*.94;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Что по ту сторону: чужое небо. MODE 0 полосой там, где лист на миг стал тонким (C середина, FR радиус, WD ширина); 1 в щели шириной WD ----------
export const BEYOND = `uniform float t; uniform float MODE; uniform vec2 C; uniform float FR; uniform float WD; uniform float AL;
vec4 look(vec2 p){float a,rim=0.;if(MODE<.5){float r=distance(p,C)+16.*(n(p*.03)-.5);a=smoothstep(FR,FR-WD*.25,r)*smoothstep(FR-WD,FR-WD*.6,r);rim=smoothstep(5.,0.,abs(r-FR+3.));}
 else{vec2 u=p-R*.5;float v=u.y/(R.y*.5-3.),w=WD*pow(max(0.,1.-v*v),.7)*(1.+.28*(n(vec2(p.y*.1,t*.7))-.5)),k=u.x+3.2*(n(vec2(p.y*.075,2.))-.5)*WD*.16;float d=abs(k)-w;a=smoothstep(.8,-.8,d)*step(.4,w);rim=smoothstep(9.,0.,abs(d))*step(.4,w);a=max(a,rim*.55);}
 if(a<=0.)return vec4(0.);vec2 q=p*.011+vec2(t*.03,-t*.02);vec2 w=vec2(fb(q*1.4+3.),fb(q*1.4+17.));float f=fb(q*2.+w*2.),g=fb(q*2.6-w*1.7+9.);
 vec3 c=mix(vec3(.03,.03,.1),vec3(.17,.2,.5),smoothstep(.25,.7,f));c=mix(c,vec3(.74,.3,.62),.75*smoothstep(.48,.78,g));c=mix(c,vec3(.24,.78,.82),.7*smoothstep(.55,.85,f*g*2.3));
 for(int i=0;i<2;i++){float s=i==0?9.:17.;vec2 z=p/s+float(i)*7.,j=floor(z),o=vec2(h(j),h(j+31.))*.7+.15;float b=step(.62,h(j+13.));c+=b*smoothstep(.13,.0,length(fract(z)-o))*(.5+.8*h(j+3.));}
 c+=rim*vec3(.86,.9,1.)*.8;a*=AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Облако под солнцем: RAD край, HOLE дыра посередине, SPIN закрутка, DK тень, LT свет, HIT пробоина (x, y, r) ----------
export const CLOUD = `uniform float t; uniform float RAD; uniform float HOLE; uniform float SPIN; uniform float S; uniform float AL; uniform vec3 DK; uniform vec3 LT; uniform vec3 HIT; uniform vec2 ZZ;
float den(vec2 p){vec2 d=(p-R*.5)/ZZ;float r=length(d);float a=SPIN*(1.6-r);d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;vec2 q=d*2.3+S;q+=.7*vec2(fb(q*.9+t*.16),fb(q*.9+9.-t*.13));float f=fb(q*1.25);float b=smoothstep(RAD+.12,RAD-.5,r)*smoothstep(HOLE-.12,HOLE+.32,r+step(HOLE,.01));float k=smoothstep(HIT.z,HIT.z*.3,distance(p,HIT.xy)+(fb(p*.055+S)-.4)*HIT.z*1.1);return b*1.15+f*1.1-.92-k*1.4;}
vec4 look(vec2 p){float a=den(p);if(a<=0.)return vec4(0.);float b=den(p+vec2(-7.,-9.)),c=den(p+vec2(-16.,-20.));float l=clamp(.62+(a-b)*1.5+(a-c)*.7,0.,1.);vec3 o=mix(DK,LT,l*l*(3.-2.*l));float al=smoothstep(0.,.42,a)*AL;return vec4(o*al,al);}`;

// ---------- Иней: перья растут из середины C до FR, HW насколько подтаял ----------
export const FERN = `uniform vec2 C; uniform float FR; uniform float AL; uniform float S;
vec4 look(vec2 p){vec2 d=p-C;float r=length(d);if(r>FR+4.)return vec4(0.);float a=atan(d.y,d.x),o=0.,fill=0.;
 for(int j=0;j<2;j++){float N=j==0?17.:27.,k=a/6.28318*N+float(j)*.37+.22*(n(vec2(r*.03,float(j)*9.+S))-.5),i=floor(k),la=fract(k)-.5,L=FR*(j==0?.72:.5)*(.8+.45*h(vec2(mod(i,N),S+float(j)*3.)));if(r>L)continue;float ar=abs(la)*r*6.28318/N,v=r/L,w=(3.+r*.12)*pow(1.-v,.55);
  float sp=smoothstep(1.5,.3,ar),z=r*.5-ar*.95,b=abs(fract(z/3.6)-.5)*3.6,bb=smoothstep(1.05,.25,b)*smoothstep(w,w*.55,ar),z2=ar*.8+r*.3,b2=abs(fract(z2/2.1)-.5)*2.1;o=max(o,max(sp,bb*(.6+.4*smoothstep(.8,.2,b2)))*(1.-.35*float(j))*smoothstep(1.,.86,v));fill=max(fill,smoothstep(w*1.1,w*.3,ar)*smoothstep(1.,.7,v));}
 float ed=FR*(.62+.16*n(vec2(a*2.6,S))+.1*n(vec2(a*9.,S+4.))),sh=smoothstep(ed,ed*.55,r),z3=1.-abs(2.*n(p*.13+n(p*.05)*4.)-1.);fill=max(fill,sh*(.55+.9*pow(z3,3.)));o=max(o,sh*pow(z3,9.)*.8);float g=.55+.45*n(p*.35);vec3 c=mix(vec3(.5,.68,.92),vec3(.97,.99,1.),o*g);float al=clamp(o*.95*g+fill*.3,0.,1.)*AL;return vec4(c*al,al);}`;

// ---------- Глыба великана, крутится по-настоящему. K: 0 камень, 1 остывающая лава, 2 лёд, 3 земля с дёрном ----------
export const CHUNK = `uniform float S; uniform vec3 A; uniform float K; uniform float t;
mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x)*mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y);}
float bump(vec3 q){return n3(q*4.+S)*.6+n3(q*9.+S)*.3+n3(q*21.)*.16;}
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.x*.5);u.y=-u.y;mat3 m=rot(A);vec3 o=vec3(u*1.06,3.)*m,d=vec3(0.,0.,-1.)*m;float t0=-9.,t1=9.,t2=-9.;vec3 N=vec3(0.);
 for(int i=0;i<20;i++){float f=float(i),z=1.-2.*(f+.5)/20.,r=sqrt(1.-z*z),a=f*2.39996+S;vec3 q=normalize(vec3(cos(a)*r,sin(a)*r,z)+.44*(vec3(h(vec2(f,S)),h(vec2(f,S+3.)),h(vec2(f,S+7.)))-.5));float D=.7+.27*h(vec2(f*1.7,S+11.)),b=dot(q,d),e=D-dot(q,o);if(abs(b)<1e-4){if(e<0.)return vec4(0.);continue;}float k=e/b;if(b<0.){if(k>t0){t2=t0;t0=k;N=q;}else t2=max(t2,k);}else t1=min(t1,k);}
 if(t0>t1)return vec4(0.);vec3 P=o+d*t0;float w=.035,b0=bump(P),bk=K>1.5&&K<2.5?.05:K>2.5?.3:.17;vec3 G=vec3(bump(P+vec3(w,0.,0.))-b0,bump(P+vec3(0.,w,0.))-b0,bump(P+vec3(0.,0.,w))-b0)/w;vec3 V=m*normalize(N-G*bk);
 float edge=smoothstep(.075,.0,t0-t2),dif=max(dot(V,normalize(vec3(-.55,.72,.55))),0.),rim=pow(1.-max(V.z,0.),3.);vec3 c,C;
 if(K<.5){C=mix(vec3(.36,.34,.34),vec3(.62,.58,.53),n3(P*2.2+S+5.));C*=.74+.5*b0;C=mix(C,vec3(.8,.77,.72),edge*.45*n3(P*7.));c=C*(vec3(.36,.38,.46)*(.75+.25*V.y)+vec3(1.95,1.78,1.5)*dif)+rim*vec3(.07,.08,.12);}
 else if(K<1.5){float v=abs(n3(P*1.9+S+3.)-.5),v2=abs(n3(P*4.1+S+9.)-.5),g=smoothstep(.09,.0,v)+.55*smoothstep(.05,.0,v2);g+=edge*.35;C=mix(vec3(.12,.09,.09),vec3(.26,.2,.18),b0);c=C*(vec3(.4,.34,.36)+vec3(1.5,1.2,1.)*dif);c+=g*mix(vec3(1.,.24,.03),vec3(1.,.82,.36),smoothstep(.5,1.1,g+.3*n3(P*6.+t*1.4)));}
 else if(K<2.5){vec3 Q=P-d*.0+m[2]*.3;float in_=n3(P*2.4+V*1.3+S),cr=smoothstep(.05,.0,abs(n3(P*2.7+V*.9+S+6.)-.5));C=mix(vec3(.16,.38,.6),vec3(.66,.86,.97),in_*.75+.25*b0);c=C*(.42+.85*dif)+cr*.32*vec3(.85,.96,1.)+edge*vec3(.7,.85,.95)*.6+rim*vec3(.35,.55,.75)+pow(max(dot(V,normalize(vec3(-.3,.5,.85))),0.),40.)*.9;}
 else{C=mix(vec3(.21,.13,.075),vec3(.42,.28,.17),b0);C=mix(C,vec3(.56,.5,.42),.7*smoothstep(.62,.7,n3(P*5.+S)));float ms=smoothstep(.6,.74,n3(P*1.3+S+31.)+.2*N.y);C=mix(C,vec3(.25,.27,.12)*(.6+.8*n3(P*16.)),ms*.8);c=C*(vec3(.4,.4,.46)*(.75+.25*V.y)+vec3(1.9,1.72,1.4)*dif);}
 float al=smoothstep(0.,.05,t1-t0);return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Белое полотно поперёк удара: C куда упёрлось (x, y), SAG насколько прогнулось, T0 сколько развёрнуто, AL ----------
export const CLOTH = `uniform float t; uniform vec2 C; uniform float SAG; uniform float T0; uniform float AL;
float push(vec2 p){float x=(p.x-C.x)/74.;return SAG*exp(-x*x*.7);}
float H(vec2 p){float y=p.y-C.y-push(p),x=p.x-C.x;float k=x*.03+.35*sin(y*.03+1.)+1.5*fb(vec2(x*.009+t*.25,y*.012));float z=7.*sin(k*2.2)+1.5*sin(k*5.3+y*.03);float r=length(vec2(x,p.y-C.y-SAG));z*=smoothstep(4.,95.,r)*.8+.2;z+=2.2*sin(atan(p.y-C.y-SAG,x)*9.)*smoothstep(110.,20.,r)*smoothstep(0.,26.,r)*clamp(SAG/20.,0.,1.);return z;}
vec4 look(vec2 p){float hh=R.y*.5-SAG*0.-34.,y=p.y-C.y-push(p),w=hh+3.*sin(p.x*.06+t*2.);float d=abs(y)-w;float x=abs(p.x-C.x)/(R.x*.62);float al=smoothstep(.8,-.8,d)*smoothstep(T0+.02,T0-.02,x);if(al<=0.)return vec4(0.);
 float e=1.4,h0=H(p);vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-h0)/e,-(H(p+vec2(0.,e))-h0)/e-.012*SAG*sign(y)*.0,1.));float f=max(dot(N,${SUN}),0.);
 vec3 C1=vec3(.93,.94,.99)*(.95+.06*sin(p.x*1.7)*sin(p.y*1.7));C1=mix(C1,vec3(.93,.76,.42),smoothstep(1.5,.5,abs(abs(y)-w+7.)-1.2));vec3 c=C1*(vec3(.46,.48,.6)+vec3(.62,.58,.47)*f);al*=AL*.96;return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Живая струя (кровь, украденная сила, золото): до четырёх струй от точек SX (доли ширины) у нижнего края сливаются в одну у верхнего. HD докуда дотекла, TL откуда уже ушла (0 низ, 1 верх; с BK=1 наоборот, течёт вниз и сразу расходится). CA, CB краски, GLO ореол ----------
export const FLOW = `uniform float t; uniform vec4 SX; uniform float N; uniform float HD; uniform float TL; uniform float BK; uniform vec3 CA; uniform vec3 CB; uniform vec3 GLO;
float hgt(vec2 p){float v=1.-p.y/R.y,s=0.;for(int i=0;i<4;i++){float f=float(i);if(f>=N)break;float x0=i==0?SX.x:i==1?SX.y:i==2?SX.z:SX.w,c=mix(x0*R.x,R.x*.5,BK>.5?smoothstep(.76,1.,v):smoothstep(.0,.85,v))+sin(v*8.+f*2.3-t*2.4)*R.x*.06*sin(v*3.14)+(n(vec2(v*7.-t*1.6,f*5.))-.5)*R.x*.07;float w=R.x*(.026+.02*n(vec2(v*9.-t*2.2,f*7.)));if(abs(p.x-c)>w*3.)continue;float gv=mix(v,1.-v,BK),d=(p.x-c)/w,e=smoothstep(HD+.02,HD-.09,gv+.05*n(vec2(p.x*.09,f)))*smoothstep(TL-.02,TL+.12,gv+.06*n(vec2(p.x*.1,f+4.)));s+=exp(-d*d)*e;}return s;}
vec4 look(vec2 p){float s=hgt(p);if(s<.12)return vec4(0.);float e=1.,a=smoothstep(.3,.46,s);vec2 q=vec2(p.x*.05,p.y*.022+t*1.5);float m=fb(q+vec2(fb(q*1.3),0.)*1.6);vec3 N0=normalize(vec3(-(hgt(p+vec2(e,0.))-s)*9.-(m-.5)*1.2,-(hgt(p+vec2(0.,e))-s)*9.,.9));
 float f=max(dot(N0,${SUN}),0.),core=smoothstep(.45,1.1,s);vec3 c=mix(CA,CB,core*(.45+.8*m))+core*core*vec3(.35,.3,.22)*smoothstep(.45,.75,m)+pow(f,16.)*vec3(.6,.4,.36);float gl=smoothstep(.1,.4,s)*(1.-a)*.6;a*=.62+.38*core;return vec4(clamp(c,0.,1.)*a+GLO*gl*.6,min(1.,a+gl*.5));}`;

// ---------- Самоцвет: огранённый кристалл остриём вправо, ROLL поворот вокруг оси, DK тень, LT свет ----------
export const GEM = `uniform float ROLL; uniform vec3 DK; uniform vec3 LT;
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.x*.5);u.y=-u.y;float b=R.y/R.x,t0=-9.,t1=9.;vec3 N=vec3(0.),o=vec3(u,2.),d=vec3(0.,0.,-1.);
 for(int i=0;i<18;i++){float f=float(i),a=mod(f,6.)*1.0472+ROLL+(f>5.5?.0:.0);vec3 q=vec3(0.,cos(a),sin(a));float D=b*.86;if(f>11.5){q=normalize(vec3(-1.05,q.y,q.z));D=.56+.03*sin(f*3.);}else if(f>5.5){q=normalize(vec3(.62,q.y,q.z));D=.53+.03*sin(f*5.);}
  float k0=dot(q,d),e=D-dot(q,o);if(abs(k0)<1e-4){if(e<0.)return vec4(0.);continue;}float k=e/k0;if(k0<0.){if(k>t0){t0=k;N=q;}}else t1=min(t1,k);}
 if(t0>t1)return vec4(0.);vec3 P=o+d*t0;float th=(t1-t0)/b,df=max(dot(N,normalize(vec3(-.4,.75,.55))),0.),sp=pow(max(dot(N,normalize(vec3(-.25,.5,.85))),0.),26.);
 // свет внутри: задние грани просвечивают
 vec3 B=o+d*t1;float in_=.5+.5*sin(atan(B.y,B.z)*3.+B.x*7.+ROLL*2.),vv=smoothstep(.52,.6,n(P.xy*vec2(9.,22.)+P.z*8.+3.));vec3 c=mix(DK,LT,.16+.62*df+.24*in_*smoothstep(.1,1.4,th));c+=LT*.18*vv*in_+sp*.75;c+=LT*.5*smoothstep(.35,.0,th);
 float al=smoothstep(0.,.1,th);return vec4(clamp(c,0.,1.)*al,al);}`;

/** Цвет #rrggbb для рисунка. @param {string} c @returns {number[]} */
export const rgb3 = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
