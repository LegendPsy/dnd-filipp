// РИСУНКИ НА ВИДЕОКАРТЕ для заклинаний 6 и 7 круга, часть первая: тяжесть, лёд, сталь, огонь (как это устроено: ../lens.js).
// Контуров нет нигде: у каждой вещи есть толща, зерно и свет слева сверху, поэтому она лежит на листе, а не наклеена на него.

// ---------- Смерч: труба из пыли. Ближняя стенка едет вправо, дальняя влево. C где стоит, H высота, W полуширина наверху, PW сила ----------
export const TWISTER = `uniform vec2 C; uniform float H; uniform float W; uniform float PW; uniform float t; uniform float LEAN;
float wall(float a,float v){return fb(vec2(a*1.15-t*5.2+v*5.,v*6.5+a*.7))*.62+n(vec2(a*3.4-t*9.+v*9.,v*17.+a*1.6))*.42;}
vec4 look(vec2 p){float v=(C.y-p.y)/H,q=clamp(v,0.,1.);
 float axis=C.x+LEAN*q*q*W+(sin(v*2.6+t*1.7)*.5+sin(v*6.1-t*2.6)*.2)*W*.34*pow(q,.75),r=W*(.13+.87*pow(q,1.25))*(1.+.12*(n(vec2(v*8.,t*2.6))-.5));
 float u=(p.x-axis)/r,al=0.;vec3 c=vec3(0.);
 if(abs(u)<1.3&&v>-.02){float e=clamp(u,-1.,1.),a=asin(e),z=sqrt(1.-e*e),f=wall(a,v),b=wall(3.1416-a,v+.03);
  float rag=(n(vec2(v*22.-t*7.*sign(u),t*3.+sign(u)*9.))-.5)*.34,edge=1.-smoothstep(.8,1.02,abs(u)+rag);
  // сквозь ближнюю стенку видна дальняя, темнее
  float df=smoothstep(.36,.78,f),db=smoothstep(.36,.8,b);al=clamp((.5+.5*df)*.94+.3*db,0.,1.)*edge;al*=mix(1.,.5,smoothstep(.72,1.,q))*(.35+.65*smoothstep(1.02,.86,v));
  vec3 lit=mix(vec3(.2,.17,.17),vec3(.74,.67,.57),smoothstep(.95,-.75,u)*.72+.3*df),dk=vec3(.11,.095,.11);c=mix(dk,lit,.25+.75*df);c*=.7+.42*z;c+=vec3(.16,.15,.13)*pow(df,3.);}
 // юбка пыли у земли
 vec2 g=(p-C)/vec2(W*.62,W*.2);float d=length(g),sw=atan(g.y,g.x);float k=fb(vec2(sw*1.3+t*4.2,d*2.6-t*1.2))*.7+.5*fb(p*.045+vec2(-t*2.,t));float dust=smoothstep(1.15,.25,d+.7*(.62-k))*.85;
 vec3 dc=mix(vec3(.26,.22,.2),vec3(.72,.64,.54),k);c=mix(c*al,dc*dust+c*al*(1.-dust),1.);al=dust+al*(1.-dust);return vec4(c,al)*PW;}`;

