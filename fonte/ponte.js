/* Caminho reserva. Quando a ligação direta não fecha (4G ou rede da empresa), as mensagens passam por dois servidores públicos de recados.
   Vão sempre embaralhadas (AES-GCM), com chave tirada do código da sala: quem cuida do servidor não consegue ler. */
const PONTE=(()=>{const SRV=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],enc=new TextEncoder(),dec=new TextDecoder();
const tex=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b];},pac=(t,...p)=>{let n=0;p.forEach(q=>n+=q.length);const l=[];let k=n;do{let b=k%128;k=k>>7;if(k)b|=128;l.push(b);}while(k);const r=new Uint8Array(1+l.length+n);r[0]=t;r.set(l,1);let o=1+l.length;p.forEach(q=>{r.set(q,o);o+=q.length;});return r;};
const chaves={};async function chave(cod){if(chaves[cod])return chaves[cod];const m=await crypto.subtle.importKey('raw',enc.encode(cod),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('central-mare-alta/1'),iterations:210000},m,384));
 return chaves[cod]={t:'cma/'+[...b.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join(''),k:await crypto.subtle.importKey('raw',b.slice(16),'AES-GCM',false,['encrypt','decrypt'])};}
/* abre a ponte. nova(c) recebe um objeto com o mesmo jeito da ligação direta: open, send, close, on */
function abre(cod,vaga,nova){let fim=false,K=null,ws=[],ses=crypto.getRandomValues(new Uint32Array(2)).join('-'),n=0,fila=Promise.resolve(),c=null,delas='',vista={},ultM=null,tm=0,tentou=0;
 const envia=(o)=>{const q=JSON.stringify({s:ses,v:vaga,n:++n,o});fila=fila.then(async()=>{if(!K||fim)return;const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},K.k,enc.encode(q))),P=pac(48,tex(K.t),iv,d);ws.forEach(w=>{if(w.pronto&&w.readyState===1)w.send(P);});}).catch(()=>{});};
 const cria=()=>{const ev={open:[],data:[],close:[],error:[]},x={open:true,ponte:true,on(e,f){(ev[e]=ev[e]||[]).push(f);},da(e,a){(ev[e]||[]).slice().forEach(f=>f(a));},send(m){if(m&&m.t==='m'){ultM=m;if(!tm)tm=setTimeout(()=>{tm=0;if(ultM&&c===x)envia(ultM);ultM=null;},300);return;}envia(m);},close(){if(!x.open)return;x.open=false;if(c===x)c=null;x.da('close');}};return x;};
 async function chega(d){if(fim||d.length<30)return;let q;try{q=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},K.k,d.slice(12))));}catch(e){return;}if(fim||!q||q.s===ses||q.v===vaga)return;const u=vista[q.s]||0;if(!(q.n>u))return;vista[q.s]=q.n;
  if(!c||q.s!==delas){if(q.o&&q.o.t==='tchau')return;const v=c;delas=q.s;c=cria();if(v){v.open=false;}const meu=c;envia({t:'aqui'});nova(meu);meu.da('open');}
  if(q.o&&q.o.t==='tchau'){c&&c.close();return;}if(c&&q.o)c.da('data',q.o);}
 function liga(u){if(fim)return;let w;try{w=new WebSocket(u,'mqtt');}catch(e){return;}w.binaryType='arraybuffer';ws.push(w);let buf=new Uint8Array(0);
  w.onopen=()=>w.send(pac(16,tex('MQTT'),[4,2,0,60],tex('cma'+crypto.getRandomValues(new Uint32Array(2)).join(''))));
  w.onmessage=e=>{const a=new Uint8Array(e.data),j=new Uint8Array(buf.length+a.length);j.set(buf);j.set(a,buf.length);buf=j;for(;;){if(buf.length<2)return;let l=0,m=1,i=1,b;do{if(i>=buf.length)return;b=buf[i++];l+=(b&127)*m;m*=128;}while(b&128&&i<5);if(l>20000){w.close();return;}if(buf.length<i+l)return;const t=buf[0]>>4,p=buf.slice(i,i+l);buf=buf.slice(i+l);if(t===2){if(p[1]===0)w.send(pac(130,[0,1],tex(K.t),[0]));else w.close();}else if(t===9){w.pronto=1;envia({t:'aqui'});}else if(t===3){const k=(p[0]<<8)+p[1];chega(p.slice(2+k));}}};
  w.onclose=()=>{const i=ws.indexOf(w);if(i>=0)ws.splice(i,1);if(!fim)setTimeout(()=>liga(u),4000+Math.min(30000,++tentou*1500));};w.onerror=()=>{};}
 const ping=setInterval(()=>{ws.forEach(w=>w.pronto&&w.readyState===1&&w.send(new Uint8Array([192,0])));if(!c)envia({t:'aqui'});},25000);
 chave(cod).then(k=>{if(fim)return;K=k;SRV.forEach(liga);},()=>{});
 return{vaga,cod,fecha(avisa){if(fim)return;const g=()=>{fim=true;clearInterval(ping);clearTimeout(tm);ws.forEach(w=>{try{w.close();}catch(e){}});};if(avisa){envia({t:'tchau'});fila.then(g);}else g();const x=c;c=null;if(x)x.open=false;}};}
return{abre};})();
