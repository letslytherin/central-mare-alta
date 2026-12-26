/* Esculpe as pessoas da Central por fórmula (campos de distância) e grava as peças prontas em ../moldes.js.
   node molda.js            faz tudo.   node molda.js curto,longo   refaz só essas peças. Formas próprias, feitas do zero. Unidade: metro; pessoa olhando para +z; braços abertos em A. */
const fs=require('fs'),path=require('path');
const {hypot,min,max,abs,sin,cos,atan2,sqrt,exp}=Math,cl=(x,a=0,b=1)=>min(b,max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
const un=(a,b,k)=>{if(!k)return min(a,b);const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;},ti=(a,b,k)=>-un(-a,b,k||0),it=(a,b,k)=>-un(-a,-b,k||0);
const el=(p,c,r)=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],k=hypot(x/r[0],y/r[1],z/r[2]);if(k<1e-6)return -min(...r);return k*(k-1)/hypot(x/(r[0]*r[0]),y/(r[1]*r[1]),z/(r[2]*r[2]));};
const elr=(p,c,r,a)=>{const x=p[0]-c[0],y=p[1]-c[1],s=sin(-a),o=cos(-a);return el([c[0]+x*o-y*s,c[1]+x*s+y*o,p[2]],c,r);};
const cap=(p,a,b,ra,rb=ra)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],t=cl((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]));return hypot(q[0]-d[0]*t,q[1]-d[1]*t,q[2]-d[2]*t)-(ra+(rb-ra)*t);};
const cx=(p,c,h,r)=>{const q=[0,1,2].map(i=>abs(p[i]-c[i])-h[i]+r);return hypot(max(q[0],0),max(q[1],0),max(q[2],0))+min(max(...q),0)-r;};
/* esqueleto de repouso */
const AB=.75,OMB={m:.178,f:.152},OY=1.375,COT=.285,CAB=[0,1.69,.004],KH=[1.27,1.27,1.27];
/* proporção real: as roupas são desenhadas num corpo de referência; W leva o ponto do corpo real para ele */
const OMO={m:.178,f:.156},wy=y=>y<.90?y*.8444:.76+(y-.90)*.8938,W=p=>[p[0]/1.07,wy(p[1]),p[2]/1.06];
const TR={m:[[.6,.13,.1,0],[.70,.14,.104,-.004],[.80,.15,.108,-.004],[.89,.141,.1,0],[.98,.139,.099,.002],[1.08,.157,.109,.004],[1.16,.163,.103,-.002],[1.22,.128,.082,-.008],[1.265,.066,.056,-.01],[1.33,.046,.047,-.006]],
 f:[[.6,.135,.1,0],[.70,.146,.108,-.006],[.79,.157,.111,-.006],[.88,.13,.096,0],[.965,.109,.086,.002],[1.065,.134,.109,.012],[1.15,.139,.093,.002],[1.215,.108,.075,-.008],[1.26,.052,.047,-.008],[1.33,.036,.038,-.004]]};
