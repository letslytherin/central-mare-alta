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
const st=()=>E.sala,par=()=>st()&&st().par&&st().par.n||'',agora=()=>Date.now(),num=(v,a,b)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):null;
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:global.stun.twilio.com:3478'}]};
let ativo=false,peer=null,conn=null,pend=null,tPend=0,relogio=0,vivo=0,lig='fora',refaz=0,vaga=1,cheias=0,F={},ponte=null,so=0;
/* oito segundos sem ligação direta: abre o caminho reserva, sem parar de esperar pelo direto */
function reserva(){if(ponte&&(ponte.vaga!==vaga||ponte.cod!==st().cod)){ponte.fecha();ponte=null;}if(ponte||conn||!so||agora()-so<8000||!window.crypto||!crypto.subtle)return;ponte=PONTE.abre(st().cod,vaga,c=>{if(ativo&&!conn)usa(c);else if(conn&&!conn.ponte)c.close();else usa(c);});}
function semPonte(av){if(ponte){ponte.fecha(av);ponte=null;}}
const id=v=>'cbp-'+st().cod.toLowerCase()+'-'+v;
function muda(l){if(lig===l)return;const era=lig;lig=l;F.lig&&F.lig(l,era);}
function carrega(){return window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';s.integrity='sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR';s.crossOrigin='anonymous';s.onload=()=>window.Peer?ok():no();s.onerror=()=>{s.remove();no();};document.head.appendChild(s);});}
function conecta(){if(ativo||!st()||!E.online)return;ativo=true;cheias=0;vaga=st().vaga||1;muda('entrando');clearInterval(relogio);relogio=setInterval(pulso,3000);liga();}
/* cada sala tem dois lugares. Quem chega pega o que estiver vazio; o lugar 2 é sempre quem chama, para nunca haver duas ligações cruzadas */
async function liga(){refaz=0;try{await carrega();}catch(e){if(ativo){muda('sem');refaz=agora()+9000;}return;}if(!ativo||peer||!st())return;const v=vaga,p=peer=new window.Peer(id(v),{debug:0,config:ICE});
 p.on('open',()=>{if(p!==peer)return;cheias=0;st().vaga=v;guarda();if(!conn)muda('esperando');so=so||agora();disca();});
 p.on('connection',c=>{if(p===peer&&v===1&&c.peer===id(2))usa(c);else c.close();});
 p.on('disconnected',()=>setTimeout(()=>{if(p===peer&&!p.destroyed&&p.disconnected)try{p.reconnect();}catch(e){}},2500));
 p.on('error',e=>{if(p!==peer)return;if(e.type==='peer-unavailable'){pend=null;return;}if(e.type==='webrtc')return;if(!conn||p.destroyed){derruba();if(e.type==='unavailable-id'){vaga=3-v;cheias++;if(cheias>7)muda('cheia');refaz=agora()+(cheias%2?250:4000);if(cheias%2)setTimeout(()=>ativo&&!peer&&liga(),300);}else{muda('sem');refaz=agora()+5000;}}});}
function derruba(){const p=peer,c=conn;peer=conn=pend=null;try{c&&c.close();}catch(e){}try{p&&p.destroy();}catch(e){}}
function disca(){if(vaga!==2||conn||!peer||!peer.open||(pend&&agora()-tPend<12000))return;try{pend&&pend.close();}catch(e){}pend=peer.connect(id(1),{reliable:true});tPend=agora();if(pend)usa(pend);}
function usa(c){c.on('open',()=>{if(!ativo)return c.close();const v=conn;conn=c;pend=null;vivo=agora();if(v&&v!==c)try{v.close();}catch(e){}if(!c.ponte){semPonte();so=0;}manda(ola(1));muda('junto');});c.on('data',m=>{if(c===conn){vivo=agora();try{recebe(m);}catch(e){if(TESTE)console.error(e);}}});c.on('close',()=>{if(c===conn){conn=null;so=agora();if(ativo)muda('esperando');}else if(c===pend)pend=null;});c.on('error',()=>{if(c===pend)pend=null;});}
function pulso(){if(!ativo)return;if(!st())return para();if(conn){if(agora()-vivo>16000){const c=conn;conn=null;so=agora();try{c.close();}catch(e){}muda('esperando');}else manda({t:'p'});}else if(!peer){if(refaz&&agora()>refaz)liga();}else{disca();reserva();}}
function manda(m){if(conn&&conn.open)try{conn.send(m);return true;}catch(e){}return false;}
function para(){if(!ativo&&!peer)return;ativo=false;so=0;clearInterval(relogio);semPonte(1);derruba();muda('fora');}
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
const codigo=()=>'CASO'+VER+'.'+b64([st().cod,caso().p,E.nome,caso().r,minhas(caso()),caso().k]);
function lerCodigo(t){const m=/CASO(\d)\.([\w-]{8,900})/.exec(String(t||'').slice(0,3000));if(!m)return 'Não achei um código de caso nesse texto. Ele começa com CASO1.';if(+m[1]!==VER)return 'Esse código é de outra versão do jogo.';let a;try{a=un64(m[2]);}catch(e){return 'O código veio cortado. Copie a mensagem inteira.';}
 if(!Array.isArray(a)||!codOk(limpaCod(a[0]))||!LADO[a[1]])return 'O código veio cortado. Copie a mensagem inteira.';const c=limpaCod(a[0]);if(!st())cria(c);if(st().cod!==c)return 'Esse código é da sala '+c+', e você está na '+st().cod+'.';
 const c_=tem(HIST,a[5])&&casos()[a[5]];if(!c_)return tem(HIST,a[5])?'Esse código é do caso “'+HIST[a[5]].t+'”. Comece o seu lado dele e cole o código de novo.':'O código veio cortado. Copie a mensagem inteira.';if(a[1]===c_.p)return 'Esse código é do mesmo lado que o seu. Cole o que a outra pessoa mandou.';if((a[3]|0)!==c_.r)return 'Esse código é de outra vez que vocês jogaram o caso.';
 const n=limpaNome(a[2]);if(n&&!par())st().par={n,p:a[1],ap:VPADRAO()};const k=junta(a[5],a[3]|0,a[4]);guarda();F.par();return k?'':'Esse código não trouxe novidade. Peça um novo quando a outra pessoa avançar.';}
function cria(c){E.sala={cod:c||novoCod(),par:null,rec:[],casos:{},at:'',alb:{},vaga:c?2:1};guarda();}
const link=()=>(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)||location.protocol!=='https:'?location.href.split(/[?#]/)[0]:location.origin+location.pathname)+'#sala='+st().cod;
const convite=(()=>{const h=new URLSearchParams(location.hash.slice(1)),c=limpaCod(h.get('sala'));if(!codOk(c))return null;const r={sala:c,caso:h.get('caso')||''};try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}return r;})();
return{F,st,par,caso,casos,conecta,para,manda,ola,anota,entrega,codigo,lerCodigo,cria,link,convite,limpaCod,codOk,limpaNome,corta,LADO,boa,ESQ,derruba,get lig(){return lig;},get indireto(){return !!(conn&&conn.ponte);},get junto(){return lig==='junto';},get vaga(){return vaga;}};})();
