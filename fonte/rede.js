/* Conexão direta entre dois aparelhos (WebRTC; o PeerJS só ajuda um a achar o outro). Sem conta e sem servidor nosso.
   Passa por aqui: nome, aparência, onde a pessoa está, mensagens, gestos, o relógio de foco e as decisões do caso a dois.
   Acertos, erros e progresso nunca saem do aparelho. Tudo o que chega é conferido antes de usar. */
const REDE=(()=>{'use strict';
const VER=1,LETRAS='ABCDEFGHJKMNPQRSTUVWXYZ23456789',limpaCod=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6),codOk=c=>c.length===6&&[...c].every(x=>LETRAS.includes(x));
const limpaNome=n=>String(n||'').normalize('NFC').replace(/[^\p{L}\p{N} .\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,18),corta=(x,n)=>String(typeof x==='string'?x:'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,n);
const novoCod=()=>{const a=new Uint32Array(6);crypto.getRandomValues(a);return[...a].map(x=>LETRAS[x%LETRAS.length]).join('');};
/* decisões do caso: só estas existem */
const ESQ={lig:{b1:{med:['ok','x'],gesto:['empurrao','fico']},d1:{ped:['ok','x'],gesto:['liga','cafe']},b2:{sig:['ok','x'],gesto:['malote','bilhete']},d2:{prova:['ok','x'],gesto:['visita','carta']}}};
/* nos casos em roteiro, as decisões possíveis saem do próprio roteiro */
const tem=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);for(const h in HIST){if(ESQ[h])continue;const q=ESQ[h]={};for(const l of['banco','deleg'])for(const s of HIST[h][l]){if(!s.ent)continue;const d=q[s.ent]={};if(s.fim)d.voto=HIST[h].voto[1].map(o=>o[0]);else for(const x of s.r){if(x[0]==='q'&&x[2])d[x[2]]=['ok','x'];if(x[0]==='op'&&x[3])d[x[3]]=x[2].map(o=>o[0]);}}}
const boa=(h,k,d)=>{const e=tem(ESQ,h)&&tem(ESQ[h],k)&&ESQ[h][k];if(!e||!d||typeof d!=='object')return null;const r={};for(const c in e){if(!e[c].includes(d[c]))return null;r[c]=d[c];}return r;};
/* o link da dupla vale para o aparelho inteiro, e não para uma personagem só. c é a sala; ant é a sala de antes, até as duas se acharem */
const CHL=CHAVE+'-link';let L={c:'',ant:''},uso='';try{const d=JSON.parse(localStorage.getItem(CHL)||'null');if(d&&codOk(limpaCod(d.c)))L={c:d.c,ant:codOk(limpaCod(d.ant))?d.ant:'',v:d.v?1:0};}catch(e){}
const salvaL=()=>{try{localStorage.setItem(CHL,JSON.stringify(L));}catch(e){}},cod=()=>uso||L.c;
/* quem já jogava antes tem a sala guardada na personagem */
function herda(){if(!L.c&&E.sala&&codOk(limpaCod(E.sala.cod))){L.c=limpaCod(E.sala.cod);salvaL();}}
/* deixa a personagem de agora na sala do aparelho. Conversa, casos e álbum continuam: a dupla é sempre a mesma */
function acerta(){herda();if(!L.c||!E.quem)return;if(!E.sala)E.sala={cod:L.c,par:null,rec:[],casos:{},at:'',alb:{}};else if(E.sala.cod!==L.c)E.sala.cod=L.c;if(E.sala.par&&E.sala.par.p===E.papel)E.sala.par=null;guarda();}
/* passa para a sala de um link. A anterior fica lembrada, para o caso de cada uma ter aberto o link da outra */
function entra(c,esquece){herda();if(c===L.c){acerta();return false;}para();L={c,ant:esquece?'':L.c,v:esquece?0:1};uso='';salvaL();acerta();return true;}
const st=()=>E.sala,par=()=>st()&&st().par&&st().par.n||'',agora=()=>Date.now(),num=(v,a,b)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):null;
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:global.stun.twilio.com:3478'}]};
let ativo=false,peer=null,conn=null,pend=null,tPend=0,relogio=0,vivo=0,lig='fora',refaz=0,vaga=1,cheias=0,presa=0,F={},ponte=null,so=0;
/* oito segundos sem ligação direta: abre o caminho reserva, sem parar de esperar pelo direto */
function reserva(){if(ponte&&(ponte.vaga!==vaga||ponte.cod!==cod())){ponte.fecha();ponte=null;}if(ponte||conn||!so||agora()-so<8000||!window.crypto||!crypto.subtle)return;ponte=PONTE.abre(cod(),vaga,c=>{if(ativo&&!conn)usa(c);else if(conn&&!conn.ponte)c.close();else usa(c);},()=>{if(ativo&&!conn&&F.igual)F.igual();});}
function semPonte(av){if(ponte){ponte.fecha(av);ponte=null;}}
const id=v=>'cbp-'+cod().toLowerCase()+'-'+v;
function muda(l){if(lig===l)return;const era=lig;lig=l;F.lig&&F.lig(l,era);}
function carrega(){return window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';s.integrity='sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR';s.crossOrigin='anonymous';s.onload=()=>window.Peer?ok():no();s.onerror=()=>{s.remove();no();};document.head.appendChild(s);});}
function conecta(){acerta();if(ativo||!st()||!E.online)return;ativo=true;cheias=presa=0;uso='';vaga=E.papel==='banco'?2:1;muda('entrando');clearInterval(relogio);relogio=setInterval(pulso,3000);liga();}
/* cada sala tem dois lugares: 1 é da delegacia, 2 é do banco. O 2 é sempre quem chama, para nunca haver duas ligações cruzadas */
async function liga(){refaz=0;try{await carrega();}catch(e){if(ativo){muda('sem');so=so||agora();refaz=agora()+9000;}return;}if(!ativo||peer||!st())return;const v=vaga,p=peer=new window.Peer(id(v),{debug:0,config:ICE});
 p.on('open',()=>{if(p!==peer)return;cheias=presa=0;if(!conn)muda('esperando');so=so||agora();disca();});
 p.on('connection',c=>{if(p===peer&&v===1&&c.peer===id(2))usa(c);else c.close();});
 p.on('disconnected',()=>setTimeout(()=>{if(p===peer&&!p.destroyed&&p.disconnected)try{p.reconnect();}catch(e){}},2500));
 p.on('error',e=>{if(p!==peer)return;if(e.type==='peer-unavailable'){pend=null;return;}if(e.type==='webrtc')return;if(!conn||p.destroyed){const c=conn&&conn.ponte?conn:null;if(c)conn=null;derruba();conn=c;so=so||agora();if(e.type==='unavailable-id'){/* o lugar pode ser meu, de um segundo atrás: insiste por mais de um minuto antes de reclamar */cheias++;presa=presa||agora();const w=cheias<5?700:4000;refaz=agora()+w;setTimeout(()=>ativo&&!peer&&!conn&&liga(),w);if(!c&&agora()-presa>75000)muda('cheia');}else{if(!c)muda('sem');refaz=agora()+5000;}}});}
function derruba(){const p=peer,c=conn;peer=conn=pend=null;try{c&&c.close();}catch(e){}try{p&&p.destroy();}catch(e){}}
function disca(){if(vaga!==2||conn||!peer||!peer.open||(pend&&agora()-tPend<7000))return;try{pend&&pend.close();}catch(e){}pend=peer.connect(id(1),{reliable:true});tPend=agora();if(pend)usa(pend);}
function usa(c){c.on('open',()=>{if(!ativo)return c.close();const v=conn;conn=c;pend=null;vivo=agora();if(v&&v!==c)try{v.close();}catch(e){}if(!c.ponte){semPonte();so=0;}if(L.ant||uso){L={c:cod(),ant:''};uso='';salvaL();acerta();}manda(ola(1));muda('junto');});c.on('data',m=>{if(c===conn){vivo=agora();try{recebe(m);}catch(e){if(TESTE)console.error(e);}}});c.on('close',()=>{if(c===conn){conn=null;so=agora();if(ativo)muda('esperando');}else if(c===pend)pend=null;});c.on('error',()=>{if(c===pend)pend=null;});}
function pulso(){if(!ativo)return;if(!st())return para();if(conn){if(agora()-vivo>16000){const c=conn;conn=null;so=agora();try{c.close();}catch(e){}muda('esperando');}else manda({t:'p'});}else{if(L.ant){const c=[L.c,L.ant].sort()[Math.floor(agora()/40000)%2];if(c!==cod()){semPonte();derruba();uso=c;so=presa=cheias=0;liga();return;}}if(!peer){if(refaz&&agora()>refaz)liga();}else disca();reserva();}}
function manda(m){if(conn&&conn.open)try{conn.send(m);return true;}catch(e){}return false;}
function para(){if(!ativo&&!peer)return;ativo=false;so=0;clearInterval(relogio);semPonte(1);derruba();uso='';muda('fora');}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ativo){tPend=0;pulso();}});addEventListener('pagehide',()=>{if(ativo){semPonte(1);derruba();refaz=1;}});addEventListener('pageshow',e=>{if(e.persisted&&ativo)pulso();});
/* ---------- o que é meu ---------- */
const LADO={deleg:'d',banco:'b'},casos=()=>st()&&(st().casos=st().casos||{})||{},caso=()=>st()&&casos()[st().at]||null;
const minhas=c=>{const e={};for(const k in c.e)if(k[0]===LADO[c.p]&&!(c.auto||[]).includes(k))e[k]=c.e[k];return e;};
const ola=q=>({t:'ola',v:VER,q:q?1:0,n:E.nome,p:E.papel,a:ITENS.map(i=>E.ap[i[0]]),cs:Object.values(casos()).map(c=>[c.k,c.r,minhas(c)]),foco:F.foco?F.foco():null});
/* ---------- o que chega ---------- */
let uRec=0,uCard=0;
function recebe(m){const s=st();if(!s||!m||typeof m!=='object')return;const freia=()=>{if(agora()-uCard<1500)return true;uCard=agora();return false;};
 if(m.t==='m'){const x=num(m.x,LIM[0],LIM[2]),z=num(m.z,LIM[1],LIM[3]),g=num(m.g,-20,20),v=num(m.v,0,7);if(x===null||z===null||g===null||v===null)return;F.pos({x,z,g,v,s:typeof m.s==='string'?m.s.slice(0,8):''});}
 else if(m.t==='ola'){if(m.v!==VER){F.versao();return;}const n=limpaNome(m.n)||'Visita',a={};ITENS.forEach((i,k)=>a[i[0]]=Array.isArray(m.a)?m.a[k]:0);const cr={};(Array.isArray(m.cs)?m.cs.slice(0,12):[]).forEach(c=>{if(Array.isArray(c)&&tem(HIST,c[0])&&num(c[1],1,999))cr[c[0]]=c[1]|0;});const novo=!s.par;s.par={n,p:LADO[m.p]?m.p:'',ap:limpaVisual(a),cr};guarda();F.par();
  (Array.isArray(m.cs)?m.cs.slice(0,12):[]).forEach(c=>{if(Array.isArray(c))junta(c[0],c[1]|0,c[2]);});s.vi=s.vi||{};for(const k in cr)if(cr[k]>(s.vi[k]||0)){s.vi[k]=cr[k];const c=casos()[k];if((!c||c.r<cr[k])&&F.rodada)F.rodada(k,!!c);}guarda();if(m.foco)F.chegaFoco(m.foco);if(m.q)manda(ola());
  (s.rec||[]).forEach(r=>{if(r[3]&&manda({t:'rec',x:r[1]}))r[3]=0;});guarda();F.rec&&F.rec();}
 else if(m.t==='rec'){const t=corta(m.x,140);if(!t||agora()-uRec<120)return;uRec=agora();anota(1,t);F.recado(t);}
 else if(m.t==='g'){if(['oi','palma','joia','danca','toca'].includes(m.n))F.gesto(m.n);}
 else if(m.t==='vem'){if(!freia())F.vem();}
 else if(m.t==='q'){if(typeof m.id==='string'&&Object.prototype.hasOwnProperty.call(BANCO,m.id)&&!freia())F.questao(m.id);}
 else if(m.t==='qr'){const i=num(m.i,0,4);if(typeof m.id==='string'&&Object.prototype.hasOwnProperty.call(BANCO,m.id)&&i!==null)F.resposta(m.id,i|0);}
 else if(m.t==='foco')F.chegaFoco(m);
 else if(m.t==='ent')junta(m.c,m.r|0,{[m.k]:m.d});
 else if(m.t==='rel'){const l=Array.isArray(m.l)?m.l.slice(0,8).filter(x=>Array.isArray(x)&&tem(BANCO,x[0])&&num(x[1],0,4)!==null).map(x=>[x[0],x[1]|0]):[];if(l.length===6&&num(m.s,1,1e9)&&!freia())F.rel(m.s|0,l);}
 else if(m.t==='relf'){const a=num(m.ac,0,6);if(a!==null&&num(m.s,1,1e9))F.relf(m.s|0,a|0);}
 else if(m.t==='ajuda'){const t=corta(m.tema,90),d=corta(m.dica,260);if(t&&d&&!freia())F.ajuda(m.n|0,t,d);}
 else if(m.t==='pista')F.pista(m.n|0);
 else if(m.t==='met'){if(typeof m.k==='string'&&tem(METADE,m.k)&&!freia())F.met(m.k);}
 else if(m.t==='metr'){if(typeof m.k==='string'&&tem(METADE,m.k))F.metr(m.k);}}