// ---------- Ледяная стена: сростки кристаллов лезут из листа. Y низ, H высота, G выросла (0–1 от середины X0 к краям), CK трещины, AL ----------
export const ICEWALL = `uniform float Y; uniform float H; uniform float G; uniform float X0; uniform float CK; uniform float AL; uniform float t;
float crack(vec2 p){vec2 i=floor(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(float(x),float(y));float d=distance(p,g+vec2(h(g),h(g+7.7)));if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
vec4 look(vec2 p){float top=-1.,sh=0.,id=0.,ux=0.,uy=0.,edge=9.,rg=0.;float N=max(6.,floor(R.x/38.));
 for(int L=0;L<2;L++){float l=float(L);float base=Y+l*H*.12;float cx=p.x/R.x*N;for(int i=-1;i<=1;i++){float k=floor(cx+l*.5)+float(i);float s=k*3.7+l*51.;float x=(k+.5-l*.5+.5*(h(vec2(s,1.))-.5))*R.x/N,del=abs(x-X0)/max(X0,R.x-X0)*.62+.12*h(vec2(s,2.)),g=clamp((G-del)/.26,0.,1.);if(g<=0.)continue;
   g=1.-pow(1.-g,3.);g*=1.+.1*sin(g*3.1416);float hh=H*(.55+.62*h(vec2(s,3.)))*(1.-.22*l)*g,w=R.x/N*(.55+.32*h(vec2(s,4.))),an=(h(vec2(s,5.))-.5)*.36;vec2 q=p-vec2(x,base);q=vec2(q.x*cos(an)+q.y*sin(an),-q.x*sin(an)+q.y*cos(an));float up=-q.y/hh;if(up<-.03||up>1.)continue;
   float ridge=(h(vec2(s,6.))-.5)*.8,tip=.62+.26*h(vec2(s,7.)),W2=w*(1.-smoothstep(tip,1.,up)*.96)*(.86+.14*up);float a=q.x/W2;if(abs(a)>1.)continue;
   float R0=ridge*(1.-smoothstep(tip,1.,up));top=1.;id=s;sh=a<R0?1.:-1.;ux=a;uy=up;rg=abs(a-R0)*W2;edge=min((1.-abs(a))*W2,(1.-up)*hh*.6);}}
 if(top<0.)return vec4(0.);
 float f1=fb(p*.045+id),f2=1.-abs(2.*fb(p*vec2(.05,.022)+id*2.)-1.),vein=pow(f2,9.);
 float lgt=sh>0.?1.:.46;vec3 deep=mix(vec3(.04,.17,.31),vec3(.12,.42,.6),lgt),pale=mix(vec3(.3,.58,.76),vec3(.8,.95,1.),lgt);
 vec3 c=mix(deep,pale,smoothstep(.15,1.1,uy*.75+.55*f1));c+=vec3(.55,.75,.85)*vein*(.35+.4*lgt);
 float rime=smoothstep(.34,.0,uy+.22*(f1-.5));c=mix(c,vec3(.88,.95,1.),rime*.75*(.6+.6*n(p*.8)));
 c+=vec3(.75,.92,1.)*(exp(-edge*.9)*.6+exp(-rg*1.1)*.5)*(.45+.55*lgt);
 // блики внутри толщи стоят на месте, а толща под ними живая
 float gl=smoothstep(.8,.97,n(p*vec2(.07,.03)+id+vec2(t*.05,0.)));c+=vec3(.6,.8,.9)*gl*.35;
 float ck=0.;if(CK>0.){float cr=crack(p*.036+id+vec2(n(p*.08),0.)*.25);ck=smoothstep(.075,.0,cr)*smoothstep(1.-CK,1.25-CK,n(p*.012+id*.0));c=mix(c,vec3(1.),ck*.9);}
 float al=mix(.8,.96,max(rime,exp(-edge*.3)))*AL;return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Крутящиеся клинки: размазанные скоростью лопасти. Блик у стали стоит, пока сама она крутится. L до 14 дисков [x, y, радиус, скорость] ----------
export const BLADES = `uniform vec4 L[14]; uniform float t; uniform float PW;
vec4 look(vec2 p){vec4 o=vec4(0.);for(int i=0;i<14;i++){vec4 l=L[i];if(l.z<2.)continue;vec2 q=(p-l.xy)/l.z;q.y*=1.16;float d=length(q);if(d>1.02||d<.14)continue;float a=atan(q.y,q.x),s=sign(l.w);
  // клинок-полумесяц: острый с обеих сторон, толще посередине; за ним тянется смаз
  float u=(d-.16)/.84,c0=(a*s/6.2832)*3.-t*abs(l.w)+.62*u*u,k=fract(c0),th=.3*pow(max(sin(3.1416*pow(clamp(u,0.,1.),.8)),0.),.7)*(1.-.25*u);
  float x=(k-(1.-th))/max(th,.001),body=smoothstep(0.,.12,x)*smoothstep(.0,.05,u)*smoothstep(1.,.96,u);float tail=smoothstep(1.-th-.42,1.-th,k)*step(k,1.-th*.9);tail*=tail*sin(3.1416*clamp(u,0.,1.));
  // спинка тёмная, долу тень, заточка светлая; блик стоит, пока сталь проходит под ним
  float an=pow(max(cos((a+.9)*1.),0.),10.)+.7*pow(max(cos(a-2.3),0.),16.);vec3 st=mix(vec3(.17,.2,.27),vec3(.5,.56,.67),smoothstep(0.,.62,x));st=mix(st,vec3(.86,.9,.96),smoothstep(.62,.7,x));st*=.72+.3*cos(a+.9);st+=vec3(1.,.96,.85)*an*(.25+.75*smoothstep(.5,.8,x));
  vec3 sm=mix(vec3(.4,.46,.58),vec3(1.,.95,.82),an);float al=max(body,tail*(.2+.35*an))*PW;vec3 c=mix(sm,st,step(.02,body));o=vec4(c*al+o.rgb*(1.-al),al+o.a*(1.-al));}return min(o,vec4(1.));}`;

// ---------- Морозный узор: иглы и перья растут от точки C. RAD докуда дошёл, AL ----------
export const FROST = `uniform vec2 C; uniform float RAD; uniform float AL; uniform float t; uniform float SC;
vec4 look(vec2 p){float ds=distance(p,C),rag=(fb(p*.021)-.47)*RAD*.55;float e=RAD+rag-ds;if(e<0.)return vec4(0.);
 vec2 wp=p+(vec2(fb(p*.026),fb(p*.026+31.))-.47)*46.;vec2 q=wp/(62.*SC),b=floor(q);float bd=9.;vec2 bv=vec2(0.);float bs=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=b+vec2(float(x),float(y));vec2 c=g+.5+.42*(vec2(h(g),h(g+7.7))*2.-1.);vec2 v=q-c;float l=length(v);if(l<bd){bd=l;bv=v;bs=h(g+3.1);}}
 float a=atan(bv.y,bv.x)+bs*6.28,sec=1.0472;a=abs(mod(a,sec)-sec*.5);float r=bd*62.;vec2 s=r*vec2(cos(a),sin(a));
 // ствол и боковые иглы под шестьдесят градусов, у каждой свои мелкие
 float stem=smoothstep(1.5,.2,abs(s.y)-.4),per=6.2+3.*bs,k=(s.x-s.y*.577)/per,tw=abs(fract(k)-.5)*per,len=mix(.36,.62,h(vec2(floor(k),bs*40.)));
 float barb=smoothstep(1.25,.15,tw)*step(s.y,s.x*len+1.5),tiny=smoothstep(.9,.1,abs(fract((s.x+s.y*.577)/2.9)-.5)*2.9)*.5*step(s.y,s.x*len*.8);
 float gone=smoothstep(.25,.6,fb(p*.03+70.));float fern=max(stem*(.45+.55*gone),max(barb*.8*gone,tiny*.4))*(1.-.45*smoothstep(10.,34.,r));float film=.16+.22*fb(p*.12);
 float fr=smoothstep(0.,26.,e),nw=exp(-e*.05);float al=clamp(film*fr+fern*fr*.85+nw*.5,0.,1.);
 vec3 c=mix(vec3(.42,.66,.86),vec3(.95,.985,1.),clamp(fern+nw,0.,1.));c*=.86+.22*n(p*.5);al*=AL;return vec4(c*al,al);}`;

// ---------- Ледяной шар в руке: толстое стекло льда, внутри метель. A поворот, GROW намёрз (0–1), CK трещины ----------
export const ORB = `uniform float t; uniform vec2 A; uniform float GROW; uniform float CK;
float crack(vec2 p){vec2 i=floor(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(float(x),float(y));float d=distance(p,g+vec2(h(g),h(g+7.7)));if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.x*.5)*1.16;u.y=-u.y;float d=length(u);float halo=exp(-max(d-1.,0.)*7.)*.42;if(d>1.)return vec4(vec3(.55,.82,1.)*halo,halo*.5)*GROW*smoothstep(1.16,1.,d);
 float z=sqrt(1.-d*d);vec3 N=vec3(u,z);float ca=cos(A.x),sa=sin(A.x),cb=cos(A.y),sb=sin(A.y);mat3 m=mat3(ca,0.,-sa,0.,1.,0.,sa,0.,ca)*mat3(1.,0.,0.,0.,cb,sb,0.,-sb,cb);vec3 P=m*N;
 vec3 V=refract(vec3(0.,0.,-1.),N,.75),I=N+V*.9;
 // метель крутится в толще
 vec3 w=I*2.2;float ang=t*1.1+length(I.xy)*2.;w.xy=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*w.xy;float sn=n3(w*1.6+vec3(0.,0.,t*.6)),fl=smoothstep(.78,.86,n3(w*7.+vec3(t*1.4,0.,0.)));
 vec3 c=mix(vec3(.02,.12,.25),vec3(.16,.48,.72),smoothstep(.2,.75,sn));c=mix(c,vec3(.7,.9,1.),smoothstep(.55,.85,sn)*.7);c+=vec3(.9,.97,1.)*fl*.7;
 // корка снаружи: иней пятнами, крутится вместе с шаром
 float ri=n3(P*3.2)*.6+n3(P*9.)*.4;float rime=smoothstep(.5,.66,ri)*.6+smoothstep(.62,.9,d)*.4*n3(P*14.);float bump=n3(P*9.+.1)-n3(P*9.);
 vec3 L=normalize(vec3(-.5,.72,.55)),H=normalize(L+vec3(0.,0.,1.));float dif=max(dot(normalize(N+bump),L),0.);c=mix(c,vec3(.8,.92,1.)*(.35+.8*dif),rime);
 float back=pow(max(dot(N.xy,normalize(vec2(.6,-.8))),0.),2.)*z;c+=vec3(.4,.8,1.)*back*.75;float fr=pow(1.-z,2.6);c+=vec3(.6,.86,1.)*fr*.9;float sp=max(dot(N,H),0.);c+=vec3(1.)*(pow(sp,120.)+.35*smoothstep(.94,.97,sp));
 if(CK>0.){float cr=crack(P.xy*2.3/(1.+.6*P.z)+4.+.3*n(P.xy*6.));c=mix(c,vec3(1.),smoothstep(.09*CK,0.,cr)*.9);}
 float in1=smoothstep(1.,.965,d),al=in1*mix(.88,1.,fr);return vec4(clamp(c,0.,1.)*al+vec3(.55,.82,1.)*.42*(1.-in1),al+.21*(1.-in1))*GROW;}`;

// ---------- Шарик замедленного огня: солнце размером с горошину. HEAT сколько накопил 0–1, r радиус ----------
export const EMBER = `uniform vec2 C; uniform float r; uniform float HEAT; uniform float t; uniform float PW;
vec3 bb(float x){return vec3(min(1.,x*1.9),min(1.,x*x*1.25),min(1.,x*x*x*x*1.1));}
vec4 look(vec2 p){vec2 q=(p-C)/r;float d=length(q);vec2 u=q/max(d,.001);float o=max(d-1.,0.);
 float ray=n(u*3.+vec2(t*.5,2.))*.6+n(u*8.+vec2(5.,-t*.9))*.4;float cor=exp(-o*(2.6-1.5*HEAT)/(.45+ray))*(.3+.62*HEAT),x=cor;
 if(d<1.){float z=sqrt(1.-d*d);vec3 P=vec3(q,z)*2.4;float g=n3(P+vec3(t*.4,0.,t*.7))*.6+n3(P*2.6-vec3(0.,t*.8,0.))*.4;float cr=1.-abs(2.*g-1.);
  // тёмная корка, в разломах свет; чем больше накоплено, тем меньше корки
  float s=smoothstep(.62-.5*HEAT,1.-.42*HEAT,cr);x=mix(.2+.16*HEAT,.72+.38*HEAT,s)*(.72+.35*z)+.25*HEAT*z;x=max(x,cor*.5);}
 vec3 c=bb(x)*PW;float al=clamp(max(c.r,c.g)*mix(.75,1.,step(d,1.)),0.,1.);if(d<1.)al=mix(al,PW,smoothstep(1.,.93,d));return vec4(min(c,vec3(1.)),al);}`;

// ---------- Взрыв: огонь клубится, остывает и уходит в дым. AGE 0–1, RAD размах ----------
export const BOOM = `uniform vec2 C; uniform float RAD; uniform float AGE; uniform float t; uniform float S;
vec4 look(vec2 p){vec2 q=(p-C)/RAD;float d=length(q);if(d>1.5)return vec4(0.);vec2 u=q/max(d,.001);float gr=1.-pow(1.-AGE,3.2);
 float puff=n3(vec3(q*2.4/max(gr,.2)+S,AGE*2.2))*.55+n3(vec3(q*5.6/max(gr,.2)-S,AGE*3.4+4.))*.3+n3(vec3(q*12.+S*3.,AGE*5.))*.18;
 float edge=gr*(.72+.62*puff),in_=edge-d;if(in_<0.)return vec4(0.);
 float T=clamp(1.12-AGE*1.35+1.5*(puff-.52)+.5*in_*(1.-AGE)-.25*smoothstep(.2,0.,in_),0.,1.3);vec3 hot=vec3(min(1.,T*2.1),min(1.,T*T*1.12),min(1.,pow(T,4.)*.62));
 float sh=n3(vec3((q+u*.05)*5.6/max(gr,.2)-S,AGE*3.4+4.))-n3(vec3((q+vec2(.05,.06))*5.6/max(gr,.2)-S,AGE*3.4+4.));vec3 smoke=mix(vec3(.07,.06,.07),vec3(.42,.35,.32),clamp(.45+1.6*sh+.3*puff,0.,1.));
 float f=smoothstep(.12,.55,T);vec3 c=mix(smoke,hot,f);float al=smoothstep(0.,.13+.2*AGE,in_)*mix(1.-smoothstep(.62,1.,AGE),1.,f*(1.-smoothstep(.8,1.,AGE)));return vec4(c*al,al*mix(.92,1.,f));}`;

// ---------- Раскалённая и остывшая сталь плитки. HEAT жар 0–1, HIT места ударов [x, y, свежесть] , AL ----------
export const FORGED = `uniform float HEAT; uniform vec4 HIT[4]; uniform float AL; uniform float t;
float H(vec2 p){float v=0.;for(int i=0;i<4;i++){vec4 k=HIT[i];if(k.w<.01)continue;float d=length((p-k.xy)*vec2(1.,1.25));v-=5.*exp(-d*d/520.)*k.w;v+=1.3*exp(-pow((d-27.)/7.,2.))*k.w;}return v;}
vec4 look(vec2 p){vec2 e=abs(p-R*.5)-R*.5+10.;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-10.;if(d>.5)return vec4(0.);
 float b=3.6*smoothstep(0.,-6.,d),o=.8,a=H(p);vec2 g=vec2(H(p+vec2(o,0.))-a,H(p+vec2(0.,o))-a)/o;vec2 bv=vec2(p.x<R.x*.5?-1.:1.,p.y<R.y*.5?-1.:1.)*(1.-smoothstep(-6.,-.5,-abs(d)-.0))*step(-6.,d);if(e.x>e.y)bv.y*=.15;else bv.x*=.15;
 vec3 N=normalize(vec3(-g*1.5+bv*.9,1.));vec3 L=normalize(vec3(-.5,-.68,.55));float dif=max(dot(N,L),0.),sp=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),34.);
 // узор булата: слои, что ложились под молотом
 float w=fb(p*vec2(.018,.05)+2.)*7.+fb(p*.06)*1.6,ly=.5+.5*sin(w*6.2832);vec3 steel=mix(vec3(.21,.24,.3),vec3(.5,.55,.63),.25+.75*ly);steel*=.42+.95*dif;steel+=vec3(.95,.97,1.)*sp*.8;
 float fr=0.;for(int i=0;i<4;i++){vec4 k=HIT[i];fr+=k.z*exp(-pow(length((p-k.xy)*vec2(1.,1.25))/34.,2.));}float x=HEAT*(.72+.34*ly*.6+.2*fb(p*.08+t*.2))*(1.-.22*smoothstep(-14.,0.,d))+fr*.45*step(.02,HEAT);
 vec3 hot=vec3(min(1.,x*1.75),min(1.,x*x*1.05),min(1.,x*x*x*x*.8));vec3 c=mix(steel,hot*(.75+.35*dif),smoothstep(.12,.55,x))+b*0.;float al=smoothstep(.5,-.7,d)*AL;return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Звёзды короны: каждая горит сама. B до девяти [x, y, радиус, яркость] ----------