function perfil(T,y){let i=1;while(i<T.length-1&&T[i][0]<y)i++;const A=T[i-1],B=T[i],P=T[max(0,i-2)],Q=T[min(T.length-1,i+1)],t=cl((y-A[0])/(B[0]-A[0])),t2=t*t,t3=t2*t;return [1,2,3].map(j=>.5*(2*A[j]+(B[j]-P[j])*t+(2*P[j]-5*A[j]+4*B[j]-Q[j])*t2+(3*A[j]-P[j]-3*B[j]+Q[j])*t3));}
const tor=(p,s,e=0)=>{const [a,b,c]=perfil(TR[s],p[1]),z=p[2]-c;return (((abs(p[0])/a)**2.3+(abs(z)/b)**2.3)**(1/2.3)-1)*min(a,b)*.97-e;};
/* braço: u ao longo do braço, w para fora, z para a frente */
const bra=(p,s)=>{const x=abs(p[0])-OMB[s],y=p[1]-OY;return [x*sin(AB)-y*cos(AB),x*cos(AB)+y*sin(AB),p[2]+.004];};
const br=(p,s,ra,rb,ini,fim)=>{const q=bra(p,s),t=cl((q[0]-ini)/(fim-ini));return hypot(q[1],q[2]-(q[0]>COT?(q[0]-COT)*.06:0),q[0]<ini?q[0]-ini:0)-(ra+(rb-ra)*t);};
const manga=(p,s,fim,e)=>{const g=s==='f'?.9:1,d=br(p,s,(.057+e)*g,(fim>.3?.036:.054)*g+e,.0,fim);return it(d,bra(p,s)[0]-fim,.02);};
/* ---- cabeça (coordenadas a partir do centro) ---- */
const H=p=>[p[0]/KH[0],(p[1]-CAB[1])/KH[1],(p[2]-CAB[2])/KH[2]],esp=p=>[abs(p[0]),p[1],p[2]];
const cran=(q,e=0)=>el(q,[0,-.004,-.008],[.153+e,.152+e,.152+e]);
/* cabeça de bonequinho: uma bola, narizinho e orelhas */
function rosto(q,s){const a=esp(q);let d=el(q,[0,-.008,-.004],[.155,.15,.15]);d=un(d,el(q,[0,-.03,.143],[.0135,.0115,.013]),.012);return un(d,el(a,[.153,-.018,-.004],[.02,.03,.021]),.014);}
const cabeca=s=>p=>{const q=H(p),w=W(p);let d=rosto(q,s)*1.1;d=un(d,cap(p,[0,1.36,-.034],[0,1.56,-.014],s==='m'?.047:.034,s==='m'?.043:.032),.024);const t=max(tor(w,s,-.006),1.13-w[1],w[1]-1.3);return un(d,t,.03);};
/* ---- cabelos ---- */
const face=(q,b=0,l=.124)=>el(q,[0,-.066+b,.18],[l,.138,.15]);
const mecha=(q,n,a)=>a*sin(n*q[0]+9*sin(q[2]*17)+14*q[1]);
const casco=(q,e,y0=-.08,b=0,l)=>{let d=cran(q,e);d=ti(d,face(q,b,l),.012);const c=y0+ss(-.02,.1,q[2])*.07;return it(d,c-q[1],.03);};
/* franja: gomos macios que descem na testa */
const topo=(q,d,l)=>l.reduce((x,[a,b,c,rx,ry,rz,g])=>un(x,elr(q,[a,b,c],[rx,ry,rz],g||0),.024),d);
const FR_LADO=[[-.045,.108,.098,.1,.038,.052,.4],[.082,.098,.092,.062,.036,.05,-.7]];
const CABELO={
curto:q=>topo(q,casco(q,.017,-.07,.006),[[-.05,.128,.078,.098,.04,.07,.25],[.065,.116,.082,.066,.038,.062,-.5],[-.02,.152,.0,.11,.036,.105,.05]])+mecha(q,46,.0028),
black:q=>{const f=.009*sin(q[0]*42+1)*sin(q[1]*44)*sin(q[2]*40+.7);let d=el(q,[0,.05,-.035],[.215,.19,.198]);d=ti(d,el(q,[0,-.075,.185],[.13,.158,.155]),.03);d=it(d,-.1-q[1]+ss(0,.1,q[2])*.06,.04);return d+f;},
cachos:q=>{let d=casco(q,.018,-.09,.006);for(let i=0;i<17;i++){const a=1.02+i*.265,z=cos(a),x=sin(a);[[.166,.07,.052],[.178,.0,.055],[.174,-.075,.056],[.155,-.142,.05]].forEach((r,j)=>{if(z>.15&&j>0&&abs(x)<.97)return;if(z>.0&&j===3&&abs(x)<.8)return;const o=a+j*.13;d=un(d,el(q,[sin(o)*r[0],r[1],cos(o)*r[0]-.02],[r[2],r[2],r[2]*.95]),.014);});}
 [[-.105,.112,.082],[-.038,.128,.104],[.036,.126,.105],[.105,.108,.078],[0,.162,.03],[-.085,.15,-.0],[.09,.15,-.0]].forEach(c=>d=un(d,el(q,c,[.05,.043,.048]),.012));return ti(d,face(q,-.012,.112),.012);},
coque:q=>{let d=topo(q,casco(q,.013,-.09,.014),FR_LADO);let b=el(q,[0,.168,-.095],[.075,.07,.072]);b+=.004*sin(9*atan2(q[1]-.168,q[0])+30*q[2]);return un(d,b,.012);},
longo:q=>{const a=esp(q);let d=topo(q,casco(q,.019,-.09,.008,.118),FR_LADO);d=un(d,el(q,[0,-.105,-.085],[.16,.17,.078]),.05);d=un(d,cap(a,[.148,.03,.02],[.15,-.17,.005],.036,.032),.035);d=un(d,cap(a,[.09,-.1,-.085],[.085,-.245,-.09],.055,.036),.05);return d+.0026*sin(30*atan2(q[0],.34-q[2])+1.2*sin(q[1]*9));},
trancas:q=>{let d=casco(q,.013,-.09,.012)+.0055*abs(sin(q[0]*56))-.003;for(let i=0;i<13;i++){const g=1.66+i*.247,x=sin(g)*.165,z=cos(g)*.155-.02,f=-.2-.045*((i*5)%3)/2,r=.0215+.0045*sin(q[1]*95+i);d=un(d,cap(q,[x*.94,.03,z],[x*1.02,f,z*1.02],r,r*.82),.008);}return d;},
ondas:q=>{const a=esp(q);let d=topo(q,casco(q,.022,-.09,.01,.118),[[-.055,.112,.094,.108,.042,.056,.42],[.085,.1,.088,.066,.04,.054,-.7]]);d=un(d,el(q,[0,-.09,-.085],[.168,.17,.084]),.05);
 const o=.012*sin(q[1]*32+(q[0]>0?0:1.6));[[.15,.06,.03],[.164,-.04,.034],[.152,-.125,.034],[.16,-.205,.02]].reduce((x,y,i)=>{d=un(d,cap([a[0]-o,a[1],a[2]],x,y,.04,i>2?.026:.041),.03);return y;});d=un(d,cap(a,[.09,-.1,-.085],[.09,-.25,-.085],.06,.032),.05);return d+.003*sin(24*atan2(q[0],.34-q[2])+3.2*sin(q[1]*17));},
chanel:q=>{const a=esp(q);let d=topo(q,casco(q,.02,-.1,.008,.118),[[-.045,.11,.096,.105,.038,.054,.3],[.084,.096,.09,.06,.036,.052,-.75]]);d=un(d,el(q,[0,-.06,-.06],[.166,.11,.1]),.04);d=un(d,cap(a,[.148,.04,.02],[.142,-.1,.045],.041,.038),.035);d=it(d,-.138-q[1]-.2*max(0,q[2]),.012);return d+.002*sin(36*atan2(q[0],.34-q[2])+q[1]*6);},
rabo:q=>{let d=topo(q,casco(q,.0125,-.09,.014),FR_LADO);let t=cap(q,[0,.08,-.15],[0,.09,-.2],.034,.044);t=un(t,cap(q,[0,.085,-.205],[0,-.06,-.235],.052,.054),.03);t=un(t,cap(q,[0,-.06,-.235],[0,-.22,-.2],.054,.022),.03);return un(d,t+.003*sin(q[0]*120+q[1]*14),.012);},
topete:q=>topo(q,it(ti(cran(q,.007),face(q,.012,.13),.014),-.06-q[1]+ss(-.03,.08,q[2])*.1,.012),[[-.012,.128,.025,.12,.05,.118,.1],[-.045,.152,.08,.096,.05,.07,.28],[.05,.142,.085,.07,.04,.058,-.2]])+mecha(q,40,.0026),
raspado:q=>it(ti(cran(q,.0045),face(q,.014,.132),.012),-.05-q[1]+ss(-.03,.08,q[2])*.1,.012),
calvo:q=>{let d=cran(q,.019);d=it(d,q[1]-.02+ss(-.1,.05,q[2])*.03,.02);d=it(d,-.085-q[1],.02);d=it(d,q[2]-.012,.02);return d+mecha(q,50,.0024);},
/* franja reta com cabelo comprido */
franja:q=>{const a=esp(q);let d=casco(q,.02,-.09,-.03,.118);for(let i=0;i<7;i++){const x=(i-3)*.034;d=un(d,cap(q,[x*.8,.125,.085],[x*1.06,.052,.139-abs(x)*.34],.026,.02),.012);}d=un(d,el(q,[0,-.105,-.085],[.16,.17,.078]),.05);d=un(d,cap(a,[.15,.03,.02],[.152,-.175,.01],.037,.034),.035);return un(d,cap(a,[.09,-.1,-.085],[.085,-.245,-.09],.055,.036),.05)+.0022*sin(30*atan2(q[0],.34-q[2]));},
marias:q=>{const a=esp(q);let d=topo(q,casco(q,.0125,-.09,.014),FR_LADO);let t=el(a,[.178,.055,-.02],[.03,.03,.03]);t=un(t,cap(a,[.2,.05,-.02],[.226,-.07,-.01],.044,.048),.02);t=un(t,cap(a,[.226,-.07,-.01],[.206,-.17,.0],.048,.018),.03);return un(d,t+.0026*sin(q[1]*60+q[0]*40),.012);},
coquinhos:q=>{const a=esp(q);let d=topo(q,casco(q,.0125,-.09,.014),FR_LADO);let b=el(a,[.108,.142,-.01],[.058,.056,.056]);return un(d,b+.004*sin(8*atan2(q[1]-.14,a[0]-.1)+26*q[2]),.01);},
moicano:q=>{let d=it(ti(cran(q,.0045),face(q,.014,.132),.012),-.05-q[1]+ss(-.03,.08,q[2])*.1,.012);for(let i=0;i<8;i++){const g=-.62+i*.36,y=cos(g),z=-sin(g);d=un(d,cap(q,[0,y*.13,z*.13],[0,y*.21,z*.2-.012],.036,.017),.014);}return d;},
lateral:q=>{let d=topo(q,casco(q,.017,-.09,.012,.12),[[.045,.108,.098,.1,.038,.052,-.4],[-.082,.098,.092,.062,.036,.05,.7]]);d=un(d,el(q,[0,-.07,-.07],[.158,.1,.092]),.04);for(let i=0;i<6;i++)d=un(d,el(q,[.15+.012*(i%2)-i*.004,-.075-i*.036,.05+i*.008],[.038-i*.002,.03,.034-i*.002]),.008);return d+.002*sin(30*atan2(q[0],.34-q[2]));}};
const barba=q=>{let d=rosto(q,'m')-.013;d=it(d,q[1]+.05-ss(.05,.14,abs(q[0]))*.05,.014);d=it(d,-q[2]+.0,.02);d=ti(d,el(q,[0,-.066,.15],[.05,.024,.06]),.01);return d+mecha(q,70,.0018);};
const cavanhaque=q=>{let d=rosto(q,'m')-.013;d=it(d,abs(q[0])-.03,.014);d=it(d,q[1]+.086,.01);return it(d,-q[2],.01);};
/* ---- roupas ---- */
const gola=p=>el(p,[0,1.305,.03],[.079,.066,.078]);
const camisa=(s,fim)=>p=>{const w=W(p);let d=tor(w,s,.0095);d=it(d,.785-w[1],.03);d=it(d,w[1]-1.29,.02);d=un(d,manga(p,s,fim,0),.05);return ti(d,gola(w),.03)+.0024*sin(w[1]*55+p[0]*20)*ss(.98,.86,w[1])+.0016*sin(p[0]*38+p[1]*24)*sin(p[1]*31-p[0]*9);};
const casaco=(s,y0,e=.026)=>p0=>{const p=W(p0);const b=ss(.95,y0,p[1])*(y0<.6?.03:.012);let t=tor([p[0],max(p[1],.62),p[2]],s,e+b);t=it(t,y0-p[1],.03);t=it(t,p[1]-1.285,.02);let d=un(t,manga(p0,s,.53,.008),.05)+.0018*sin(p0[0]*34+p0[1]*22)*sin(p0[1]*27-p0[0]*8);d=ti(d,el(p,[0,1.325,.01],[.09,.075,.1]),.03);
 const ab=.012+ss(.98,1.25,p[1])*.062+ss(.9,y0,p[1])*.035;return ti(d,max(abs(p[0])-ab,.0-p[2]),.03);};