/* junta as decisões da outra pessoa. Só entra o que é do lado dela, no mesmo caso e na mesma rodada */
function junta(h,r,e){const c=tem(casos(),h)&&casos()[h];if(!c||!e||typeof e!=='object'||r!==c.r)return 0;const n=[];for(const k in ESQ[h])if(k[0]!==LADO[c.p]&&!c.e[k]&&tem(e,k)){const d=boa(h,k,e[k]);if(d){c.e[k]=d;n.push(k);}}if(n.length){guarda();F.andou&&F.andou(h,n);}return n.length;}
function anota(eu,t,pend_){const s=st();s.rec=(s.rec||[]).concat([[eu,t,agora(),pend_?1:0]]).slice(-60);guarda();}
function entrega(k,d){const c=caso(),b=boa(c.k,k,d);if(!b)throw Error('entrega '+k);c.e[k]=b;guarda();manda({t:'ent',c:c.k,r:c.r,k,d:b});}
/* ---------- código do caso: as mesmas decisões, em texto, para mandar por mensagem ---------- */
const b64=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un64=t=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
let novoC='';const CORT='A mensagem veio cortada. Copie inteira.',LADOM='Essa mensagem é do seu próprio lado. Use a que a outra pessoa mandou.';
/* o que chegou por mensagem antes de eu começar o caso */
const aplica=h=>{const s=st(),x=s&&s.px&&tem(s.px,h)&&s.px[h];if(!x)return;delete s.px[h];guarda();junta(h,x[0],x[1]);};
const codigo=()=>'CASO'+VER+'.'+b64([L.c,caso().p,E.nome,caso().r,minhas(caso()),caso().k]);
function lerCodigo(t){const m=/CASO(\d)\.([\w-]{8,900})/.exec(String(t||'').slice(0,3000));if(!m)return 'Não achei a parte do caso nesse texto. Copie a mensagem inteira.';if(+m[1]!==VER)return 'Essa mensagem é de outra versão do jogo.';let a;try{a=un64(m[2]);}catch(e){return CORT;}
 if(!Array.isArray(a)||!codOk(limpaCod(a[0]))||!LADO[a[1]])return CORT;if(!tem(HIST,a[5])||num(a[3],1,999)===null)return CORT;if(a[1]===E.papel)return LADOM;entra(limpaCod(a[0]));const h=a[5],r=a[3]|0,c_=casos()[h];if(c_&&r<c_.r)return 'Essa mensagem é de outra vez que vocês jogaram o caso.';
 if(!c_||r>c_.r){/* ainda não comecei esta rodada: guarda e entrega quando eu começar */const s=st();if(!s.par)s.par={n:limpaNome(a[2])||'Visita',p:a[1],ap:VPADRAO()};s.par.cr={...s.par.cr,[h]:r};s.px={...s.px,[h]:[r,a[4]]};guarda();F.par();novoC=h;return '';}novoC='';
 const n=limpaNome(a[2]);if(n&&!par())st().par={n,p:a[1],ap:VPADRAO()};const k=junta(a[5],a[3]|0,a[4]);guarda();F.par();return k?'':'Essa mensagem não trouxe novidade. Peça outra quando a outra pessoa avançar.';}