export const STARS = `uniform vec4 B[9]; uniform float t;
vec4 look(vec2 p){vec3 c=vec3(0.);for(int i=0;i<9;i++){vec4 b=B[i];if(b.w<.01)continue;vec2 q=(p-b.xy)/b.z;float d=length(q);if(d>9.)continue;float tw=.88+.12*sin(t*7.+float(i)*2.3);vec2 u=q/max(d,.001);
  float core=exp(-d*d*1.9)*1.6,glow=.3/(1.+d*d*1.5),sp=exp(-abs(q.x)*4.2)*exp(-abs(q.y)*.62)+exp(-abs(q.y)*4.2)*exp(-abs(q.x)*.62),r=n(u*5.+vec2(t*.6,float(i)*7.));vec2 v=vec2(q.x+q.y,q.x-q.y)*.707;sp+=.3*(exp(-abs(v.x)*6.)*exp(-abs(v.y)*1.1)+exp(-abs(v.y)*6.)*exp(-abs(v.x)*1.1));
  float x=(core+glow*(.7+.6*r)+sp*.55)*b.w*tw*smoothstep(9.,5.,d);c+=vec3(x,x*.86+core*b.w*.14,x*.62+core*b.w*.4);}
 c=1.-exp(-c*1.35);float al=max(c.r,max(c.g,c.b));return vec4(c,al*.8);}`;

