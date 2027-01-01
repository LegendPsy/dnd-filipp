// РИСУНОК НА ВИДЕОКАРТЕ для второй части жреца (как это устроено: ../lens.js).

/** Вспышка: лучи из середины и одна волна по листу. C цвет, G докуда дошло, F сколько погасло. */
export const OVER = `uniform vec3 C; uniform float G; uniform float F; uniform float t;
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.x*.5);float r=length(u),a=atan(u.y,u.x);if(r>1.)return vec4(0.);float e=1.-smoothstep(.72,1.,r);
 // лучи: неравной ширины и длины, дрожат, гаснут с дальнего конца
 vec2 d=u/max(r,.001);float ra=n(d*3.1+7.)*.6+n(d*7.3+vec2(t*.5,3.))*.3+n(d*17.+t)*.16;float len=G*(.45+.75*n(d*2.3+19.));float ray=smoothstep(.5,.78,ra)*smoothstep(len,len*.25,r)*(1.-F)*(1.-F);
 float core=exp(-r*r*(26.+60.*F))*(1.-F)*.95,w=G*.93,th=.02+.06*(1.-G),dw=r-w-.012*(n(d*5.+t*2.)-.5);float wave=(dw>0.?exp(-dw*dw/(th*th*.12)):exp(dw/(th*3.2)))*pow(1.-F,1.6)*(1.1-.5*G);
 float dust=pow(n(u*17.-d*t*3.),5.)*1.6*smoothstep(w,w*.5,r)*(1.-F)*.5;float v=(ray*1.05+core+wave*.9+dust)*e;vec3 c=C*v*1.15+vec3(1.)*pow(clamp(v,0.,1.2),3.)*.6;float al=clamp(max(c.r,max(c.g,c.b)),0.,1.);return vec4(min(c,vec3(1.)),al*.9);}`;
