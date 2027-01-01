// РИСУНКИ НА ВИДЕОКАРТЕ для заклинаний 6 и 7 круга, часть вторая: волны, ткань, тень леса, стекло, глина, жилы (как это устроено: ../lens.js).

// ---------- Две волны от зубцов камертона: где гребни сошлись, лист светится, где погасили друг друга, спокоен. A, B зубцы, FR докуда дошли ----------
export const HUM = `uniform vec2 A; uniform vec2 B; uniform float FR; uniform float BACK; uniform float t; uniform float K; uniform float PW;
float wv(vec2 p,vec2 c){float d=distance(p,c);return sin(d*K-t*9.)*exp(-d*.0016)*smoothstep(0.,40.,FR-d)*smoothstep(-30.,40.,d-BACK);}
vec4 look(vec2 p){float a=wv(p,A)+wv(p,B),o=1.5;vec2 g=vec2(wv(p+vec2(o,0.),A)+wv(p+vec2(o,0.),B)-a,wv(p+vec2(0.,o),A)+wv(p+vec2(0.,o),B)-a)/o;
 vec3 N=normalize(vec3(-g*7.,1.));float l=dot(N,normalize(vec3(-.55,-.7,.5)))-dot(vec3(0.,0.,1.),normalize(vec3(-.55,-.7,.5)));float cr=pow(max(a*.5,0.),5.);
 vec3 c=vec3(.66,.8,1.)*max(l,0.)*1.05+vec3(1.,.93,.75)*cr*.62;float dk=max(-l,0.)*.62;float al=clamp(max(c.r,max(c.g,c.b))+dk,0.,1.);return vec4(min(c,vec3(1.)),al)*PW;}`;

// ---------- Чужой мир под листом: другое небо, оно проступает там, где лист дрожит в лад. OPEN 0–1 ----------
export const ELSEWHERE = `uniform vec2 C; uniform float OPEN; uniform float t; uniform float AL;
vec4 look(vec2 p){float ds=distance(p,C)/length(R);float k=n(p*.024+3.)*.6+n(p*.07)*.4;float a=smoothstep(0.,.16,OPEN*1.35-ds*.9-k*.3);if(a<=0.)return vec4(0.);vec2 q=p/R.x;
 float f=fb(q*3.2+vec2(t*.05,-t*.02)+fb(q*4.)*.7),g=fb(q*6.+vec2(-t*.03,9.));vec3 c=mix(vec3(.02,.045,.12),vec3(.05,.3,.36),smoothstep(.3,.75,f));c=mix(c,vec3(.78,.35,.4),smoothstep(.5,.8,g)*smoothstep(.35,.7,f)*.75);c+=vec3(.95,.72,.42)*pow(smoothstep(.55,.95,f*g*2.1),2.);
 vec2 s=p*.17,i=floor(s);float st=h(i);float b=step(.93,st)*smoothstep(.42,.0,length(fract(s)-.5-.28*(vec2(h(i+3.),h(i+9.))-.5)));c+=vec3(.9,.95,1.)*b*(.5+.5*sin(t*3.+st*90.));
 float rim=a*(1.-a)*4.;c+=vec3(.7,.86,1.)*rim*.8;float al=a*AL;return vec4(min(c,vec3(1.))*al,al);}`;

