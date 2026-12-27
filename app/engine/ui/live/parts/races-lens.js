// РИСУНКИ НА ВИДЕОКАРТЕ для умений рас (как это устроено: ../lens.js). Вещество и предметы, которые линиями выходят плоскими: перо, грибы,
// шестерни, золотой шов, свет, саван, кость под ножом, студень, вода. Солнце везде слева сверху.

const SUN = 'normalize(vec3(-.5,-.68,.62))';

// ---------- Чёрное перо: очин у левого края, кончик у правого. BEND насколько выгнуто ----------
export const FEATHER = `uniform float BEND; uniform float AL;
vec4 look(vec2 p){float s=p.x/R.x,md=R.y*.5+BEND*4.*s*(1.-s),y=p.y-md,sd=y<0.?1.:.66,v=clamp((s-.13)/.87,0.,1.),hw=R.y*.4*sd*pow(max(0.,sin(pow(v,.68)*3.1416)),.6),u=abs(y)/max(hw,.01),k=p.x-abs(y)*(1.7-.7*v);
 // опахало: бородка к бородке, кое-где расцепились
 float cg=abs(fract(k*.0115+sd*.37+.2)-.5),gap=smoothstep(.035,.012,cg-.03*u*u)*smoothstep(.3,.62,u)*step(.25,s)*step(s,.93),ed=.93+.07*n(vec2(k*.7,sd*3.));float al=smoothstep(ed+.03,ed-.05,u)*(1.-gap)*smoothstep(.0,.05,v);
 float bar=.5+.5*sin(k*1.35),ny=(y<0.?-1.:1.)*(.25+.65*u)-.35;vec3 N=normalize(vec3(-.12+.1*bar,ny,1.));float f=max(dot(N,${SUN}),0.),w=fb(p*vec2(.013,.03)+sd*4.);
 vec3 c=mix(vec3(.045,.05,.085),vec3(.23,.25,.36),f*(.62+.38*bar));c+=pow(f,5.)*mix(vec3(.1,.3,.4),vec3(.3,.18,.46),smoothstep(.3,.6,w))*.7;c+=smoothstep(.12,.0,abs(u-ed+.04))*vec3(.2,.22,.32)*.6;
 // пух у очина
 float dn=smoothstep(.26,.1,s)*smoothstep(.03,.08,s),pf=n(vec2(p.x*.5+y*.3,y*.55))*n(vec2(p.x*.2,y*.9+9.));float da=dn*smoothstep(R.y*.34,R.y*.05,abs(y))*smoothstep(.18,.42,pf);c=mix(c,vec3(.34,.35,.44),da*(1.-al));al=max(al,da*.85);
 float q=1.7*(1.-s)+.55,rd=smoothstep(q+.6,q-.4,abs(y))*step(s,.985);c=mix(c,mix(vec3(.2,.2,.27),vec3(.78,.78,.86),clamp(.5-y/q*.5,0.,1.)),rd*.95);al=max(al,rd);al*=AL;return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Гриб ведьмина круга, вид спереди, ножка у нижнего края. TINT от алого к синему, GL светятся ли пластинки ----------
export const SHROOM = `uniform float TINT; uniform float GL; uniform float S;
vec4 look(vec2 p){vec2 c=vec2(R.x*.5,R.y*.5),ab=vec2(R.x*.46,R.y*.44);vec4 o=vec4(0.);
 // ножка: книзу толще, с юбочкой
 float sy=(p.y-c.y)/(R.y-c.y),sw=R.x*(.085+.06*sy*sy),x=p.x-c.x-2.*sin(sy*2.+S);if(sy>0.&&abs(x)<sw+1.){float l=x/sw,f=max(dot(normalize(vec3(l*1.1,0.,sqrt(max(.05,1.-l*l)))),${SUN}),0.);vec3 k=vec3(.93,.87,.76)*(.34+.95*f)*(.88+.16*n(vec2(p.x*.9,p.y*.14)));k*=.55+.45*smoothstep(.02,.35,sy);k+=GL*vec3(.3,.75,.7)*smoothstep(.5,.0,sy)*.5;float m=smoothstep(sw+.6,sw-.6,abs(x))*smoothstep(1.,.96,sy);o=vec4(k,1.)*m;}
 float ry=R.y*(.27);vec2 r=(p-vec2(c.x,c.y+R.y*.1))/vec2(R.x*.2,R.y*.075);if(length(vec2(r.x,r.y))<1.&&r.y>-.2){float g=.6+.4*sin(r.x*22.);o=mix(o,vec4(vec3(.95,.9,.8)*(.5+.4*g)*(1.-.3*r.y),1.),.9);}
 vec2 q=(p-c)/ab;float lo=length(vec2(q.x,q.y*3.6)),up=length(q);
 if(q.y>0.&&lo<1.){float an=atan(q.y*3.6,q.x),g=.5+.5*sin(an*46.),k=.35+.5*g;vec3 u=mix(vec3(.45,.33,.28),vec3(.93,.84,.72),k*(1.-.45*lo));u=mix(u,vec3(.42,.95,.86)*(.5+.6*g),GL*.75*(1.-.4*lo));o=mix(o,vec4(u,1.),smoothstep(1.,.95,lo)*step(length((p-c)/vec2(R.x*.09,R.y*.05)),99.));}
 if(q.y<=.06&&up<1.02){float z=sqrt(max(0.,1.-up*up));vec3 N=normalize(vec3(q.x,q.y*.9,z+.06));float f=max(dot(N,${SUN}),0.);vec3 C=mix(vec3(.82,.16,.12),vec3(.24,.3,.78),TINT);C*=.8+.35*fb(q*3.+S);
  float w=0.,wl=0.;for(int i=0;i<8;i++){float a=float(i)*2.4+S,rr=.22+.62*fract(float(i)*.38+.1);vec2 s=vec2(cos(a)*rr,-abs(sin(a))*rr*.92-.05),d=(q-s)/vec2(.12*sqrt(max(.1,1.-s.x*s.x)),.12*(.55+.45*(1.+s.y)));float l=length(d)+.3*(n(q*14.+float(i))-.5);float m=smoothstep(1.,.75,l);if(m>w){w=m;wl=clamp(.7-d.y*.35-d.x*.25,0.,1.2);}}
  vec3 k=C*(.24+1.05*f)+pow(f,26.)*.55;k=mix(k,vec3(1.,.96,.86)*(.35+.75*wl*f+.15),w);k+=C*.5*pow(1.-z,3.)*(.3+f);o=mix(o,vec4(k,1.),smoothstep(1.01,.97,up)*smoothstep(.06,-.01,q.y-.02*sin(q.x*30.)));}
 return vec4(clamp(o.rgb,0.,1.)*o.a,o.a);}`;

// ---------- Клыки нижней челюсти, как их видит сам герой: снизу листа вверх. UP насколько пасть открыта, HOT сколько жара в горле, GLO его цвет ----------
export const FANGS = `uniform float UP; uniform float HOT; uniform vec3 GLO; uniform float t;
vec4 look(vec2 p){float X=(p.x/R.x-.5)*2.,ar=R.y*(1.-UP)+R.y*.2*(1.-X*X)*0.;vec4 o=vec4(0.);float gy=R.y*(.86-.3*X*X)+ar;
 // дёсны: неровный влажный вал
 float gm=gy+3.*sin(p.x*.09)+4.*(n(vec2(p.x*.06,2.))-.5);if(p.y>gm-6.){float d=p.y-gm+6.,b=fb(p*.05+3.),f=clamp(1.-d*.05+.5*(b-.5),0.,1.);vec3 k=mix(vec3(.09,.03,.05),vec3(.42,.15,.17),f*f)+GLO*HOT*.35*smoothstep(28.,0.,d);o=vec4(k,1.)*smoothstep(0.,2.5,d);}
 for(int i=0;i<11;i++){float f=float(i)-5.,k=abs(f),big=k==4.?1.:k==2.?.62:k==5.?.58:.42+.06*sin(f*7.),x0=R.x*(.5+f*.096),L=R.y*.74*big,wd=R.x*.05*(.55+.6*big),b0=R.y*(.86-.3*pow(f*.192,2.))+ar+5.;float v=(b0-p.y)/L;if(v<-.05||v>1.)continue;
  float cx=x0-f*.012*R.x*v*v*1.4-(f>0.?1.:-1.)*wd*.25*v*v,hw=wd*pow(1.-max(v,0.),.72),d=(p.x-cx)/max(hw,.01);if(abs(d)>1.08)continue;float z=sqrt(max(0.,1.-d*d));vec3 N=normalize(vec3(d*1.1,-.25,z+.12));float l=max(dot(N,${SUN}),0.);
  vec3 c=mix(vec3(.62,.5,.36),vec3(.98,.95,.86),smoothstep(-.05,.55,v+.12*n(vec2(p.x*.4,p.y*.05))))*(.26+.95*l);c*=.9+.14*n(vec2(p.x*.8,p.y*.09));c+=pow(l,22.)*.55;
  // жар из горла просвечивает по краю зуба
  c+=GLO*HOT*(pow(1.-z,1.6)*1.15+.3*(1.-v));float a=smoothstep(1.06,.92,abs(d))*smoothstep(1.,.97,v)*smoothstep(-.05,.03,v);o=mix(o,vec4(c,1.),a);}
 return vec4(clamp(o.rgb,0.,1.)*o.a,o.a);}`;

// ---------- Шестерня: N зубьев, TURN поворот, CU медь вместо латуни ----------
export const GEAR = `uniform float N; uniform float TURN; uniform float CU;
float H(vec2 u){float r=length(u),a=atan(u.y,u.x)+TURN,w=abs(fract(a*N/6.28318)-.5)*2.;float th=.80+.15*smoothstep(.3,.62,w);float h=smoothstep(th,th-.05,r);
 float hb=smoothstep(.27,.23,r),k=5.,b=mod(a,6.28318/k)-3.14159/k,sp=smoothstep(.085,.05,abs(r*sin(b))),ring=smoothstep(.57,.61,r);h*=max(max(hb,ring),sp*.86);h+=hb*.5-.7*smoothstep(.1,.07,r);h-=.22*smoothstep(.03,.0,abs(r-.7));return h;}
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.x*.5);float r=length(u);if(r>1.)return vec4(0.);float e=.018,h0=H(u);vec3 g=normalize(vec3(-(H(u+vec2(e,0.))-H(u-vec2(e,0.)))*1.1,-(H(u+vec2(0.,e))-H(u-vec2(0.,e)))*1.1,.62));
 float a=atan(u.y,u.x)+TURN,br=n(vec2(r*46.,a*2.)),f=max(dot(g,${SUN}),0.),env=.5+.5*sin(atan(u.y,u.x)*2.+1.9+r*2.);vec3 C=mix(vec3(.8,.58,.24),vec3(.78,.38,.2),CU);vec3 c=C*(.2+.95*f*(.78+.3*br)+.24*env)+pow(f,14.)*vec3(.6,.5,.32);c*=.8+.24*fb(u*4.+CU*7.);
 float al=smoothstep(.12,.4,h0+.5*smoothstep(.1,.07,r)*step(.0,h0));return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Заводной ключ: стержень уходит влево, бородка-бабочка справа; ANG поворот вокруг стержня ----------