const colete=s=>p0=>{const p=W(p0);let d=tor(p,s,.028);d=it(d,.865-p[1],.034);d=it(d,p[1]-1.262,.016);d=ti(d,el(esp(p),[OMO[s]+.028,1.15,0],[.055,.105,.2]),.02);return ti(d,el(p,[0,1.32,.03],[.09,.09,.1]),.016);};
const perna=(a,ra,rj,rt,fim)=>un(cap(a,[.076,.74,-.002],[.079,.39,.004],ra,rj),cap(a,[.079,.39,.004],[.08,fim,-.008],rj,rt),.02);
const calca=s=>p0=>{const p=W(p0),a=esp(p);let l=perna(a,.077,.06,.05,.09);const q=it(tor([p[0],max(p[1],.68),p[2]],s,.002-.012*ss(.79,.84,p[1])),.715-p[1],.05);let d=un(l,q,.045);d=it(d,.07-p[1],.006);return it(d,p[1]-.87,.02)+.002*sin(p[1]*60)*(ss(.5,.42,p[1])*ss(.3,.36,p[1])+ss(.2,.1,p[1]));};
const bermuda=s=>p0=>{const p=W(p0),a=esp(p);let l=perna(a,.084,.083,.08,.3);const q=it(tor([p[0],max(p[1],.68),p[2]],s,.004-.012*ss(.79,.84,p[1])),.715-p[1],.05);return it(it(un(l,q,.045),.405-p[1],.02),p[1]-.87,.02);};
const pernas=s=>p0=>{const p=W(p0);return it(it(perna(esp(p),.066,.049,.032,.05),p[1]-.66,.01),.04-p[1],.004);};
const saia=s=>p0=>{const p=W(p0),y=p[1],t=ss(.86,.44,y),[a,b,c]=perfil(TR[s],max(y,.79)),A=a+.004-.012*ss(.79,.84,y)+t*.036,B=b+.005-.012*ss(.79,.84,y)+t*.05,g=atan2(p[0],p[2]);let d=(hypot(p[0]/A,(p[2]-c)/B)-1)*min(A,B)+.004*sin(g*11)*t;d=it(d,.415-y,.03);return it(d,y-.87,.02);};
const antebraco=(s,ini)=>p=>{const q=bra(p,s),g=s==='f'?.86:1;return it(it(br(p,s,.045*g,.0285*g,ini,.545),ini-q[0],.006),q[0]-.548,.004);};
const mao=s=>p=>{const g=s==='f'?1.02:1.12,o=bra(p,s),q=[(o[0]-.535)/g,o[1]/g,(o[2]-.014)/g];let d=cap(q,[-.03,0,0],[.02,0,0],.027,.033);d=un(d,el(q,[.052,-.004,0],[.05,.025,.041]),.02);return un(d,cap(q,[.02,-.004,.03],[.055,-.012,.052],.0135,.0125),.014)*g;};
const sapato=p0=>{const p=W(p0),a=esp(p),x=a[0]-.082;let d=el(a,[.082,.04,-.012],[.043,.05,.062]);d=un(d,el(a,[.084,.034,.075],[.044,.036,.075]),.05);d=un(d,cap(a,[.08,.05,-.014],[.08,.1,-.01],.04,.042),.02);d=un(d,cx(a,[.083,.012,.035],[.045,.013,.112],.012),.01);d=it(d,p[1]-.108,.006);return it(d,-p[1],.002);};
const bota=p0=>{const p=W(p0);return it(un(sapato(p0),cap(esp(p),[.08,.09,-.01],[.079,.25,-.002],.052,.06),.02),p[1]-.25,.01);};
/* boné e quepe */
const bone=q=>{let d=el(q,[0,.075,-.012],[.166,.128,.172]);d=it(d,.062-q[1]+q[2]*.06,.008);const g=el(q,[0,.058,.135],[.112,.0125,.112]);return un(d,it(g,.06-q[2],.01),.008);};
const cb=f=>p=>f(H(p))*1.1;
/* ---- ossos: raiz corpo tronco cabeca bE cE bD cD pE jE pD jD ---- */
const PB={bra:(p,s)=>{const [u,pp]=bra(p,s),e=p[0]<0,w=ss(-.035,.085,u)*ss(.06,.13,abs(p[0]))*(u>.16?ss(-.12,-.07,pp):ss(-.13,-.06,pp)),c=ss(COT-.045,COT+.045,u);return [2,e?4:6,e?5:7,w*(1-c),w*c];},
 per:p0=>{const p=W(p0),e=p[0]<0,w=ss(.8,.66,p[1]),j=ss(.44,.34,p[1]);return [1,e?8:10,e?9:11,w*(1-j),w*j];},
 sai:p0=>{const p=W(p0),w=ss(.82,.62,p[1])*.92,d=ss(-.09,.09,p[0]);return [1,8,10,w*(1-d),w*d];},cab:p=>{const w=ss(1.43,1.5,p[1]);return [2,3,3,w,0];},so:i=>()=>[i,i,i,0,0],jal:(p,s)=>{const y=wy(p[1]);if(abs(p[0])>.18&&y>.8||y>.86)return PB.bra(p,s);return PB.sai(p);}};
