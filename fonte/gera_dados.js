/* Junta as questões inéditas dos dois jogos em dados.js. Rodar de novo quando os bancos de questões mudarem: node gera_dados.js */
const fs=require('fs'),path=require('path'),D=path.resolve(__dirname,'../..');global.window=global;const le=f=>(0,eval)(fs.readFileSync(f,'utf8'));
const P=D+'/Concurso-PCPE/plantao-24h/fonte/jogo/',B=D+'/Concurso-BB/palacio-ipe/fonte/historia/',Q={},G={};
const junta=(l,dir,ini)=>{global.QUESTOES={};global.GLOSSARIO={};ini.forEach(f=>le(dir+f));fs.readdirSync(dir).filter(f=>/^questoes.*\.js$/.test(f)).forEach(f=>le(dir+f));
 for(const i in QUESTOES){const q=QUESTOES[i];if(q.selo!=='treino')continue;/* só as criadas para treino: prova real nunca entra em página pública */const{quem,mural,top,...r}=q;Q[l+i]=r;}
 for(const k in GLOSSARIO)G[k.toLowerCase()]=G[k.toLowerCase()]||GLOSSARIO[k];};
junta('P',P,['elenco.js']);junta('B',B,['config-edital.js','personagens.js']);
fs.writeFileSync(__dirname+'/dados.js','/* gerado por gera_dados.js */\nwindow.BANCO='+JSON.stringify(Q)+';\nwindow.GLOS='+JSON.stringify(G)+';\n');
const m={};for(const i in Q){const k=i[0]+' '+Q[i].mat;m[k]=(m[k]||0)+1;}console.log(m,Object.keys(Q).length,Object.keys(G).length);
const falta=new Set();JSON.stringify(Q).replace(/\[\[([^\]|]+)/g,(a,b)=>{if(!G[b.toLowerCase()])falta.add(b);});console.log('sem glossário:',[...falta]);console.log('com palavras de contexto:',Object.keys(Q).filter(i=>/\{/.test(Q[i].e)).length);