export const KEY = `uniform float ANG;
float tor(vec2 q,float r,float w){return w-abs(length(q)-r);}
float H(vec2 p){float c=cos(ANG),k=max(abs(c),.16),b=R.y*.5,X=R.x-b*.62;float y=p.y-b;float w=b*.17;float l=b*.33;float s=0.;for(int i=0;i<2;i++){float m=i==0?-1.:1.;vec2 q=vec2(p.x-X,(y-m*l*k)/k);float d=tor(q,b*.31,w);s=max(s,sqrt(max(0.,d*(2.*w-d)))*step(0.,d));}
 float sw=b*.13,d=sw-abs(y);if(p.x<X+b*.1)s=max(s,sqrt(max(0.,d*(2.*sw-d)))*step(0.,d));float cw=b*.24,xc=abs(p.x-(X-b*.62));d=cw-abs(y);if(xc<b*.09)s=max(s,sqrt(max(0.,d*(2.*cw-d)))*step(0.,d));return s;}
vec4 look(vec2 p){float h0=H(p);if(h0<=.4)return vec4(0.);float e=.8;vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-H(p-vec2(e,0.))),-(H(p+vec2(0.,e))-H(p-vec2(0.,e))),1.5));float f=max(dot(N,${SUN}),0.),env=.5+.5*sin(N.y*5.+N.x*3.+1.);vec3 c=vec3(.82,.6,.26)*(.2+.85*f+.22*env)+pow(f,16.)*vec3(.65,.56,.4);float a=smoothstep(.4,1.6,h0);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Трещина, которую заливает золото. MODE 0: плитка в трещинах, золото идёт кругом от C до FR; 1: одна рана через весь лист, золото от точек XS. HEAL шов сошёлся ----------
export const SEAM = `uniform float MODE; uniform vec2 C; uniform float FR; uniform float OP; uniform float HEAL; uniform vec4 XS; uniform float t; uniform float S;
float line(float x){return R.y*.5+R.y*.13*(n(vec2(x*.011,S))-.5)*2.+R.y*.1*(n(vec2(x*.037,S+5.))-.5)*2.+5.*(n(vec2(x*.13,S+9.))-.5);}
vec2 crk(vec2 p){if(MODE>.5){float y=line(p.x),d=abs(p.y-y),w=OP*(3.6+4.*n(vec2(p.x*.03,S+3.)))*smoothstep(0.,40.,min(p.x,R.x-p.x)+26.);
  // короткие отростки
  float X=p.x/54.,i=floor(X),q=h(vec2(i,S)),sg=q>.5?1.:-1.,L=(14.+26.*h(vec2(i,S+2.)))*OP,x0=(i+.3+.4*q)*54.,v=(p.y-line(x0))*sg,bx=x0+v*(q-.5)*1.7+4.*(n(vec2(v*.2,i))-.5);if(v>0.&&v<L){float d2=abs(p.x-bx),w2=OP*2.3*(1.-v/L);if(d2-w2<d-w){d=d2;w=w2;}}return vec2(d,w);}
 vec2 g=p/34.,b=floor(g),f=fract(g),m0=vec2(0.),r0=vec2(0.);float md=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j)),z=o+.12+.76*vec2(h(b+o+S),h(b+o+S+19.))-f;float d=dot(z,z);if(d<md){md=d;m0=z;r0=o;}}
 float d=9.;for(int j=-2;j<3;j++)for(int i=-2;i<3;i++){vec2 o=r0+vec2(float(i),float(j)),z=o+.12+.76*vec2(h(b+o+S),h(b+o+S+19.))-f,e=z-m0;if(dot(e,e)>1e-4)d=min(d,dot(.5*(m0+z),normalize(e)));}return vec2(d*34.+1.4*(n(p*.4)-.5),OP*(1.2+1.6*n(p*.08+S)));}