// ---------- Синяя вуаль: шёлк ложится сверху, под ним ходит воздух. DROP докуда опустилась (точки), LIFT её сдуло 0–1, S складки глубже ----------
export const VEIL = `uniform float DROP; uniform float LIFT; uniform float t; uniform float S; uniform float SKY;
float H(vec2 p){vec2 q=p/vec2(118.,250.);q.x+=.35*sin(q.y*2.3+t*.7)+.22*(fb(q*1.4+vec2(0.,-t*.35))-.5);float a=sin(q.x*6.2832+1.4*sin(q.y*1.9-t*.9))*.5+.5;float b=n(vec2(q.x*4.7+3.,q.y*1.1-t*.5));return (a*a*17.+b*9.)*S;}
vec4 look(vec2 p){p.y+=LIFT*260.;p.x-=LIFT*LIFT*R.x*1.2*(.4+p.y/R.y);float low=DROP+13.*sin(p.x*.021+t*1.3)+6.*sin(p.x*.053-t*2.1);float e=low-p.y;if(e<0.||p.x<-40.)return vec4(0.);
 float o=1.4,a=H(p);vec3 N=normalize(vec3(-(H(p+vec2(o,0.))-a)/o,-(H(p+vec2(0.,o))-a)/o,1.25));vec3 L=normalize(vec3(-.5,-.62,.6));float dif=max(dot(N,L),0.),sheen=pow(1.-abs(dot(N,normalize(vec3(.35,-.2,.9)))),1.6);
 vec3 c=mix(vec3(.025,.06,.24),vec3(.13,.32,.78),dif);c+=vec3(.42,.62,1.)*sheen*.55*dif+vec3(.75,.88,1.)*pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),26.)*.4;
 // нить видна вблизи: тонкая и ровная
 c*=.94+.06*sin(p.x*1.9)*sin(p.y*1.9);
 // сквозь ткань светит чужое небо
 vec2 s=(p+vec2(0.,t*6.))*.085,i=floor(s);float st=h(i),b=step(.86,st)*exp(-pow(length(fract(s)-.5-.3*(vec2(h(i+3.),h(i+9.))-.5))*6.5,2.));c+=vec3(.85,.93,1.)*b*(.6+.4*sin(t*2.2+st*70.))*SKY*1.1;c+=vec3(.25,.12,.42)*SKY*smoothstep(.45,.8,fb(p*.008+vec2(t*.05,4.)))*.7;
 float hem=smoothstep(9.,3.,e);c=mix(c,vec3(.62,.78,1.)*(.5+.7*dif),hem*.8);float al=smoothstep(0.,1.4,e)*mix(.74,.95,clamp(1.-dif*1.2+hem,0.,1.))*(1.-.0*LIFT);return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Тень живого леса: деревьев не видно, видно солнце сквозь листву и тени стволов. X до пяти стволов [x, ширина, качка, тьма]; ON густота ----------
export const GROVE = `uniform vec4 X[5]; uniform float ON; uniform float t; uniform float GUST; uniform vec2 C;
float leaf(vec2 p){vec2 w=vec2(sin(t*1.1+p.y*.011),cos(t*.8+p.x*.013))*(5.+15.*GUST);float a=n((p+w)*.021),b=n((p+w*1.7)*.052+7.),c=n((p+w*2.4)*.12+3.);return a*.52+b*.31+c*.17;}
vec4 look(vec2 p){float wave=smoothstep(-.18,.12,ON*1.25-distance(p,C)/length(R));if(wave<=0.)return vec4(0.);float l=leaf(p);
 // пятна солнца круглые: это само солнце, прошедшее сквозь щели
 float sun=0.;vec2 sw=vec2(sin(t*1.3+p.y*.006),cos(t*.9))*(4.+11.*GUST);for(int j=0;j<2;j++){float sc=j==0?38.:21.;vec2 s=(p+sw*(1.+float(j)))/sc+float(j)*17.,i=floor(s);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(float(x),float(y));float r=h(g+5.);if(r<.5)continue;vec2 c=g+.5+.45*(vec2(h(g),h(g+7.))-.5);float d=length((s-c)*vec2(1.,1.18));sun=max(sun,smoothstep(.5*r+.12,.16*r,d)*(.4+.6*h(g+9.)));}}
 float gap=smoothstep(.44,.6,l);sun*=gap;float dark=smoothstep(.64,.34,l)*.36+.15;
 float tr=0.,bark=0.;for(int i=0;i<5;i++){vec4 k=X[i];if(k.y<1.)continue;float x=k.x+k.z*(1.-p.y/R.y)*(1.-p.y/R.y)+5.*sin(p.y*.017+float(i)*2.)+(R.y-p.y)*.16;float wd=k.y*(1.+.55*smoothstep(R.y*.72,R.y*1.02,p.y)+.1*sin(p.y*.06+float(i)));float s=smoothstep(wd+7.,wd-5.,abs(p.x-x));
  // сучья: две-три развилки в сторону
  for(int b=0;b<3;b++){float fb1=float(b),y0=R.y*(.2+.22*fb1+.07*sin(float(i)*3.+fb1)),sd=mod(fb1+float(i),2.)*2.-1.,dx=(p.x-x)*sd,yy=y0-dx*.34-dx*dx*.0036+7.*sin(dx*.05+fb1*2.);float bw=wd*.4*(1.-dx/(R.x*.42));if(dx>0.&&bw>0.)s=max(s,smoothstep(bw+6.,bw-3.,abs(p.y-yy)));}
  tr=max(tr,s*k.w);}
 dark=max(dark,tr*.74);sun*=1.-tr;vec3 c=vec3(.012,.035,.02)*dark+vec3(1.,.84,.44)*sun*.62;float al=clamp(dark*.92*(1.-sun*.85)+sun*.1,0.,1.);return vec4(c,al)*wave;}`;

// ---------- Мираж: барханы и вода между ними под низким солнцем. FR докуда дошёл от C, FADE дрожит и тает ----------
export const MIRAGE = `uniform vec2 C; uniform float FR; uniform float FADE; uniform float t; uniform float SEA; uniform vec4 B[16];
float land(vec2 p){return smoothstep(.36,.56,fb(p*.0062+vec2(2.3,6.1)));}
float D(vec2 p,float L){vec2 q=p*vec2(.0062,.0125);q.x+=.8*fb(q*1.3)+t*.02;q.y+=1.15*n(q*vec2(1.1,.7)+3.)+.3*n(q*vec2(3.1,1.2));float a=fract(q.y+.35*sin(q.x*2.1)),r=a<.7?pow(a/.7,1.4):pow((1.-a)/.3,1.2);return r*(30.+26.*n(q*1.7+9.))*(.18+.82*L)+16.*L+5.*n(p*.026);}
float Z(vec2 p,float L){vec2 w=p+vec2(4.*sin(p.y*.05+t),0.);float d=D(p,L);return d+.75*sin(w.y*.62+w.x*.16+5.*n(p*.03))*smoothstep(5.,14.,d);}
float bed(vec2 p){float m=0.;for(int i=0;i<16;i++){vec4 b=B[i];if(b.z>0.){vec2 q=abs(p-b.xy)-b.zw;m=max(m,smoothstep(3.,-3.,max(q.x,q.y)+7.*(n(p*.11)-.35)));}}return m;}
vec4 look(vec2 p){vec2 p0=p;float hz=FADE*FADE;p.x+=sin(p.y*.19+t*7.)*(1.4+26.*hz)+sin(p.y*.051-t*4.)*18.*hz;float e=FR-distance(p,C)+(fb(p*.03)-.47)*60.;if(e<0.)return vec4(0.);
 float up=smoothstep(0.,150.,e),o=1.3,LL=land(p),a=Z(p,LL);vec2 g=vec2(Z(p+vec2(o,0.),LL)-a,Z(p+vec2(0.,o),LL)-a)/o*up;vec3 N=normalize(vec3(-g,1.15)),L=normalize(vec3(-.78,-.42,.4));float dif=max(dot(N,L),0.);float sh=0.;for(int i=1;i<5;i++){float s=float(i)*8.5;sh=max(sh,(D(p+vec2(-.88,-.47)*s,LL)*up-a*up-s*.42)/9.);}dif*=1.-.88*clamp(sh,0.,1.);
 vec3 c=mix(vec3(.62,.36,.2),vec3(.95,.7,.4),clamp(a/44.,0.,1.));c*=vec3(.3,.27,.42)+vec3(1.55,1.15,.72)*dif;c+=vec3(1.,.9,.7)*step(.985,h(floor(p*1.6)))*dif*.45;
 float lv=14.*SEA-a;if(lv>0.){float w1=n(p*vec2(.07,.24)+vec2(t*.6,t*.5)),w2=n(p*vec2(.1,.3)-vec2(t*.5,-t*.4)+9.),r=w1-w2;vec3 sea=mix(vec3(.12,.52,.55),vec3(.02,.13,.3),smoothstep(0.,9.,lv));sea=mix(sea,vec3(.62,.74,.72),.1+.22*smoothstep(.0,.5,r));sea+=vec3(1.,.86,.58)*smoothstep(.52,.74,r)*.75;float foam=smoothstep(1.7,.2,lv+.9*sin(t*2.+p.x*.03))*n(p*.3+t*.4);c=mix(c*.6,sea,smoothstep(0.,1.6,lv));c=mix(c,vec3(1.,.95,.86),foam*.9);}
 c=1.-exp(-c*1.5);float al=smoothstep(0.,16.,e)*(1.-smoothstep(.35,1.,FADE+.55*(n(p*vec2(.012,.07)+vec2(0.,t*1.6))-.5)));float hole=bed(p0)*smoothstep(10.,60.,e);al*=1.-hole*.96;return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Тугая мембрана: лист, в который снизу кто-то упирается. B до четырёх бугров [x, y, радиус, высота]; ORD сила запрета, он светится там, где давят ----------
export const DRUM = `uniform vec4 B[4]; uniform float ORD; uniform float t; uniform float WV; uniform vec2 C;
float H(vec2 p){float v=0.;for(int i=0;i<4;i++){vec4 b=B[i];if(b.z<1.)continue;vec2 q=(p-b.xy)/b.z;float d=length(q+.13*vec2(n(q*2.+t*2.),n(q*2.-t*2.+5.)));v+=b.w*(exp(-d*d*2.6)*.75+.25/(1.+d*d*7.));}return v;}
vec4 look(vec2 p){float a=H(p),o=1.6;vec2 g=vec2(H(p+vec2(o,0.))-a,H(p+vec2(0.,o))-a)/o;vec3 N=normalize(vec3(-g,1.)),L=normalize(vec3(-.55,-.7,.5));float l=dot(N,L)-L.z;
 // сеть печати: ромбы, вытянутые за бугром; натянулась и раскалилась
 vec2 q=(p-g*a*.55)*mat2(.7071,.7071,-.7071,.7071)/30.;vec2 f=abs(fract(q)-.5);float ln1=smoothstep(.055,.0,.5-max(f.x,f.y)),kn=smoothstep(.16,.02,length(.5-f));float st=clamp(length(g)*.85+a*.012,0.,1.);
 float ds=distance(p,C),wave=smoothstep(70.,0.,abs(ds-WV))*step(1.,WV),on=ORD*(.1+.95*st)+wave*.75;vec3 gold=mix(vec3(1.,.62,.22),vec3(1.,.95,.78),clamp(st*1.2+wave*.5,0.,1.));
 vec3 c=gold*(ln1*.95+kn*.8)*on+gold*st*.2*ORD+vec3(.85,.8,1.)*max(l,0.)*.55;float dk=max(-l,0.)*.85;float al=clamp(max(c.r,max(c.g,c.b))+dk,0.,1.);return vec4(min(c,vec3(1.)),al);}`;

// ---------- Жилы: ползут от точки касания, ветвятся, под ними чернеет. C, RAD, HOT цвет 0 мёртвые 1 боль, PULSE ----------
export const VEINS = `uniform vec2 C; uniform float RAD; uniform float HOT; uniform float PULSE; uniform float AL; uniform float t; uniform vec4 BOX;
float rg(vec2 p){return 1.-abs(2.*n(p)-1.);}
vec4 look(vec2 p){float bx=1.;if(BOX.z>0.){vec2 e=abs(p-BOX.xy)-BOX.zw+9.;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-9.;if(d>.5)return vec4(0.);bx=smoothstep(.5,-.8,d);}
 vec2 q=p-C;float r=length(q),a=atan(q.y,q.x);vec2 w=vec2(fb(p*.03),fb(p*.03+20.))-.47;float reach=RAD*(.62+.75*n(vec2(a*1.6+4.,2.)))-r;if(reach<0.)return vec4(0.);
 vec2 s=p+w*34.;float v1=pow(rg(s*.021+vec2(3.,1.)),15.),v2=pow(rg(s*.047+11.),13.),v3=pow(rg(s*.1+5.),11.);float fade=smoothstep(0.,30.,reach);float vn=clamp(v1*1.25+v2*.8*smoothstep(.0,.6,fade)+v3*.38*fade,0.,1.);
 float rot=smoothstep(0.,60.,reach)*(.45+.5*fb(p*.05+9.));vec3 dead=mix(vec3(.05,.035,.06),vec3(.14,.12,.13),fb(p*.09)),hurt=vec3(.3,.02,.05);
 float beat=.45+.75*PULSE*exp(-abs(r-mod(t*190.,RAD+60.))/46.)+.35*PULSE;vec3 vd=vec3(.42,.72,.5)*.55,vh=mix(vec3(.86,.05,.09),vec3(1.,.62,.42),clamp(beat-.5,0.,1.))*beat*1.25;
 vec3 c=mix(mix(dead,hurt,HOT),mix(vd,vh,HOT),vn);float al=clamp(max(rot*mix(.92,.5,HOT),vn)*bx,0.,1.)*AL;return vec4(min(c,vec3(1.))*al,al);}`;

// ---------- Глина: комья слипаются в одно тело, мнутся и дышат. B до восьми [x, y, полуширина, полувысота], GLOW жизнь внутри, WET ----------
export const CLAY = `uniform vec4 B[8]; uniform float K; uniform float GLOW; uniform float t; uniform vec2 O;
float sm(float a,float b,float k){float q=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,q)-k*q*(1.-q);}
float F(vec2 p){float d=999.;for(int i=0;i<8;i++){vec4 b=B[i];if(b.z<.5)continue;vec2 q=(p-b.xy)/b.zw;float l=length(q);d=sm(d,(l-1.)*min(b.z,b.w),K);}return d;}
vec4 look(vec2 p){float d=F(p);if(d>14.)return vec4(0.);float sha=smoothstep(14.,0.,F(p-vec2(4.,6.)))*.5;if(d>.8)return vec4(vec3(.02,.01,.02)*sha,sha);
 vec2 e=vec2(.9,0.),g=vec2(F(p+e.xy)-F(p-e.xy),F(p+e.yx)-F(p-e.yx))/1.8;float u=clamp(1.+d/17.,0.,1.),z=sqrt(max(0.,1.-u*u));vec2 s=p-O;
 // следы пальцев и крошка в глине
 float b0=fb(s*.09)*1.5+n(s*.42)*.42+.5*smoothstep(.06,.0,abs(fract(fb(s*.045)*5.)-.5));float bx=fb((s+vec2(1.,0.))*.09)*1.5+n((s+vec2(1.,0.))*.42)*.42-b0,by=fb((s+vec2(0.,1.))*.09)*1.5+n((s+vec2(0.,1.))*.42)*.42-b0;
 vec3 N=normalize(vec3(g*u-vec2(bx,by)*.75,z+.06));vec3 L=normalize(vec3(-.52,-.7,.52));float dif=max(dot(N,L),0.),sp=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),22.);
 vec3 c=mix(vec3(.3,.18,.13),vec3(.6,.4,.29),.35+.65*fb(s*.05+3.));c=mix(c,vec3(.42,.42,.43),.55*smoothstep(.52,.7,fb(s*.075+30.)));c=c*(vec3(.24,.23,.3)+1.25*dif*vec3(1.,.94,.84))+vec3(1.,.93,.82)*sp*.24;
 float cr=smoothstep(.09,.0,abs(fb(s*.05+vec2(7.,2.))-.47));c+=vec3(1.,.42,.14)*GLOW*(cr*1.15+.28*z*z);c+=vec3(1.,.5,.25)*pow(1.-N.z,3.)*GLOW*.4;float al=smoothstep(.8,-.8,d);return vec4(clamp(c,0.,1.)*al+vec3(.02,.01,.02)*sha*(1.-al),al+sha*(1.-al));}`;

// ---------- Сосуд: толстое стекло, внутри плещется живой свет. LV уровень 0–1, SL наклон глади, TILT поворот, PW сила света ----------
export const FLASK = `uniform float LV; uniform float SL; uniform float t; uniform float PW; uniform float AL; uniform vec3 COL;
float bd(vec2 u){float b=length(u*vec2(1.,1.04)-vec2(0.,.3))-.56;vec2 n1=abs(u-vec2(0.,-.42))-vec2(.17,.34);float k=length(max(n1,0.))+min(max(n1.x,n1.y),0.);float q=clamp(.5+.5*(k-b)/.24,0.,1.);float m=mix(k,b,q)-.24*q*(1.-q);vec2 l=abs(u-vec2(0.,-.74))-vec2(.22,.035);return min(m,length(max(l,0.))+min(max(l.x,l.y),0.)-.035);}
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.x*.5)*1.05;float d=bd(u),e=.012;if(d>.12)return vec4(0.);vec2 g=vec2(bd(u+vec2(e,0.))-bd(u-vec2(e,0.)),bd(u+vec2(0.,e))-bd(u-vec2(0.,e)))/(2.*e);
 float out1=exp(-max(d,0.)*34.)*.3*PW*LV;if(d>.0)return vec4(COL*out1,out1*.6)*AL;float x=clamp(1.+d/.26,0.,1.),z=sqrt(1.-x*x);vec3 N=normalize(vec3(g*x,z+.05));
 // свет налит до уровня; гладь качается, у стенок поднимается
 float in1=smoothstep(-.045,-.075,d),lv=mix(.86,-.2,LV)+SL*u.x+.02*sin(u.x*9.+t*5.)-.05*smoothstep(-.2,-.05,d);float liq=smoothstep(-.012,.012,u.y-lv)*in1,top=exp(-abs(u.y-lv)*46.)*in1*step(.02,LV);
 vec2 q=u*1.7-N.xy*.35;float a=fb(q*1.6+vec2(t*.3,-t*.5)),b=pow(1.-abs(2.*fb(q*2.4+a*1.6+vec2(-t*.25,t*.2))-1.),4.);vec3 lc=mix(COL*.28,COL,smoothstep(.25,.75,a))+vec3(1.,.97,.9)*b*.75;float al=.13+.2*pow(x,6.);vec3 c=vec3(.5,.62,.78)*al*.7;
 c=mix(c,lc*(.75+.45*z),liq*.94);al=mix(al,.96,liq);c+=vec3(1.)*top*.65;al=max(al,top*.8);
 vec3 L=normalize(vec3(-.55,-.65,.52));float sp=max(dot(N,normalize(L+vec3(0.,0.,1.))),0.);float fr=pow(1.-N.z,2.4);vec3 hi=vec3(.75,.88,1.)*fr*.62+vec3(1.)*(pow(sp,90.)+.6*smoothstep(.93,.955,sp)*smoothstep(-.02,-.05,d)*smoothstep(-.45,-.3,u.y));hi+=vec3(.7,.85,1.)*pow(max(dot(N.xy,normalize(vec2(.6,.75))),0.),4.)*.4;
 c+=hi;al=clamp(max(al,max(hi.r,hi.b)),0.,1.);float ed=smoothstep(0.,-.02,d);return vec4(min(c,vec3(1.))*ed,al*ed)*AL;}`;

// ---------- Слои первородных стихий: земля в разрезе, только пласты из огня, льда, кислоты, грома и бури. N сколько легло (0–5), U укол по слою ----------
export const STRATA = `uniform float N1; uniform float t; uniform float AL; uniform vec4 HL; uniform float ONE; uniform vec4 SK;
vec3 bb(float x){return vec3(min(1.,x*1.9),min(1.,x*x*1.15),min(1.,x*x*x*x*.8));}
vec3 lay(float k,vec2 p,float y,out float e){e=0.;float f=fb(p*vec2(.05,.13)+k*9.);
 if(k<.5){float c=1.-abs(2.*fb(p*.055+vec2(t*.1,-t*.2))-1.);e=smoothstep(.72,1.,c);return bb(mix(.24,.92,e*e+.25*f));}
 if(k<1.5){float v=pow(1.-abs(2.*fb(p*vec2(.03,.08)+4.)-1.),8.);e=v;return mix(vec3(.16,.42,.62),vec3(.78,.93,1.),f*.8)+v*.3;}
 if(k<2.5){vec2 g=vec2(p.x*.09,p.y*.09+t*.55),i=floor(g),q=fract(g)-.5;float r=.12+.24*h(i),d=length(q+.3*(vec2(h(i+3.),h(i+7.))-.5));e=smoothstep(.07,.0,abs(d-r))*step(.4,h(i+1.));return mix(vec3(.15,.27,.03),vec3(.55,.76,.12),f)+vec3(.75,.95,.4)*e*.6;}
 if(k<3.5){float s=floor(t*11.);float a=0.;for(int j=0;j<2;j++){float w=(n(vec2(p.x*.055,s+float(j)*5.))-.5)*1.1+(n(vec2(p.x*.17,s*1.7+float(j)))-.5)*.4;a+=exp(-abs(y-.5-w)*17.);}e=a;return mix(vec3(.05,.07,.22),vec3(.13,.2,.5),f)+vec3(.7,.86,1.)*min(a,1.3);}
 float w=.5+.5*sin(p.x*.34+(y-.5)*(y-.5)*9.-t*15.);e=w*w;return mix(vec3(.2,.22,.26),vec3(.68,.74,.8),w*.65*(1.-abs(y-.5)*1.1)+.2*f);}
vec4 look(vec2 p){vec2 e0=abs(p-R*.5)-R*.5+9.;float dd=length(max(e0,0.))+min(max(e0.x,e0.y),0.)-9.;if(dd>.5)return vec4(0.);float v=(R.y-p.y)/R.y*5.+.42*(fb(vec2(p.x*.022,3.))-.47)*2.;float k=clamp(floor(v),0.,4.),y=v-k;if(v>N1)return vec4(0.);float e;if(ONE>-.5){k=ONE;y=.5+(p.y/R.y-.5)*-.8;}vec3 c=lay(k,p,y,e);
 // каждый пласт выпуклый: сверху свет, снизу тень соседа
 c*=.62+.6*smoothstep(.0,.35,y)*smoothstep(1.35,.6,y);c+=vec3(1.,.96,.9)*smoothstep(.12,.0,1.-y)*.26;c*=mix(1.,.35,smoothstep(.1,.0,y));
 if(ONE>-.5){float w=exp(-pow((distance(p,SK.xy)-SK.z)/13.,2.))*SK.w;c+=c*w*1.6+w*.16;}float hl=k<.5?HL.x:k<1.5?HL.y:k<2.5?HL.z:HL.w;c+=c*hl;float top=smoothstep(.0,.1,N1-v);c+=vec3(1.)*(1.-top)*.45;float al=smoothstep(.5,-.7,dd)*AL;return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Серый эфир: всё подёрнуто туманом без цвета, вокруг P ясно ----------
export const ETHER = `uniform vec2 P; uniform float ON; uniform float t; uniform vec2 C;
vec4 look(vec2 p){float wv=smoothstep(-.12,.16,ON*1.3-distance(p,C)/length(R));vec2 q=p*.006;float a=fb(q+vec2(t*.06,-t*.03)+fb(q*2.+t*.04)*.8),b=fb(q*2.6-vec2(t*.09,0.)+a);float f=smoothstep(.25,.85,a*.7+b*.4);vec3 c=mix(vec3(.13,.145,.17),vec3(.6,.64,.7),f);float near=exp(-pow(distance(p,P)/74.,2.));float al=wv*mix(.6+.26*f,.12,near);return vec4(c*al,al);}`;

// ---------- Кузнечная вилка-камертон из светлого металла: дрожит, зубцы размазаны. SH размах дрожи ----------
export const FORK = `uniform float SH; uniform float t; uniform float AL;
float seg(vec2 p,vec2 a,vec2 b){vec2 v=b-a,q=p-a;return length(q-v*clamp(dot(q,v)/dot(v,v),0.,1.));}
float F(vec2 p,float s){float b=p.y<.1?s*(.1-p.y)*(.1-p.y)*sign(p.x):0.;p.x-=b;float d=min(seg(p,vec2(0.,.45),vec2(0.,.92))-.055,length(p-vec2(0.,.95))-.085);vec2 q=p-vec2(0.,.2);float u=q.y>0.?abs(length(q)-.24)-.055:abs(abs(q.x)-.24)-.055;if(p.y<-.92)u=length(vec2(abs(q.x)-.24,p.y+.92))-.055;return min(d,u);}
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.y*.5);vec4 o=vec4(0.);for(int i=0;i<5;i++){float s=(float(i)/4.*2.-1.)*SH*.16;float d=F(u,s),px=2.4/R.y;if(d>px)continue;float e=.01;vec2 g=vec2(F(u+vec2(e,0.),s)-F(u-vec2(e,0.),s),F(u+vec2(0.,e),s)-F(u-vec2(0.,e),s))/(2.*e);float x=clamp(1.+d/.05,0.,1.);vec3 N=normalize(vec3(g*x,sqrt(1.-x*x)+.05)),L=normalize(vec3(-.6,-.6,.53));float dif=max(dot(N,L),0.),r=N.x*.6-N.y*.8;vec3 c=mix(vec3(.12,.14,.2),vec3(.86,.89,.96),smoothstep(-.5,.75,r)*.7+.3*dif);c=mix(c,vec3(.32,.28,.3),smoothstep(.05,.0,abs(r+.12))*.6);c+=vec3(1.)*pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),40.);float al=smoothstep(px,-px,d)/5.;o+=vec4(min(c,vec3(1.))*al,al);}return o*AL;}`;

// ---------- Силовая клетка: её не видно, пока в неё не ударились. B короб [x, y, полуширина, полувысота]; H удары [x, y, свежесть 0–1]; DUST рубиновая пыль ещё лежит на рёбрах ----------
export const CAGE = `uniform vec4 B; uniform vec4 H1[4]; uniform float DUST; uniform float t;
float bx(vec2 p,vec2 s){vec2 e=abs(p)-s+7.;return length(max(e,0.))+min(max(e.x,e.y),0.)-7.;}
vec4 look(vec2 p){vec2 q=p-B.xy;float d=bx(q,B.zw),I=0.,W=0.;for(int i=0;i<4;i++){vec4 k=H1[i];if(k.z<=0.)continue;float r=distance(p,k.xy),a=1.-k.z;I+=k.z*exp(-pow(r/(20.+74.*a),2.));W+=k.z*exp(-pow((r-104.*a)/9.,2.));}
 // стенка и прутья за ней: ближние рёбра толще
 float wall=exp(-abs(d)*.62),out1=step(0.,d)*exp(-d*.16);vec2 c=abs(fract(q/15.)-.5)*15.;float bar=smoothstep(1.7,.5,min(c.x,c.y))*step(d,0.),bev=smoothstep(3.6,1.2,min(c.x,c.y))*step(d,0.);
 float lit=clamp(I*1.15+W*.55,0.,1.4);vec3 rub=vec3(1.,.2,.34),wh=vec3(1.,.86,.9);vec3 col=mix(rub,wh,clamp(lit-.45,0.,1.));float x=(wall*1.1+bar*.8+bev*.2+out1*.35)*lit;
 float ds=DUST*step(.52,h(floor(p*1.35)))*(wall*.95+bar*.62);vec3 o=col*x+mix(rub,vec3(1.,.55,.6),h(floor(p*1.35)+4.))*ds*(.6+.5*step(.93,h(floor(p*1.35)+floor(t*9.))));float al=clamp(max(x,ds),0.,1.);return vec4(min(o,vec3(1.)),al);}`;