/* a sala nasce na primeira vez que precisa. novo troca o link sem apagar nada */
function cria(c){herda();if(c||!L.c)entra(c||novoCod(),1);else acerta();}
const novo=()=>{entra(novoCod(),1);conecta();};
const link=()=>(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)||location.protocol!=='https:'?location.href.split(/[?#]/)[0]:location.origin+location.pathname)+'#sala='+L.c;
/* o link pode vir no endereço, colado inteiro ou só com as seis letras do fim */
const doTexto=t=>{t=String(t||'').trim().slice(0,3000);const m=/sala=([A-Za-z0-9]{6})(?![A-Za-z0-9])/.exec(t),c=limpaCod(m?m[1]:/^[A-Za-z0-9 \-]{6,9}$/.test(t)?t:'');return codOk(c)?{sala:c,caso:(/CASO\d\.[\w-]+/.exec(t)||[''])[0]}:null;};
let convite=null;function leConvite(){const c=doTexto(decodeURIComponent(location.hash.slice(1).replace(/%(?![0-9a-f]{2})/gi,'')));if(!c)return false;convite=c;/* guarda já: se a página recarregar antes de escolher o nome, o link não se perde */c.mudou=entra(c.sala);try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}return true;}leConvite();
/* se o jogo já está aberto, o navegador só troca o fim do endereço, sem recarregar */
addEventListener('hashchange',()=>{if(leConvite()&&F.convite)F.convite();});
return{F,st,par,caso,casos,conecta,para,manda,ola,anota,entrega,codigo,lerCodigo,aplica,cria,entra,novo,link,doTexto,get convite(){return convite;},set convite(c){convite=c;},get novoC(){return novoC;},get veio(){return !!L.v;},limpaCod,codOk,limpaNome,corta,LADO,boa,ESQ,derruba,get lig(){return lig;},get indireto(){return !!(conn&&conn.ponte);},get junto(){return lig==='junto';},get vaga(){return vaga;}};})();