const BX={cab:[[-.25,1.3,-.22],[.25,1.91,.22]],chap:[[-.36,1.32,-.38],[.36,2.03,.27]],tro:[[-.74,.88,-.19],[.74,1.52,.19]],bai:[[-.27,-.01,-.21],[.27,1.07,.25]],pe:[[-.17,-.01,-.1],[.17,.32,.21]]};
const P={};
for(const s of 'mf'){const k=(n,f,b,c,w)=>P[n+'_'+s]=[f,BX[b],c,q=>w(q,s),s];
 k('cabeca',cabeca(s),'cab',.0145,PB.cab);k('camisa',camisa(s,.205),'tro',.0165,PB.bra);k('camisalonga',camisa(s,.53),'tro',.0165,PB.bra);k('casaco',casaco(s,.735),'tro',.0165,PB.jal);P['casaco_'+s][1]=[[-.74,.8,-.2],[.74,1.52,.2]];k('jaleco',casaco(s,.46,.028),'tro',.018,PB.jal);P['jaleco_'+s][1]=[[-.74,.48,-.23],[.74,1.52,.23]];
 k('regata',camisa(s,.035),'tro',.0165,PB.bra);k('bracao',antebraco(s,-.01),'tro',.0145,PB.bra);k('colete',colete(s),'tro',.0165,PB.so(2));k('calca',calca(s),'bai',.0175,PB.per);k('braco',antebraco(s,.17),'tro',.0145,PB.bra);k('mao',mao(s),'tro',.0092,PB.bra);}
