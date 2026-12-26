/* Hoje: o que fazer agora, na ordem. As fases (FASE, em casos-historias2.js) juntam aula, caso individual, caso a dois e fechamento.
   A ordem é sugestão: nada fica trancado. O que já foi jogado antes conta. Só quem joga vê o próprio plano. */
const HOJE=(()=>{const MIN={rev:5,aula:8,solo:10,duo:15,fecha:8,dia:8,livre:10},ORD=['aula','solo','duo','fecha'];
const fs=()=>E.fs=E.fs||{},meu=i=>FASE[i][2][E.papel],lado=()=>E.papel==='banco'?'B ':'P ',par=()=>esc(CASO.par());
const dia=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();},meiaNoite=()=>new Date().setHours(0,0,0,0);
const faseDe=k=>FASE.findIndex(f=>f[1]===k||f[2].deleg[0]===k||f[2].banco[0]===k);
/* caso a dois começado, em que agora é a vez da outra */
const naVez=h=>{const c=REDE.casos()[h];if(!c||c.fim)return 0;const p=HIST[h][E.papel][c.i];return p.esp&&!c.e[p.esp]?2:1;};
const pronto=(t,i)=>t==='aula'?!!(fs()[i]&&fs()[i].a):t==='solo'?!!(E.solos&&E.solos[meu(i)[0]]):t==='duo'?!!(E.fins&&E.fins[FASE[i][1]]):!!(fs()[i]&&fs()[i].f);
const nFeitos=i=>ORD.filter(t=>pronto(t,i)).length;
/* passos das fases que dá para fazer agora, na ordem. Se a vez é da outra, segue para o próximo */
const fila=()=>FASE.flatMap((f,i)=>ORD.filter(t=>!pronto(t,i)&&!(t==='duo'&&naVez(f[1])===2)).map(t=>[t,i]));
const faseAt=()=>{const f=fila()[0];if(f)return f[1];const r=FASE.findIndex((x,i)=>nFeitos(i)<4);return r;};
/* erros de outros dias primeiro; depois, o que já foi errado e está há uma semana sem aparecer */
const vence=()=>{const m=meiaNoite(),s=Date.now()-7*864e5,q=Object.keys(E.q).filter(i=>{const r=E.q[i];return BANCO[i]&&(r[2]?r[1]<r[0]&&r[3]<s:r[3]<m);});return q.sort((a,b)=>E.q[a][2]-E.q[b][2]||E.q[a][3]-E.q[b][3]);};
const id=p=>p[0]+(p[1]===undefined?'':p[1]);
const ok=p=>{const h=E.hj;return!!(h.ok[id(p)]||(p[0]==='rev'||p[0]==='livre'?h[p[0]]:p[0]==='dia'?ESTUDO.jaDia():pronto(...p)||(p[0]==='duo'&&naVez(FASE[p[1]][1])===2)));};
function monta(T){const v=E.hj&&E.hj.d===dia()?E.hj:null;E.hj=v||{d:dia(),ok:{},p:[]};const h=E.hj,ja=h.p.filter(ok),p=ja.slice(),tem=q=>p.some(x=>id(x)===id(q));h.T=T;let r=T-ja.reduce((a,x)=>a+MIN[x[0]],0);const poe=q=>{if(tem(q))return;p.push(q);r-=MIN[q[0]];};
 if(vence().length&&!h.rev)poe(['rev']);const fimD=T>=30&&!tem(['dia'])&&!ESTUDO.jaDia();if(fimD)r-=MIN.dia;const F=fila();for(const q of F){if(tem(q))continue;const novo=!p.some(x=>x[1]!==undefined);if(!novo&&r<MIN[q[0]]*.6)break;poe(q);}
 if(!F.length&&!p.some(x=>x[1]!==undefined))poe(['livre']);if(fimD)p.push(['dia']);h.p=p;guarda();}
function plano(){if(!E.hj||E.hj.d!==dia()||!Array.isArray(E.hj.p)||!E.hj.p.length)monta(E.hj&&[15,30,60].includes(E.hj.T)?E.hj.T:30);let m=0;for(const p of E.hj.p)if(!E.hj.ok[id(p)]&&ok(p)){E.hj.ok[id(p)]=1;m=1;}if(m)guarda();return E.hj;}
const feito=p=>!!E.hj.ok[id(p)];
/* título e explicação de cada passo */
function texto([t,i]){const M=i===undefined?null:meu(i),F=i===undefined?null:FASE[i];
 if(t==='rev')return['Revisar seus erros','O que você errou em outros dias. Até cinco questões.'];if(t==='dia')return['Caso do dia','Cinco questões das duas provas, iguais para vocês duas.'];if(t==='livre')return['Reforço: '+pior(),'As oito fases estão feitas. Hoje é a matéria que mais pesou.'];
 if(t==='aula')return['Aula curta: '+M[1],'Quatro ideias e três questões, para chegar pronta ao caso.'];if(t==='solo')return['Seu caso: '+SOLO[M[0]].t,SOLO[M[0]].sub];
 if(t==='duo'){const v=naVez(F[1]);return['Caso a dois: '+HIST[F[1]].t,v===2?`A sua parte está feita. Agora é a vez de ${CASO.par()}.`:HIST[F[1]].sub];}
 return['Fechar a fase '+(i+1),'Cinco questões das matérias da fase: '+M.slice(1).join(', ')+'.'];}
function pior(){const m={};for(const i in E.q)if(BANCO[i]&&i[0]===lado()[0]){const a=m[BANCO[i].mat]=m[BANCO[i].mat]||[0,0];a[0]++;if(!E.q[i][2])a[1]++;}const l=Object.keys(m).sort((a,b)=>m[b][1]/m[b][0]-m[a][1]/m[a][0]);return l[0]||meu(0)[1];}
/* ---------- fazer um passo ---------- */
function faz(p){if(CASO.rodando){aviso('Termine a conversa que está aberta.');return;}const[t,i]=p;fecha();const m={mais:()=>abre(),maisT:'Ver o plano de hoje'};
 if(t==='rev'){const l=vence().slice(0,5);if(!l.length){plano().rev=1;guarda();return abre();}return ESTUDO.serie(l,{...m,tit:'Revisão feita',fim:(a,n)=>{if(n){plano().rev=1;guarda();}}});}
 if(t==='dia')return ESTUDO.dia(m);if(t==='livre')return ESTUDO.serie(ESTUDO.escolhe(ESTUDO.dasMats([lado()+pior()]),8),{...m,tit:'Reforço feito',fim:(a,n)=>{if(n){plano().livre=1;guarda();}}});
 const M=meu(i),F=FASE[i],poe=(k,v)=>{fs()[i]={...fs()[i],[k]:v};guarda();};
 if(t==='aula')return ESTUDO.aula(M[1],()=>poe('a',Date.now()),m);if(t==='fecha')return ESTUDO.serie(ESTUDO.escolhe(ESTUDO.dasMats(M.slice(1).map(x=>lado()+x)),5),{...m,tit:`Fase ${i+1}: fechamento`,fim:(a,n)=>{if(n===5)poe('f',[a,n]);}});
 if(t==='solo'){if(E.solo&&E.solo.k===M[0])return $('#obj').click();return CASO.comecaSolo(M[0]);}
 const v=naVez(F[1]);if(!v)return CASO.comeca(F[1]);CASO.volta(F[1]);if(v===2)CASO.painel();else $('#obj').click();}
/* ---------- a tela ---------- */
let aba='hoje';function abre(a){if(S.trava)return;if(a)aba=a;const h=plano(),at=faseAt(),prox=h.p.find(p=>!feito(p)),n=h.p.filter(feito).length,falta=h.p.filter(p=>!feito(p)).reduce((s,p)=>s+MIN[p[0]],0);
 const abas=`<div class="ops habas" role="group" aria-label="O que ver"><button type="button" data-ab="hoje" aria-pressed="${aba==='hoje'}">Hoje</button><button type="button" data-ab="fases" aria-pressed="${aba==='fases'}">Fases</button></div>`;
 const linha=(p,k)=>{const x=texto(p),f=feito(p),v=prox===p;return`<li class="${f?'ok1':v?'vez1':''}"><i>${f?'✓':k+1}</i><span><b>${esc(x[0])}</b><small>${p[1]!==undefined&&p[0]!=='fecha'?'Fase '+(p[1]+1)+'. ':''}${esc(x[1])}</small></span><em>${f?'feito':MIN[p[0]]+' min'}</em>${f?'':`<button type="button" class="${v?'ouro':''}" data-fz="${k}">${v?'Começar':'Fazer este'}</button>`}</li>`;};
 const corpo=aba==='hoje'?`<p class="sub">${n===h.p.length?'O plano de hoje está completo. Amanhã aparece outro.':'Um passo por vez. Comece pelo que está em destaque.'}</p><div class="ebarra"><i style="width:${n/h.p.length*100}%"></i></div><p class="sub">${n} de ${h.p.length} ${h.p.length===1?'passo feito':'passos feitos'}${falta?`, faltam uns ${falta} minutos`:''}.</p>
  <h3>Quanto tempo você tem hoje?</h3><div class="ops" role="group" aria-label="Quanto tempo você tem hoje">${[[15,'15 min'],[30,'30 min'],[60,'1 hora']].map(([m,t])=>`<button type="button" data-tp="${m}" aria-pressed="${h.T===m}">${t}</button>`).join('')}</div>
  <ol class="hjp">${h.p.map(linha).join('')}</ol>${!prox&&fila().length?'<div class="ops"><button type="button" class="ouro" id="hmais">Quero mais um passo</button></div>':''}${REDE.junto?`<p class="sub"><b>${par()}</b> está online. Se quiserem, façam um relâmpago: seis itens, uma soma só.</p><div class="ops"><button type="button" id="hrel">Relâmpago a dois</button></div>`:''}`
 :`<p class="sub">Oito fases, na mesma ordem para vocês duas. Cada uma tem uma aula, um caso seu, um caso a dois e um fechamento. A ordem é uma sugestão: nada fica trancado.</p>${FASE.map((f,i)=>{const k=nFeitos(i);return`<details class="cad fase${k===4?' ok1':''}"${i===at?' open':''}><summary><i>${k===4?'✓':i+1}</i>${esc(f[0])} <span>${k} de 4${i===at&&k<4?', você está aqui':''}</span></summary><ol class="hjp">${ORD.map((t,j)=>{const p=[t,i],x=texto(p),fe=pronto(t,i),es=t==='duo'&&naVez(f[1])===2,nt=t==='fecha'&&fs()[i]&&fs()[i].f;return`<li class="${fe?'ok1':''}"><i>${fe?'✓':j+1}</i><span><b>${esc(x[0])}</b><small>${nt?`Você acertou ${nt[0]} de ${nt[1]}.`:t==='duo'&&fe?'Final de vocês: '+esc(E.fins[f[1]]):esc(x[1])}</small></span><button type="button" data-fp="${t}:${i}">${es?'Ver o que falta':fe?'Refazer':t==='duo'&&naVez(f[1])?'Continuar':'Começar'}</button></li>`;}).join('')}</ol></details>`;}).join('')}`;
 const y=!$('#folha').hidden&&$('#folha .cx')?1:0,f=abreFolha(`<h2>${icoSVG('estudo','#ffcf6b')}Hoje</h2>${abas}${corpo}`,'aj');const o=(q,g)=>$$(q,f).forEach(b=>b.onclick=()=>g(b));
 o('[data-ab]',b=>{abre(b.dataset.ab);$(`[data-ab=${aba}]`).focus();});o('[data-tp]',b=>{monta(+b.dataset.tp);abre();CASO.pinta();});o('[data-fz]',b=>faz(h.p[+b.dataset.fz]));o('#hrel',()=>{fecha();ALBUM.chama();});o('#hmais',()=>{h.p.push(fila()[0]);guarda();abre();CASO.pinta();});
 o('[data-fp]',b=>{const[t,i]=b.dataset.fp.split(':');if(t==='duo'&&pronto('duo',+i)&&!naVez(FASE[i][1])||t==='solo'&&pronto('solo',+i)){if(!b.dataset.c){b.dataset.c=1;b.textContent='Toque de novo para refazer';return;}}faz([t,+i]);});}
/* a linha no alto da cidade, quando não há caso em andamento */
function tira(){const h=plano(),p=h.p.find(q=>!feito(q));return p?`<small>Hoje, passo ${h.p.indexOf(p)+1} de ${h.p.length}</small><b>${esc(texto(p)[0])}</b>`:`<small>Hoje</small><b>Plano completo</b>`;}
/* avisa quando um passo termina e mostra o próximo. Também comemora a fase completa */
let t=0,visto=-1,quem='',fa=null;function vive(dt){t-=dt;if(t>0)return;t=1;if($('#hud').hidden)return;const h=plano(),n=h.p.filter(feito).length,fz=FASE.map((f,i)=>nFeitos(i)===4);if(quem!==E.quem+h.d){quem=E.quem+h.d;visto=n;fa=fz;CASO.pinta();return;}if(n===visto&&fz.every((x,i)=>x===fa[i]))return;if(S.trava||CASO.rodando||!$('#folha').hidden||!$('#cartao').hidden)return;
 const nova=fz.findIndex((x,i)=>x&&!fa[i]),mais=n>visto;visto=n;fa=fz;CASO.pinta();const p=h.p.find(q=>!feito(q)),bs=p?[['Começar',()=>faz(p)],['Depois',null]]:null;
 if(nova>=0){SOM.ef('certo');eu.userData.gesto={n:'palma',t:0,d:2.6};HUD.cartao(`<b>Fase ${nova+1} completa: ${esc(FASE[nova][0])}</b><span>${p?'O próximo passo de hoje é: '+esc(texto(p)[0])+'.':'O plano de hoje também terminou.'}</span>`,bs?0:7000,bs||undefined);}
 else if(mais)HUD.cartao(p?`<b>Passo feito: ${n} de ${h.p.length}</b><span>Agora: ${esc(texto(p)[0])}.</span>`:'<b>Plano de hoje completo</b><span>Bom trabalho. Amanhã aparece outro.</span>',bs?0:7000,bs||undefined);}
$('#bhoje').onclick=()=>abre('hoje');
return{abre,tira,vive,faseDe,fila,plano,faz,naVez,pronto,monta,faseAt,vence};})();
{const v=CADA;window.CADA=dt=>{v(dt);HOJE.vive(dt);};}