// ---------- Разлом: лист лопнул вдоль линии, видна глубина. A, B концы, W полуширина, OPEN 0–1, t ----------
export const RIFT = `uniform vec2 A; uniform vec2 B; uniform float W; uniform float OPEN; uniform float t; uniform float AL;
float jag(float u){return (fb(vec2(u*.021,3.))-.47)*46.+(n(vec2(u*.11,8.))-.5)*11.+(n(vec2(u*.33,1.))-.5)*4.;}
vec4 look(vec2 p){vec2 v=B-A;float L=length(v);v/=L;vec2 q=p-A;float u=dot(q,v),s=q.x*v.y-q.y*v.x;float run=smoothstep(0.,60.,u)*smoothstep(0.,60.,L-u);
 float w=W*OPEN*run*(.75+.5*n(vec2(u*.03,20.)));float m=s-jag(u)*min(1.,run*1.5);float d=abs(m)-w;if(w<.4)return vec4(0.);
 // снаружи: лист у края надломлен, свет из глубины лежит на нём
 vec3 vio=vec3(.52,.36,1.);if(d>0.){float gl=exp(-d*.05)*.42*OPEN;float lip=smoothstep(3.6,.6,d);float cr=smoothstep(.05,.0,abs(n(vec2(u*.05,s*.05)+6.)-.5))*exp(-d*.05)*OPEN;vec3 c=vio*gl+vec3(.86,.8,1.)*lip*.75+vec3(.05,.02,.1)*cr;float al=clamp(gl*.75+lip*.8+cr*.75,0.,1.);return vec4(min(c,vec3(1.)),al)*AL;}
 // внутри: уступы уходят вниз, каждый дальше и темнее; на дне ничего, что светит само
 float dep=clamp(-d/max(w,1.),0.,1.);vec3 c=vec3(0.);float side=sign(m);float st=0.;for(int i=0;i<5;i++){float k=float(i)/5.;float z=k+.08*(n(vec2(u*.045+float(i)*9.,side*3.))-.5)*2.;if(dep>z)st=k+.2;}
 float rock=fb(vec2(u*.07,dep*4.+side*7.));c=mix(vec3(.3,.25,.42),vec3(.05,.02,.13),st)*(.55+.8*rock);c*=side<0.?1.25:.72;
 float fall=fract(t*.55+n(vec2(u*.05,1.))),core=smoothstep(.45,1.,dep);float swirl=fb(vec2(u*.02-t*.35,dep*2.+t*.6));c=mix(c,mix(vec3(.02,.0,.06),vio,smoothstep(.42,.8,swirl)),core);c+=vec3(.8,.7,1.)*pow(core,6.)*smoothstep(.55,.8,swirl);c+=.0*fall;
 return vec4(clamp(c,0.,1.),1.)*AL;}`;