P.saia_f=[saia('f'),BX.bai,.018,PB.sai,'f'];P.pernas_f=[pernas('f'),BX.bai,.0155,PB.per,'f'];P.sapato=[sapato,BX.pe,.0125,PB.per,'m'];P.bota=[bota,BX.pe,.0125,PB.per,'m'];
for(const c in CABELO)P[c]=[cb(CABELO[c]),BX.chap,c==='trancas'?.0108:.0122,PB.so(3),'m'];P.bermuda_f=[bermuda('f'),BX.bai,.0175,PB.per,'f'];P.bermuda_m=[bermuda('m'),BX.bai,.0175,PB.per,'m'];P.cavanhaque=[cb(cavanhaque),BX.cab,.0095,PB.so(3),'m'];P.barba=[cb(barba),BX.cab,.0112,PB.so(3),'m'];P.bone=[cb(bone),BX.chap,.0122,PB.so(3),'m'];
/* ---- superfície: "surface nets", com cada ponto puxado para a casca exata ---- */
function malha([f,[A,B],h0,peso,s],esc=1.27){const h=h0*esc;const n=[0,1,2].map(i=>Math.ceil((B[i]-A[i])/h)+2),X=n[0],Y=n[1],Z=n[2],V=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k);
 for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)V[id(i,j,k)]=f([A[0]+(i-.5)*h+1e-5,A[1]+(j-.5)*h,A[2]+(k-.5)*h]);
 const vi=new Int32Array(X*Y*Z).fill(-1),pos=[],nor=[],ao=[],pw=[],ix=[],e=.0012,gr=p=>{const g=[0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return f(a)-f(b);}),l=hypot(...g)||1;return [g[0]/l,g[1]/l,g[2]/l,l/(2*e)];};
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){let c=0,s0=[0,0,0],m=0;const w=[];for(let q=0;q<8;q++){w[q]=V[id(i+(q&1),j+(q>>1&1),k+(q>>2))];if(w[q]<0)m|=1<<q;}if(!m||m===255)continue;
  for(let q=0;q<8;q++)for(const b of [1,2,4])if(!(q&b)){const r=q|b;if((w[q]<0)!==(w[r]<0)){const t=w[q]/(w[q]-w[r]);s0[0]+=(q&1)+(b===1?t:0);s0[1]+=(q>>1&1)+(b===2?t:0);s0[2]+=(q>>2)+(b===4?t:0);c++;}}
  let p=[A[0]+(i-.5+s0[0]/c)*h,A[1]+(j-.5+s0[1]/c)*h,A[2]+(k-.5+s0[2]/c)*h];for(let r=0;r<2;r++){const g=gr(p),d=cl(f(p)/max(g[3],.4),-h*.45,h*.45);p=[p[0]-g[0]*d,p[1]-g[1]*d,p[2]-g[2]*d];}
  vi[id(i,j,k)]=pos.length;pos.push(p);nor.push(gr(p));}
 const q=(a,b,c,d,v)=>{if(a<0||b<0||c<0||d<0)return;v?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c);};
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const a=V[id(i,j,k)]<0;if(a!==(V[id(i+1,j,k)]<0))q(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],a);if(a!==(V[id(i,j+1,k)]<0))q(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],a);if(a!==(V[id(i,j,k+1)]<0))q(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],a);}
 return{pos,nor,ix,s,w:pos.map(p=>peso(p))};}