vec4 look(vec2 p){vec2 k=crk(p);float d=k.x,w=k.y;if(MODE<.5){vec2 e=abs(p-R*.5)-R*.5+8.;if(length(max(e,0.))+min(max(e.x,e.y),0.)-8.>-.4)return vec4(0.);}
 float far=MODE>.5?min(min(abs(p.x-XS.x),abs(p.x-XS.y)),min(abs(p.x-XS.z),abs(p.x-XS.w))):distance(p,C);far+=9.*(n(p*.07)-.5);float g=smoothstep(FR,FR-10.,far);
 // рана: тёмная щель, свет ловит только нижняя губа
 vec4 o=vec4(0.);float cr=smoothstep(w+.5,w-.7,d)*(1.-HEAL)*step(.3,w);o=vec4(vec3(.03,.02,.04),1.)*cr*.92;vec2 dn=crk(p+vec2(.6,1.6));float lip=smoothstep(w+1.8,w+.4,d)*smoothstep(-.2,.9,dn.x-d)*(1.-cr)*(1.-HEAL);o+=vec4(vec3(1.,.9,.76)*.42,.42)*lip*(1.-g);
 // золото встаёт в шов валиком
 float gw=(w+1.5)*(1.-.62*HEAL),m=g*smoothstep(gw+.6,gw-.8,d)*step(.3,w);if(m>0.){float z=clamp(d/gw,0.,1.);vec3 N=normalize(vec3((k.x-crk(p+vec2(1.,0.)).x)*-z*1.5,(k.x-crk(p+vec2(0.,1.)).x)*-z*1.5,1.));float f=max(dot(N,${SUN}),0.),fl=n(vec2(far*.12-t*3.,d));vec3 c=mix(vec3(.5,.25,.03),vec3(1.,.76,.3),f+.25*fl)+pow(f,9.)*vec3(.5,.45,.3);c+=smoothstep(FR-26.,FR-4.,far)*vec3(.4,.34,.2);float a=m*(1.-smoothstep(.55,1.,HEAL));o=mix(o,vec4(clamp(c,0.,1.),1.),a);}
 float gl=g*smoothstep(16.,0.,MODE>.5?abs(p.y-line(p.x)):d)*.34*(1.-smoothstep(.4,1.,HEAL));o+=vec4(vec3(1.,.72,.3)*gl*(1.-o.a),gl*.5*(1.-o.a));return o;}`;

// ---------- Крыло, сотканное из лучей: корень у левого края на высоте RT, OPEN раскрылось, FLAP взмах ----------
export const RAYWING = `uniform float t; uniform float OPEN; uniform float FLAP; uniform float RT; uniform float AL;
vec4 look(vec2 p){vec2 q=vec2(p.x,p.y-R.y*RT)/R.x;vec3 c=vec3(0.);float al=0.;
 for(int i=0;i<11;i++){float f=float(i),v=f/10.,o=clamp(OPEN*1.75-v*.75,0.,1.);o=1.-(1.-o)*(1.-o);if(o<=0.)continue;float a=mix(1.2,mix(-1.12,.72,v),o)+FLAP*(.55-.3*v),L=mix(.3,mix(.96,.5,pow(v,1.3)),o)*(1.+.03*sin(t*2.+f)),bn=.34*(1.-v*.7);
  // луч идёт от плеча и слегка выгнут вниз
  float ar=-.62*o+FLAP*.35;vec2 A=vec2(cos(ar),sin(ar))*.2*(1.-v)*o,z=q-A;float x=z.x*cos(a)+z.y*sin(a),y=-z.x*sin(a)+z.y*cos(a);float s=x/L;if(s<-.02||s>1.)continue;y-=bn*s*s*.36*L;
  float w=(.012+.1*sin(3.1416*pow(clamp(s,0.,1.),.8)))*(1.-.3*v)*(.3+.7*o),d=abs(y)/w;if(d>1.7)continue;float core=smoothstep(.16,.0,d)*.8,body=smoothstep(1.,.82,d)*(.35+.65*smoothstep(-1.,1.,-y/w)),glow=smoothstep(1.7,.7,d);float st=.62+.5*n(vec2(s*7.-t*2.6,f*3.+y*46.));float en=smoothstep(1.,.62,s);
  float I=(body*.7*st+core*.5+glow*.16)*en*(.55+.45*o)*smoothstep(-.02,.2,s);vec3 k=mix(vec3(1.,.68,.36),vec3(1.,.96,.88),clamp(core+body*.8*(1.-.5*s)*st,0.,1.));c=mix(c,k*clamp(I*1.6,0.,1.),clamp(I*1.3,0.,1.));al+=(1.-al)*clamp(I*1.5,0.,1.)*.95;}
 c*=AL;al*=AL;return vec4(min(c,vec3(al)),al);}`;

// ---------- Свет, который жжёт того, кто светит: лучи от плитки размером ZZ (полуширина, полувысота), BURN сколько её уже прогорело ----------
export const CORONA = `uniform float t; uniform vec2 ZZ; uniform float POW; uniform float BURN; uniform float AL;
vec4 look(vec2 p){vec2 u=p-R*.5,e=abs(u)-ZZ+8.;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-8.;float a=atan(u.y/ZZ.y,u.x/ZZ.x);vec3 c=vec3(0.);float al=0.;
 if(d>0.){float m=min(R.x*.5-ZZ.x,R.y*.5-ZZ.y),r1=n(vec2(a*5.,t*.5)),r2=n(vec2(a*13.+4.,t*.9)),r3=n(vec2(a*31.,t*1.3+7.));float L=m*POW*(.16+.5*r1*r1+.55*r2*r2*r1+.16*r3),k=exp(-d/max(L,1.)*1.9)*smoothstep(m,m*.55,d);float I=k*(.5+.5*r2+.35*r3);c=mix(vec3(1.,.5,.12),vec3(1.,.93,.72),clamp(I*1.35,0.,1.))*I;al=I;c+=vec3(1.,.8,.45)*smoothstep(5.,0.,d)*.5*min(1.,POW);al=max(al,smoothstep(5.,0.,d)*.5*min(1.,POW));}
 else{// сама плитка прогорает, как плёнка перед лампой
  float f=fb(u*.034+4.)*.62+.38*fb(u*.09+9.)-.16*(1.+d/ZZ.y),z=BURN-f*.9,hot=smoothstep(.0,.05,z),rim=smoothstep(.07,.0,abs(z-.005)),ch=smoothstep(-.17,-.01,z);c=vec3(.09,.035,.015)*ch;al=ch*.8;vec3 li=mix(vec3(1.,.62,.2),vec3(1.,.9,.62),smoothstep(.05,.34,z)*(.55+.45*n(u*.05+t*.7)));c=mix(c,li,hot*.92);al=max(al,hot*.92);c+=rim*vec3(1.,.55,.16)*.9*step(.001,BURN);al=max(al,rim*.9*step(.001,BURN));}
 c*=AL;al*=AL;return vec4(min(c,vec3(1.)),clamp(al,0.,1.));}`;

// ---------- Саван: истлевшая ткань, что ложится на плитки. OPEN докуда раскинулся, SAG дышит, ZZ сколько он закрывает ----------
export const SHROUD = `uniform float t; uniform vec2 ZZ; uniform float OPEN; uniform float SAG; uniform float AL; uniform float WIND;
float wv(vec2 u){float r=length(u/ZZ);vec2 d=normalize(u/ZZ+vec2(1e-4)),b=vec2(cos(t*.3),sin(t*.26))*.16*WIND;float k=fb(d*1.7+r*.5+b+3.),j=fb(u*.014+b*2.+11.);return 15.*sin(k*9.+r*3.4+j*7.)*smoothstep(.28,.85,r)+30.*j+3.*fb(u*.05)+4.*sin(k*21.+j*14.+r*4.)*smoothstep(.4,1.1,r)+SAG*8.*exp(-r*r*4.);}
vec4 look(vec2 p){vec2 u=p-R*.5;float a=atan(u.y,u.x),r=length(u/ZZ),ed=OPEN*(.86+.22*n(vec2(cos(a),sin(a))*2.1+4.)+.14*n(vec2(cos(a),sin(a))*6.+vec2(t*.35*WIND,5.))-.08*n(vec2(cos(a),sin(a))*19.));float d=ed-r;if(d<-.04)return vec4(0.);
 // истлело: у края дыры и нитки
 float th=n(vec2(p.x*.9,p.y*.16))*n(vec2(p.x*.16,p.y*.9)),wear=fb(u*.045+7.)+.35*smoothstep(.34,.0,d);float al=smoothstep(-.01,.035,d+.05*(th-.3));al*=1.-smoothstep(.74,.8,wear)*smoothstep(.0,.3,th+.12);
 float e=1.5,h0=wv(u);vec3 N=normalize(vec3(-(wv(u+vec2(e,0.))-h0)/e,-(wv(u+vec2(0.,e))-h0)/e,1.25));float f=max(dot(N,${SUN}),0.),wf=.95+.07*sin(p.x*1.9)*sin(p.y*1.9);
 vec3 c=mix(vec3(.055,.045,.08),vec3(.54,.5,.63),f*f*1.15)*wf;c+=vec3(.1,.22,.2)*pow(1.-N.z,1.6)*.7;c*=.8+.3*n(u*.02+20.);al*=AL*.965;return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Кость под ножом: слева уже вещь, справа ещё кость, CUT где нож. KIND 0 копьё, 1 палица, 2 щит, 3 дротик ----------
export const BONE = `uniform float CUT; uniform float KIND; uniform float TIE; uniform float S;
float cap(vec2 u,float L,float r){return length(vec2(max(abs(u.x)-L,0.),u.y))-r;}
float sm(float a,float b,float k){float q=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,q)-k*q*(1.-q);}
float raw(vec2 u){vec2 z=R*.5;if(KIND>1.5&&KIND<2.5){float a=atan(u.y,u.x);return length(u/vec2(1.06,1.))-z.y*(.86+.07*sin(a*3.+S)+.06*sin(a*7.));}
 float L=z.x*.74,r=z.y*.3,k=sm(length(u-vec2(L,-r*.95))-r*1.25,length(u-vec2(L,r*.9))-r*1.15,r*.7),m=sm(length(u+vec2(L,r*.9))-r*1.15,length(u+vec2(L,-r*.95))-r*1.25,r*.7);return sm(sm(cap(u,L,r*.82+r*.14*sin(u.x*.05)),k,r),m,r);}
float item(vec2 u){vec2 z=R*.5;float s=(u.x+z.x)/R.x;if(KIND<.5||KIND>2.5){// остриё справа
  float th=KIND>2.5?.17:.15,x1=z.x*.94,hd=KIND>2.5?.36:.27,v=(x1-u.x)/(R.x*hd),h1=z.y*(v<1.?.52*pow(max(v,0.),.75)*(1.-.0*v):0.),sh=z.y*th*(.8+.25*s);if(v<0.)return 2.-v*60.;float bk=v>1.?(1.+ (v-1.)*9.):0.;float body=v<1.?max(h1,0.):max(sh,z.y*.52*max(0.,1.-(v-1.)*7.));return abs(u.y)-body+step(s,.03)*9.*bk*0.+max(0.,.03-s)*400.;}
 if(KIND<1.5){float hd=smoothstep(.42,.86,s),body=z.y*mix(.17,.7,hd)*sqrt(max(0.,1.-pow(max(0.,(s-.8)/.18),2.)));float sp=0.;for(int i=0;i<4;i++){float x=mix(.58,.9,float(i)/3.);sp=max(sp,(1.-abs(s-x)/.028)*z.y*.2);}return abs(u.y)-body-max(sp,0.)+max(0.,.03-s)*400.;}
 return length(u/vec2(1.03,1.))-z.y*.93;}
float HT(vec2 u,float w){float a=raw(u),b=item(u),d=mix(a,b,w),r=mix(R.y*.17,KIND>1.5&&KIND<2.5?R.y*.4:R.y*.12,w),q=clamp(-d/r,0.,1.);float z=sqrt(q*(2.-q))*r;z+=(1.-w)*2.2*fb(u*.06+S);if(w>.5){z+=.8*n(vec2(u.x*.03,u.y*.6));if(KIND>1.5&&KIND<2.5){float l=length(u);z=6.*sqrt(clamp(-d/9.,0.,1.))*smoothstep(-15.,-9.,-abs(d+6.)-6.)+3.*fb(u*.05)+7.*exp(-l*l/220.)+R.y*.12*sqrt(max(0.,1.-l*l/(R.y*R.y*.22)));}}return z;}
vec4 look(vec2 p){vec2 u=p-R*.5;float fr=(CUT*1.14-.07)*R.x+7.*(n(vec2(p.y*.12,4.))-.5)+p.y*.08,w=smoothstep(3.,-3.,p.x-fr),d=mix(raw(u),item(u),w);float al=smoothstep(.7,-.7,d);if(al<=0.)return vec4(0.);
 float e=1.,h0=HT(u,w);vec3 N=normalize(vec3(-(HT(u+vec2(e,0.),w)-h0),-(HT(u+vec2(0.,e),w)-h0),1.05));float f=max(dot(N,${SUN}),0.);
 vec3 A=mix(vec3(.66,.56,.42),vec3(.86,.79,.64),fb(u*.07+S)),B=mix(vec3(.9,.84,.7),vec3(1.,.97,.88),n(vec2(u.x*.05,u.y*.8)));vec3 c=mix(A,B,w);
 if(w>.5&&KIND>1.5&&KIND<2.5){float ri=smoothstep(-13.,-10.,d),l=length(u);vec3 hd=mix(vec3(.4,.24,.13),vec3(.66,.43,.26),fb(u*.06+3.));c=mix(hd,c,ri);float an=abs(fract(atan(u.y,u.x)*2.546)-.5);c=mix(c,vec3(.24,.13,.07),smoothstep(.16,.09,an)*smoothstep(7.,5.,abs(d+11.)));c=mix(c,vec3(.92,.86,.72),smoothstep(17.,15.,l));}
 // шнур ложится виток к витку
 float s=p.x/R.x,k0=KIND<.5?.6:KIND<1.5?.06:KIND>2.5?.5:9.,k1=k0+(KIND<1.5&&KIND>.5?.26:.09);if(TIE>0.&&s>k0&&s<mix(k0,k1,TIE)){float v=fract(p.x*.2+u.y*.05);c=vec3(.5,.27,.14)*(.45+.85*sin(v*3.1416));}
 c=c*(vec3(.27,.25,.29)+vec3(1.02,.96,.84)*f)+pow(f,20.)*.22;c+=smoothstep(4.,0.,abs(p.x-fr))*step(.01,CUT)*step(CUT,.99)*vec3(.5,.45,.3);return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Что идёт под листом или вспахало его: виден только свет и тень на складке. MODE 0 бугор в C со следом от A; 1 борозда вдоль куска до HD ----------
export const RELIEF = `uniform float MODE; uniform vec2 A; uniform vec2 C; uniform float RAD; uniform float UP; uniform float HD; uniform float AL; uniform float t;
float H(vec2 p){if(MODE<.5){vec2 z=(p-C)/RAD;float m=UP*exp(-dot(z,z)*1.5)*RAD*.95*(1.+.3*(fb(p*.045-C*.03)-.5));vec2 b=C-A,q=p-A;float L=max(dot(b,b),1.),v=clamp(dot(q,b)/L,0.,1.),d=length(q-b*v+vec2(0.,6.*sin(v*7.)))/RAD;float tr=.3*RAD*exp(-d*d*7.)*smoothstep(0.,.25,v)*(.75+.5*n(p*.06));return max(m,tr*UP)+.0;}
 float y=p.y-R.y*.5+3.*(n(vec2(p.x*.03,3.))-.5),w=R.y*.17*(.7+.6*n(vec2(p.x*.045,7.))),e=smoothstep(HD,HD-26.,p.x)*smoothstep(-2.,34.,p.x),g=exp(-y*y/(w*w)),b=exp(-pow(abs(y)-w*1.75,2.)/(w*w*.45));return e*(-13.*g+7.*b*(.45+1.1*n(p*.13))+2.6*fb(p*.12)*(g+b));}
vec4 look(vec2 p){float h0=H(p),e=1.4;vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-h0)/e,-(H(p+vec2(0.,e))-h0)/e,1.));vec3 L=${SUN};float l=dot(N,L)-L.z,m=smoothstep(.2,2.,abs(h0));if(MODE>.5){vec3 so=mix(vec3(.12,.1,.16),vec3(.5,.44,.52),clamp(.42+l*.9+.4*(n(p*.3)-.5),0.,1.));so*=1.-.45*smoothstep(-3.,-11.,h0);float a=smoothstep(1.6,5.4,abs(h0))*AL*.92;return vec4(so*a,a);}
 float a=l>0.?min(.62,l*1.05):min(.6,-l*.95);a*=m*AL;return vec4((l>0.?vec3(1.,.93,.82):vec3(.02,.015,.03))*a,a);}`;

// ---------- Вода, в которую ушла плитка: LV уровень (доля снизу), CLR насколько спокойна ----------
export const POOL = `uniform float t; uniform float LV; uniform float AL; uniform vec4 BX;
float ca(vec2 q){vec2 w=q+.6*vec2(sin(q.y*1.7+t*.9),cos(q.x*1.5-t*.8));float a=1.-abs(2.*n(w*1.3+t*.16)-1.),b=1.-abs(2.*n(w*1.9-t*.13+7.)-1.);return pow(a*b,3.);}
vec4 look(vec2 p){float sf=R.y*(1.-LV)+3.4*sin(p.x*.031+t*2.3)+2.*sin(p.x*.067-t*3.1),d=p.y-sf;if(d<-1.5)return vec4(0.);float x=min(p.x,R.x-p.x),ed=smoothstep(0.,46.,x)*smoothstep(0.,40.,R.y-p.y);
 float dp=clamp(d/R.y,0.,1.);vec3 c=mix(vec3(.16,.5,.56),vec3(.03,.13,.24),smoothstep(0.,.9,dp));float k=ca(p*.02),a=.56+.2*dp;c+=k*vec3(.55,.8,.7)*(1.-.6*dp)*1.3;a+=k*.22;
 // лучи сверху
 float ry=n(vec2((p.x+d*.32)*.022,t*.25))*n(vec2((p.x+d*.32)*.05,t*.17+4.));c+=ry*vec3(.35,.6,.58)*(1.-dp)*.6;float su=smoothstep(4.5,0.,abs(d-1.5));c=mix(c,vec3(.86,1.,.98),su*.75);a=max(a,su*.9);
 a*=ed*AL*smoothstep(-1.5,1.,d);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Жабры: три щели, OPEN раскрыты, TT ход воды ----------
export const GILL = `uniform float OPEN; uniform float SD; uniform float AL;
vec4 look(vec2 p){vec4 o=vec4(0.);for(int i=0;i<3;i++){float f=float(i),X=R.x*(.24+.27*f),H=R.y*(.45-.05*f),y=(p.y-R.y*.5)/H;if(abs(y)>1.)continue;float c=X+SD*R.x*.13*(1.-y*y),w=(1.-y*y)*(R.x*.018+R.x*.085*OPEN),d=(p.x-c)*SD,q=d/w;
  // внутри алые лепестки, снаружи влажная губа
  if(d>-w&&d<w){float k=.72+.28*sin(p.y*1.5+q*2.),s=.5+.5*q;vec3 z=mix(vec3(.22,.02,.05),vec3(.92,.32,.3),k*s*.85+.06);float a=smoothstep(-1.,-.72,q)*smoothstep(1.,.86,q);o=mix(o,vec4(z,1.),a);}
  float lp=smoothstep(3.4,.6,abs(d-w-1.2))*(1.-y*y);o=mix(o,vec4(mix(vec3(.12,.36,.38),vec3(.72,.95,.9),clamp(.62-.5*y-.12*(d-w),0.,1.)),1.),lp*.92);float sh=smoothstep(4.,.5,abs(d+w+.8))*(1.-y*y)*.6;o=mix(o,vec4(.01,.05,.07,1.),sh*(1.-lp));}
 return vec4(o.rgb*o.a,o.a)*AL;}`;

// ---------- Живой студень: тянется каплями по точкам P (x, y, радиус), слипается в одно тело. Краски DK, MD, LT ----------
export const GEL = `uniform float t; uniform vec4 P[18]; uniform float CNT; uniform float SM; uniform vec3 DK; uniform vec3 MD; uniform vec3 LT; uniform float AL;
float D(vec2 p){float s=0.;for(int i=0;i<18;i++){if(float(i)>=CNT)break;vec4 q=P[i];if(q.z<.5)continue;vec2 z=(p-q.xy)/q.z;s+=exp(-dot(z,z)*SM);}return s;}
vec4 look(vec2 p){float s=D(p);if(s<.2)return vec4(0.);float e=1.;vec2 g=vec2(D(p+vec2(e,0.))-s,D(p+vec2(0.,e))-s);float a=smoothstep(.3,.37,s),k=clamp((s-.32)*1.35,0.,1.),z=sqrt(k*(2.-k));vec3 N=normalize(vec3(-g*mix(15.,5.,k)-.35*(vec2(n(p*.07+t*.3),n(p*.07+9.-t*.3))-.5),.55+z*.6));
 float f=max(dot(N,${SUN}),0.),fr=pow(1.-N.z,2.);vec2 r=p-N.xy*16.;float in_=fb(r*.04+vec2(t*.12,-t*.18));vec3 c=mix(DK,MD,.22+.75*in_*z+.35*f);c+=LT*(fr*.55+.3*smoothstep(.6,.85,in_));
 // пузырьки внутри
 vec2 q=r/19.+vec2(0.,t*.35),j=floor(q),v=fract(q)-.5-.5*(vec2(h(j),h(j+7.))-.5);float b=step(.55,h(j+3.)),l=length(v),R0=.1+.13*h(j+5.);c+=b*z*(smoothstep(.05,.0,abs(l-R0))*.35+smoothstep(R0*.5,.0,length(v+R0*.35))*.4)*LT;
 c+=pow(f,34.)*vec3(1.)*.95+pow(max(dot(N,normalize(vec3(.4,.55,.7))),0.),18.)*LT*.25;float o=a*mix(.93,.8,z)*AL;return vec4(clamp(c,0.,1.)*o,o);}`;

// ---------- Лист, разъеденный кислотой: кружево дыр вокруг C, EAT сколько съело ----------
export const LACE = `uniform float EAT; uniform float t; uniform float AL; uniform float S; uniform vec3 LT; uniform vec3 MD;
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R*.5);float r=length(u),f=.62*fb(p*.05+S)+.55*fb(p*.13+S*2.)+.42*r*r*r+.08*(n(p*.3)-.5);float z=EAT-f;if(r>1.)return vec4(0.);float hole=smoothstep(0.,.022,z),rim=smoothstep(.055,.0,abs(z-.004)),wet=smoothstep(-.13,.0,z);
 vec2 q=p*.07;float bub=n(q*2.+vec2(0.,-t*2.))*n(q*3.3+vec2(t*1.4,0.));vec3 c=MD*.28*wet;float a=wet*.42;c=mix(c,mix(vec3(.05,.07,.02),MD*.42,smoothstep(.0,.3,z)*.35),hole);a=mix(a,.78,hole);c+=rim*mix(MD,LT,.55+.45*sin(p.x*.4+t*5.))*1.05;a=max(a,rim*.95);c+=wet*(1.-hole)*smoothstep(.36,.5,bub)*LT*.6;a*=AL*smoothstep(1.,.86,r);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Каменная плита: неровный многоугольник со сколотым краем, CR насколько треснула ----------
export const SLAB = `uniform float S; uniform float CR; uniform float DIM;
float E(vec2 u){float d=9.;for(int i=0;i<7;i++){float f=float(i),a=f*.8976+.42*(h(vec2(f,S))-.5);d=min(d,(.74+.2*h(vec2(f,S+4.)))-dot(u,vec2(cos(a),sin(a))));}return d+.03*(n(u*7.+S)-.5);}
float H(vec2 u){float d=E(u);float z=.34*smoothstep(0.,.2,d)+.1*fb(u*2.6+S)+.05*n(u*9.);float st=abs(fract((u.y*.9+u.x*.35)*3.+fb(u*2.+S)*1.6)-.5);z+=.04*smoothstep(.2,.0,st);return z;}
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R*.5);float d=E(u);if(d<-.02)return vec4(0.);float e=.02,h0=H(u);vec3 N=normalize(vec3(-(H(u+vec2(e,0.))-h0)/e,-(H(u+vec2(0.,e))-h0)/e,.95));float f=max(dot(N,${SUN}),0.);
 vec3 C=mix(vec3(.4,.38,.38),vec3(.68,.64,.58),fb(u*2.2+S+5.));C=mix(C,vec3(.36,.42,.3),.5*smoothstep(.56,.7,fb(u*3.+S+31.)));vec3 c=C*(vec3(.2,.21,.26)+vec3(1.12,1.04,.9)*f);
 float k=abs(u.y*.8-u.x*.5+.36*(fb(u*2.7+S*3.)-.47)),k2=abs(u.x*.9+u.y*.4+.3*(fb(u*3.+S)-.45)),w=.055*CR;float cr=smoothstep(w,w*.3,k)*step(.01,CR);cr=max(cr,smoothstep(w*.7,w*.2,k2)*step(.01,CR)*step(0.,u.y+.1));c=mix(c,vec3(.05,.04,.05),cr*.9);c+=smoothstep(w+.05,w,k)*(1.-cr)*CR*.16;c*=1.-DIM;float a=smoothstep(-.02,.03,d);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Щит легиона: гнутый, окован, с умбоном ----------
