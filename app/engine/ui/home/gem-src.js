// КАМЕНЬ-К20 В ЗОЛОТОЙ ОПРАВЕ. Двадцать граней считаются точно (пересечение луча с плоскостями), внутри луч преломляется и ходит
// между гранями, поэтому огонь в камне ломается на рёбрах сам. Свет слева сверху, как у всех плиток «Огранки».
/** @type {string} */
export const GEM = `precision highp float;
uniform vec3 CAM; uniform vec2 MID; uniform float PX; uniform float T; uniform mat3 M; uniform float HI; uniform vec3 N[10]; uniform float LAG; uniform float HOT;
uniform vec3 CA; uniform vec3 CB; uniform vec3 CC; uniform vec4 K; uniform sampler2D ART; uniform vec3 LIT; uniform float DIM;
const float IN=.79465; const float SA=.66667;
float h1(vec3 p){p=fract(p*.3183+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
// комната вокруг камня: большое окно слева сверху, узкое тёплое справа, дальше тёмный лист
vec3 env(vec3 d){
 vec3 c=mix(vec3(.030,.024,.052),vec3(.115,.095,.170),smoothstep(-.6,.9,d.z));
 vec3 l=normalize(LIT),a=normalize(cross(vec3(0.,0.,1.),l)),b=cross(l,a);float f=dot(d,l);
 if(f>0.){vec2 q=vec2(dot(d,a),dot(d,b))/f;float w=smoothstep(.62,.50,abs(q.x))*smoothstep(.78,.64,abs(q.y));w*=.45+.55*smoothstep(.02,.06,abs(q.x))*smoothstep(.02,.06,abs(q.y+.05));c+=vec3(3.3,2.95,2.45)*w;}
 c+=vec3(1.5,.95,.50)*smoothstep(.90,.985,dot(d,normalize(vec3(.86,-.34,.28))));
 c+=vec3(.42,.36,.70)*smoothstep(.55,1.,dot(d,normalize(vec3(.35,.75,.35))));
 return c;}
vec3 gold(vec3 n,vec3 v){vec3 r=reflect(v,n);float f=pow(1.-max(dot(n,-v),0.),4.);vec3 e=env(r);float k=max(dot(n,normalize(LIT)),0.);
 return e*mix(vec3(1.14,.86,.50),vec3(1.,.93,.80),f)+vec3(.62,.44,.20)*(.20+1.15*k);}
// изнутри или снаружи: ближайшая грань
float outHit(vec3 o,vec3 d,out vec3 nn){float t=1e3;nn=vec3(0.);for(int i=0;i<10;i++){float a=dot(N[i],d),b=dot(N[i],o);float s=sign(a);float x=(IN-b*s)/max(a*s,1e-5);if(x<t){t=x;nn=N[i]*s;}}return t;}
float inHit(vec3 o,vec3 d,out vec3 nn,out float far){float t=-1e3;far=1e3;nn=vec3(0.);for(int i=0;i<10;i++){float a=dot(N[i],d),b=dot(N[i],o);float s=sign(a),q=max(a*s,1e-5);float x=(-IN-b*s)/q,y=(IN-b*s)/q;if(x>t){t=x;nn=-N[i]*s;}far=min(far,y);}return t;}
// сколько до ребра и чья там соседняя грань
float edge(vec3 p,vec3 n,out vec3 nj){float m=-1.;nj=n;for(int i=0;i<10;i++){float d=dot(N[i],p);vec3 q=N[i]*sign(d);if(dot(q,n)>.99)continue;if(abs(d)>m){m=abs(d);nj=q;}}return (IN-m)/SA;}
// что живёт в камне: вещество класса. K: частота, жилы, ход вверх, искры
vec3 life(vec3 p){float c=cos(LAG),s=sin(LAG);p.xz=mat2(c,-s,s,c)*p.xz;vec3 q=p*K.x;q.y-=T*K.z;q.x+=.35*sin(T*.21+p.y*2.);
 float a=n3(q+vec3(0.,0.,T*.13)),b=n3(q*2.1+vec3(a*2.6,-T*K.z*.6,T*.17));float f=a*.62+b*.38;
 float v=1.-abs(2.*f-1.);float k=mix(smoothstep(.44,.80,f),pow(smoothstep(.70,1.,v),3.),K.y);
 float mid=exp(-dot(p,p)*3.2);vec3 o=DIM*(CA*(.05+.20*mid)+CB*k*(.16+2.0*mid)+CC*pow(k,3.)*(.15+3.2*mid));
 return o*(1.+.9*HOT);}
// искры поднимаются в камне; видны там, где преломлённый луч проходит рядом
float sparks(vec3 o,vec3 d,float t){float g=0.;for(int i=0;i<9;i++){float k=float(i),s=fract(k*.377+T*(.05+K.z*.16)*(.7+.6*fract(k*.61))),a=k*2.4+T*.25*(fract(k*.37)-.5)+LAG;vec3 q=vec3(cos(a)*(.12+.38*fract(k*.73)),s*1.3-.65,sin(a)*(.12+.38*fract(k*.73)))-o;float x=dot(q,d);if(x<0.||x>t)continue;float m=dot(q,q)-x*x;g+=sin(s*3.1416)*(.5+.5*fract(k*.53))*(exp(-m*5200.)+.10*exp(-m*260.));}return g;}
vec3 stone(vec3 o,vec3 d,vec3 n,vec3 wd){ // луч уже внутри
 vec3 sum=vec3(0.),thr=vec3(1.);
 for(int b=0;b<4;b++){vec3 nn;float t=outHit(o,d,nn);
  if(b<2){vec3 g=vec3(0.);for(int i=0;i<4;i++)g+=life(o+d*t*(float(i)+.5)/4.);sum+=thr*(g*.25*t*(b==0?1.15:.6)+DIM*CC*sparks(o,d,t)*K.w*2.4);}
  thr*=exp(-(vec3(1.06)-CB*.86)*t*1.7);
  vec3 p=o+d*t,nj;float e=edge(p,nn,nj);
  if(e<.034){vec3 gn=normalize(mix(nn+nj,nn,e/.034));sum+=thr*gold(-(M*gn),normalize(M*d))*.55;return sum;}
  vec3 ex=refract(d,-nn,1.72);
  if(dot(ex,ex)>.01){float fr=pow(1.-max(dot(ex,nn),0.),4.);vec3 w=M*ex;vec3 e2=env(w);if(w.z<-.1)e2+=(CA*.5+CB*.35)*.35;sum+=thr*e2*(1.-fr)*.9;thr*=.10+.90*fr;}
  d=reflect(d,nn);o=p-nn*1e-4;}
 return sum+thr*(CA*.25+vec3(.02));}
vec4 emblem(vec3 p,vec3 n,out vec2 g){g=vec2(0.);if(abs(n.y+.1876)>.03)return vec4(0.);float az=atan(n.x,n.z),s=floor(mod(az/1.256637+.5,5.));vec3 u=vec3(cos(az),0.,-sin(az)),v=cross(n,u);
 vec2 q=vec2(dot(p,u),dot(p,v))/.60+.5;if(q.x<.02||q.y<.02||q.x>.98||q.y>.98)return vec4(0.);
 vec2 a=vec2((q.x+s)/5.,q.y);vec4 c=texture2D(ART,a);float e=.010;g=vec2(texture2D(ART,a+vec2(e/5.,0.)).g-texture2D(ART,a-vec2(e/5.,0.)).g,texture2D(ART,a+vec2(0.,e)).g-texture2D(ART,a-vec2(0.,e)).g);return c;}
vec3 tone(vec3 c){c=1.-exp(-c*1.25);return pow(max(c,0.),vec3(.80));}
void main(){
 vec2 f=(gl_FragCoord.xy-MID)/PX; // 1 = радиус камня
 vec3 o=CAM,d=normalize(vec3(f,0.)-CAM),cc=vec3(0.,0.,HI);
 float z=-o.z/d.z;vec2 g=(o+d*z).xy;float l=length(g);vec3 L=normalize(LIT);
 vec4 res=vec4(0.);
 // ГНЕЗДО: золотое кольцо вдавлено в лист, внутри тёмное дно, на него ложится цветной свет
 vec3 col=vec3(0.);float al=0.;float aa=1.6/PX;
 {float rr=1.335,w=.062;float bed=smoothstep(rr+aa,rr-aa,l);
  vec2 dir=g/max(l,1e-3);
  vec3 b=mix(vec3(.030,.024,.044),vec3(.085,.070,.120),smoothstep(.9,1.33,l)*(.35+.65*max(0.,-dot(dir,normalize(L.xy)))));
  col=b*bed;al=bed;
  float x=(l-rr)/w;float on=smoothstep(1.+aa/w,1.-aa/w,abs(x));
  if(on>0.){vec3 nn=normalize(vec3(dir*clamp(x,-1.,1.)*1.1,.75));
   float an=atan(g.y,g.x),sg=12.;float bead=abs(fract(an*sg/6.28318+.5)-.5)*6.28318/sg*l;
   col=mix(col,gold(nn,d)*.85,on);al=max(al,on);
   if(bead<.05){vec2 e=vec2((fract(an*sg/6.28318+.5)-.5)*6.28318/sg*l,l-rr)/.046;float k=dot(e,e);if(k<1.){vec3 r3=vec3(dir*e.y+vec2(-dir.y,dir.x)*e.x,sqrt(1.-k));col=mix(col,gold(normalize(r3),d),smoothstep(1.,.72,k));al=1.;}}
  }
 }
 // СВЕТ СКВОЗЬ КАМЕНЬ: от точки листа к окну; что дошло через грани, то и лежит на листе
 {vec3 q=vec3(g,0.);float b=dot(cc-q,L),m=length(cc-q-L*b);vec3 ca=vec3(0.);
  if(m<1.02&&l>.3){vec3 lo=(q-cc)*M,ld=L*M,nn;float fr;float t=inHit(lo,ld,nn,fr);if(t<fr&&t>0.){vec3 p=lo+ld*t,i=refract(ld,nn,1./1.72),n2;float s=outHit(p,i,n2);vec3 nj;float e=edge(p+i*s,n2,nj);vec3 x=refract(i,-n2,1.72);float k=dot(x,x)>.01?pow(max(dot(x,ld),0.),5.):0.;ca=mix(CB,CC,.25*k)*(.20+1.5*k)*smoothstep(.0,.07,e)*smoothstep(0.,.5,fr-t);}}
  float away=length(g-vec2(.45,-.52));ca+=CB*.17*exp(-away*away*1.0);
  ca*=(.25+.75*DIM)*exp(-max(l-1.,0.)*1.25)*(.9+.5*HOT);col+=ca*(al>.5?.60:.34);}
 // САМ КАМЕНЬ
 vec3 lo=(o-cc)*M,ld=d*M,n;float fa;float t=inHit(lo,ld,n,fa);
 if(t<fa){float cov=clamp((fa-t)/(3.2/PX),0.,1.);vec3 p=lo+ld*t,nj;float e=edge(p,n,nj);vec3 wn=M*n,c;
  float w=.040;e=min(e,(fa-t)*.42);vec3 m=normalize(n*dot(n,nj)-nj);
  vec3 rn=normalize(mix(n+nj,n*.62+m*.60,smoothstep(0.,1.,e/w)));
  vec3 g1=gold(normalize(M*rn),d);
  // камень сидит в оправе чуть глубже: у ребра тонкая тень
  vec2 eg;vec4 em=emblem(p,n,eg);
  vec3 i=refract(ld,n,1./1.72);float fr=.065+.935*pow(1.-max(dot(wn,-d),0.),5.);
  c=stone(p,i,n,d)+env(reflect(d,wn))*fr*1.25;c*=1.-.35*smoothstep(.30,.0,e)*.8;
  c*=mix(.55,1.,smoothstep(w,w+.05,e));
  if(em.a>.01){float az=atan(n.x,n.z);vec3 u=vec3(cos(az),0.,-sin(az)),v=cross(n,u);vec3 bn=normalize(M*normalize(n-(u*eg.x+v*eg.y)*1.5));c=mix(c,c*.22,smoothstep(0.,.5,em.g));c=mix(c,gold(bn,d)*1.3+vec3(.62,.47,.24)*(.75+.9*dot(p,v)),smoothstep(.35,.65,em.r));}
  c=mix(g1,c,smoothstep(w-aa,w+aa,e));
  col=mix(col,c,cov);al=mix(al,1.,cov);}
 col=tone(col);col+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)/255.;
 gl_FragColor=vec4(max(col,0.),al);
}`;