/* sombra de contato: quanto o corpo inteiro tapa cada ponto */
const todo={};for(const s of 'mf'){const c=cabeca(s),b=camisa(s,.53),l=calca(s);todo[s]=p=>min(c(p),b(p),l(p),sapato(p));}
const so=process.argv[2]&&process.argv[2].split(','),M={},buf=[];let tam=0;const guarda=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),f=(4-b.length%4)%4,o=tam;buf.push(b,Buffer.alloc(f));tam+=b.length+f;return o;};let tv=0;
const CACHE=path.join(require('os').tmpdir(),'moldes-central');fs.mkdirSync(CACHE,{recursive:true});
for(const n in P){const cf=path.join(CACHE,n+'.json');let R0=null;if(so&&!so.includes(n)&&fs.existsSync(cf)){const c=JSON.parse(fs.readFileSync(cf,'utf8'));const b=(t,x)=>{const q=Buffer.from(x,'base64');return new t(q.buffer.slice(q.byteOffset,q.byteOffset+q.length));};M[n]=[c.nv,c.ni,guarda(b(Int16Array,c.po)),guarda(b(Int8Array,c.no)),guarda(b(Uint8Array,c.ex)),guarda(b(Uint16Array,c.ix))];tv+=c.nv;continue;}
 const m=malha(P[n],/^cabeca/.test(n)?1.2:/^(casaco|jaleco)/.test(n)?1.62:/^(mao|barba|bone)|curto|black|cachos|coque|longo|trancas|raspado|calvo|ondas|chanel|rabo|topete|franja|marias|coquinhos|moicano|lateral|cavanhaque/.test(n)?1.5:1.75),nv=m.pos.length,F=todo[m.s],po=new Int16Array(nv*3),no=new Int8Array(nv*3),ex=new Uint8Array(nv*6);
 m.pos.forEach((p,i)=>{let o=0;for(const [d,g] of [[.02,1],[.05,.8],[.1,.5]])o+=max(0,d*.8-F([p[0]+m.nor[i][0]*d,p[1]+m.nor[i][1]*d,p[2]+m.nor[i][2]*d]))/d*g;for(let j=0;j<3;j++){po[i*3+j]=Math.round(p[j]*1e4);no[i*3+j]=Math.round(m.nor[i][j]*127);}const w=m.w[i];ex.set([Math.round(255*cl(1-o*.42)),w[0],w[1],w[2],Math.round(w[3]*255),Math.round(w[4]*255)],i*6);});
 const IX=new Uint16Array(m.ix),b6=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');fs.writeFileSync(cf,JSON.stringify({nv,ni:IX.length,po:b6(po),no:b6(no),ex:b6(ex),ix:b6(IX)}));M[n]=[nv,m.ix.length,guarda(po),guarda(no),guarda(ex),guarda(new Uint16Array(m.ix))];tv+=nv;if(nv>65535)throw n;}
fs.writeFileSync(path.join(__dirname,'..','moldes.js'),'/* gerado por gente/molda.js: não editar à mão */\nwindow.MOLDES='+JSON.stringify({m:M,o:{OMB,OY,COT,AB,CAB,KH},b:Buffer.concat(buf).toString('base64')})+';\n');
console.log(Object.entries(M).map(([k,v])=>k+':'+v[0]).join(' '),'\nvértices',tv,'KB',Math.round(tam*4/3/1024));