export const SCUTUM = `uniform float S;
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R*.5);vec2 e=abs(u)-vec2(.9,.93)+.14;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.14;if(d>.03)return vec4(0.);float x=u.x,rm=smoothstep(-.13,-.1,d),bz=length(u*vec2(R.x/R.y,1.)*vec2(1.,1.))/.3;vec3 N=normalize(vec3(x*.95,.0,1.));float br=n(vec2(p.x*.35,p.y*1.4));
 vec3 C=mix(vec3(.4,.07,.07),vec3(.62,.13,.1),fb(u*3.+S));float ln=min(abs(abs(u.y)-abs(u.x)*.72),9.);float em=smoothstep(.07,.05,ln)*step(.3,length(u))*step(d,-.17);vec3 M=vec3(.82,.63,.3);
 if(rm>.0)N=normalize(vec3(x*.95+sign(u.x)*step(.7,abs(u.x))*(d+.06)*9.,step(.7,abs(u.y))*sign(u.y)*(d+.06)*9.,1.));if(bz<1.){N=normalize(vec3(u.x*R.x/R.y/.3*1.1,u.y/.3*1.1,sqrt(max(0.,1.-bz*bz))+.15));}
 C=mix(C,M,max(em*.9,max(rm,step(bz,1.))));for(int i=0;i<4;i++){vec2 b=vec2(i<2?-.62:.62,mod(float(i),2.)<.5?-.72:.72);float l=length((u-b)*vec2(R.x/R.y,1.));if(l<.055){N=normalize(vec3((u-b)*14.,1.));C=M;}}
 float f=max(dot(N,${SUN}),0.);vec3 c=C*(.2+1.02*f)*(.88+.2*br)+pow(f,18.)*.35*(max(rm,step(bz,1.))+.25);c*=1.-.35*smoothstep(1.,1.25,bz)*smoothstep(1.4,1.05,bz);float a=smoothstep(.03,-.01,d);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Мыльная плёнка на плитке: радуга ползёт, у края пузыри. WET насколько намылена ----------
export const SOAP = `uniform float t; uniform float WET; uniform float S;
vec4 look(vec2 p){vec2 e=abs(p-R*.5)-R*.5+9.;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-9.;if(d>.5)return vec4(0.);vec2 q=p*.018+S;q+=.8*vec2(fb(q*1.4+t*.3),fb(q*1.4+7.-t*.25));float f=fb(q*1.6)*2.6+p.y/R.y*.7,m=smoothstep(1.02,.9,fb(p*.02+S+3.)+1.-WET*1.25);
 float z0=fract(f*.8)*4.;vec3 A=vec3(1.,.84,.6),B=vec3(.96,.62,.84),C=vec3(.6,.72,1.),D=vec3(.6,.95,.93);vec3 c=z0<1.?mix(A,B,z0):z0<2.?mix(B,C,z0-1.):z0<3.?mix(C,D,z0-2.):mix(D,A,z0-3.);float g=smoothstep(.2,.0,abs(fract(f*1.5)-.5)),a=.3+.16*g;
 for(int i=0;i<14;i++){float k=float(i),r=(2.5+6.*h(vec2(k,S)))*WET;vec2 b=vec2(R.x*h(vec2(k,3.+S)),R.y*(h(vec2(k,6.+S))>.5?.93:.09)+3.*sin(t*2.+k));float l=length(p-b);if(l<r){float z=l/r;c=mix(c,vec3(.94,.98,1.),.5);a=max(a,.2+.75*smoothstep(.72,.98,z));a=max(a,smoothstep(.3,.0,length((p-b)/r+vec2(.38,.4)))*.95);}}
 a*=m*smoothstep(.5,-.6,d);return vec4(clamp(c,0.,1.)*a,a);}`;
