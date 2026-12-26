/* Coisas feitas a dois: toca aqui, relâmpago e o álbum da dupla */
const ALBUM=(()=>{const F=REDE.F,n=()=>vcs();
const G=(d,c)=>`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="${c}"/><g fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
const FIG={
 c_lig:['O telhado de Dona Arlete','Fechem o caso “A ligação das nove e quarenta”.',G('<path d="M10 25 24 13l14 12M14 23v12h20V23M21 35v-7h6v7"/>','#d06a8c')],
 c_nota:['Quilo cento e vinte e seis','Fechem o caso “Cem reais e um balde de macaxeira”.',G('<path d="M12 22h24l-3 14H15zM16 22a8 8 0 0 1 16 0M20 27v5M28 27v5"/>','#5e8f4c')],
 c_vaga:['Carteira assinada','Fechem o caso “A vaga boa demais”.',G('<rect x="14" y="11" width="20" height="26" rx="2"/><path d="M19 18h10M19 23h10M19 31c3-4 4 3 10-1"/>','#c9832b')],
 c_emp:['Sanfona afinada','Fechem o caso “O empréstimo do sanfoneiro”.',G('<path d="M12 15h6v18h-6zM30 15h6v18h-6zM18 17l3 14 3-14 3 14 3-14"/>','#8a2f5c')],
 c_pix:['Toalha de piquenique','Fechem o caso “O Pix que caiu do céu”.',G('<circle cx="24" cy="24" r="12"/><circle cx="20.500" cy="20.500" r="1.300"/><circle cx="27.500" cy="20.500" r="1.300"/><circle cx="20.500" cy="27.500" r="1.300"/><circle cx="27.500" cy="27.500" r="1.300"/>','#3f8f8a')],
 c_car:['Gaveta vazia','Fechem o caso “O cartão na gaveta”.',G('<path d="M11 14h26v20H11zM11 24h26M21 19h6M21 29h6"/>','#6b4a8a')],
 c_bol:['Turma da noite','Fechem o caso “O boleto da formatura”.',G('<path d="M8 20l16-7 16 7-16 7zM15 23v8c5 4 13 4 18 0v-8M38 21v9"/>','#c2482f')],
 c_pad:['Sonho de sábado','Fechem o caso “A padaria sem tela”.',G('<path d="M11 27c0-8 6-12 13-12s13 4 13 12c0 5-4 7-13 7s-13-2-13-7zM18 20l3 5M24 18l2 6M30 20l2 5"/>','#b5762c')],
 metade:['Duas metades','Peçam e mandem uma metade num caso a dois.',G('<path d="M13 12h22v24H13zM24 12v5l3 3-6 4 6 4-3 3v5"/>','#2a6f80')],
 toca:['Toca aqui','Uma chama, a outra responde.',G('<path d="M17 35c-5-5-5-9-5-13l4 3V14l4-1v9l1-11h4v11l2-10 4 1-1 11 3-6 3 2c-2 8-4 13-9 16z"/>','#2a7f8c')],
 danca:['Pista cheia','Dancem ao mesmo tempo.',G('<path d="M19 34V14l15-3v19"/><circle cx="15.500" cy="34" r="3.500"/><circle cx="30.500" cy="30" r="3.500"/>','#7355a8')],
 mesa:['Mesa de estudo','Sentem as duas na Sala de Estudos.',G('<path d="M24 16c-4-3-8-3-12-3v20c4 0 8 0 12 3 4-3 8-3 12-3V13c-4 0-8 0-12 3zM24 16v20"/>','#3c6b5a')],
 foco:['Foco completo','Terminem um foco com as duas online.',G('<circle cx="24" cy="26" r="11"/><path d="M24 19v7l5 3M20 10h8"/>','#33506a')],
 rel:['Relâmpago','Terminem um relâmpago a dois.',G('<path d="M27 10 15 27h9l-3 12 13-18h-9z"/>','#d9a514')],
 coreto:['Plateia do coreto','Sentem as duas no coreto.',G('<path d="M11 21c4-7 8-9 13-10 5 1 9 3 13 10zM14 21v14M34 21v14M24 21v14M11 36h26"/>','#1d4aa8')],
 balanco:['Balanço','Usem os dois balanços do parque.',G('<path d="M12 36 17 12h14l5 24M21 12v16M28 12v16M19 28h11"/>','#e0672e')],
 volta:['Volta pela cidade','Estejam juntas em cinco lugares diferentes.',G('<path d="M24 37c-7-8-10-12-10-17a10 10 0 0 1 20 0c0 5-3 9-10 17z"/><circle cx="24" cy="20" r="3.500"/>','#a83232')]};
function ganha(k){E.alb=E.alb||{};if(!FIG[k]||E.alb[k])return;E.alb[k]=Date.now();guarda();setTimeout(()=>{SOM.ef('certo');HUD.cartao(`<b>Figurinha nova: ${esc(FIG[k][0])}</b><span>Está no álbum da dupla.</span>`,5000);},1200);}
function abre(){if(S.trava)return;const a=E.alb||{},t=Object.keys(FIG).filter(k=>a[k]).length;abreFolha(`<h2>${icoSVG('parque','#ffcf6b')}Álbum da dupla</h2><p class="sub">Só entra o que vocês fazem no jogo ao mesmo tempo ou no mesmo caso. ${t} de ${Object.keys(FIG).length}.</p><div class="alb">${Object.keys(FIG).map(k=>`<div class="${a[k]?'tem':''}">${FIG[k][2]}<b>${esc(FIG[k][0])}</b><small>${a[k]?new Date(a[k]).toLocaleDateString('pt-BR'):esc(FIG[k][1])}</small></div>`).join('')}</div>`,'aj');}
/* ---------- toca aqui ---------- */
let meu=0;const bate=()=>{meu=0;SOM.ef('certo');for(const p of[eu,ela])if(p)p.userData.gesto={n:'toca',t:0,d:1.8};ganha('toca');};
function toca(){if(!REDE.junto){aviso(`${n()} não está online agora.`);return;}meu=Date.now();if(ela&&!eu.userData.assento&&Math.hypot(ela.position.x-eu.position.x,ela.position.z-eu.position.z)<5)eu.rotation.y=Math.atan2(ela.position.x-eu.position.x,ela.position.z-eu.position.z);eu.userData.gesto={n:'toca',t:0,d:3};REDE.manda({t:'g',n:'toca'});}
function chegaToca(){if(meu&&Date.now()-meu<30000)return bate();SOM.ef('msg');HUD.cartao(`<b>${esc(n())} levantou a mão: toca aqui</b>`,0,[['Tocar',()=>{REDE.manda({t:'g',n:'toca'});bate();}],['Agora não',null]]);}
/* ---------- relâmpago: os mesmos seis itens nas duas telas ---------- */
let rod=null;/* {s, eu, ela} */
const curto=id=>{const Q=BANCO[id];return Q.e.length<300&&!Q.trad&&!Q.conta;};
function sorteia(){const ids=ESTUDO.comunsIds().filter(curto);return ESTUDO.escolhe(ids,6).map(id=>[id,ESTUDO.sorteiaAlt(id)]);}
async function joga(s,l){rod={s,eu:null,ela:rod&&rod.s===s?rod.ela:null};const r=await ESTUDO.itens(l,{tempo:45,semFim:1});if(!rod||rod.s!==s)return;if(r.n<l.length){REDE.manda({t:'relf',s,ac:0});rod=null;aviso('Você saiu do relâmpago.');return;}rod.eu=r.ac;REDE.manda({t:'relf',s,ac:r.ac});fecho();}
function fecho(){if(!rod||rod.eu===null)return;const p=rod.ela===null,sm=rod.eu+(rod.ela||0);if(!p){ganha('rel');SOM.ef('certo');}const f=abreFolha(`<h2>Relâmpago a dois</h2>${p?`<p class="sub">Você terminou. Falta ${esc(n())}. A soma aparece aqui.</p>`:`<p class="nota10"><b>${sm} de 12</b></p><p class="sub">${sm===12?'Doze de doze. Não sobrou nem um.':sm>8?'Uma dupla difícil de enganar.':'Os itens que você errou estão no seu caderno de erros.'}</p>`}<div class="ops">${p?'':'<button type="button" class="ouro" id="rmais">Outro relâmpago</button>'}<button type="button" id="rfim">Voltar à cidade</button></div>`,'aj');f.dataset.rel=1;if($('#rmais',f))$('#rmais',f).onclick=()=>{fecha();chama();};$('#rfim',f).onclick=fecha;if(!p)rod=null;}
function chama(){if(!REDE.junto){aviso(`${n()} precisa estar online para o relâmpago.`);return;}const s=1+Math.floor(Math.random()*9e8),l=sorteia();if(!REDE.manda({t:'rel',s,l})){aviso('O convite não saiu. Tente de novo.');return;}joga(s,l);}
F.rel=(s,l)=>{SOM.ef('msg');const abreR=()=>{if(S.trava){aviso('Termine o que está aberto. O convite continua aqui.');setTimeout(conv,4000);return;}joga(s,l);},conv=()=>HUD.cartao(`<b>${esc(n())} começou um relâmpago</b><span>Seis itens de certo ou errado, os mesmos para as duas. No fim aparece a soma da dupla.</span>`,0,[['Entrar',abreR],['Agora não',null]]);conv();};
F.relf=(s,ac)=>{if(!rod||rod.s!==s)return;rod.ela=ac;if(rod.eu!==null&&(!S.trava||!$('#folha').hidden)){if(!$('#folha').hidden)fecha();fecho();}};
/* ---------- o que as duas fazem no mesmo lugar ---------- */
let t=0;function vive(dt){t-=dt;if(t>0)return;t=1;if(!REDE.junto||!ela||!ela.visible)return;const a=eu.userData.assento||'',b=ela.userData.assento||'',q=(p,k)=>a.startsWith(p)&&b.startsWith(p)&&ganha(k);q('co','coreto');q('ba','balanco');if(/^e[sf]/.test(a)&&/^e[sf]/.test(b))ganha('mesa');const ga=eu.userData.gesto,gb=ela.userData.gesto;if(ga&&gb&&ga.n==='danca'&&gb.n==='danca')ganha('danca');
 if(!(E.alb&&E.alb.volta)&&S.lug&&Math.hypot(ela.position.x-eu.position.x,ela.position.z-eu.position.z)<9){const l=E.jt=E.jt||[];if(!l.includes(S.lug.id)&&lugarEm(ela.position.x,ela.position.z).id===S.lug.id){l.push(S.lug.id);guarda();if(l.length>=5)ganha('volta');}}}
return{ganha,abre,toca,chegaToca,chama,vive,FIG};})();
