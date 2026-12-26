"""Junta tudo em um arquivo só: python -X utf8 monta.py"""
import pathlib,re
A=pathlib.Path(__file__).parent;le=lambda n:(A/n).read_text(encoding='utf-8')
js='\n'.join(le(n) for n in ['base.js','cenario.js','moldes.js','gente.js','visual.js','quem.js','pecas.js','dentro.js','mundo.js','jogo.js','casos-questoes.js','casos-historias.js','casos-questoes2.js','casos-historias2.js','ponte.js','rede.js','som.js','estudo.js','social.js','album.js','caso-textos.js','caso.js','hoje.js','app.js','inicio.js']);dados=le('dados.js')
for j in (js,dados): assert '</script' not in j
CT=le('caso-textos.js')+le('casos-questoes.js')+le('casos-questoes2.js');g=set(re.findall(r'"([^"]+)":',dados.split('window.GLOS=')[1]))|set(k for c in CT.split('assign(GLOS')[1:] for k in re.findall(r"'([^']+)':'",c))|set(re.findall(r"\['([^']+)','[^']+'\]",''.join(le(n).split('for(const[k,v]of')[1] for n in ['casos-questoes.js','casos-questoes2.js'])));u=set(m.lower() for m in re.findall(r'\[\[([A-Za-zÀ-ú][^\]|"]+)',CT+le('caso.js')+le('casos-historias.js').split('*/',1)[1]));assert u<=g,u-g
assert not re.findall(r"\n\['[^\n]*\[\[[^\n]*'\],\d,",CT),'botao dentro de alternativa'
h=le('pagina.html')
for k,v in {'/*CSS*/':le('letras.css')+le('base.css')+le('questao.css')+le('vis.css')+le('central.css'),'/*TRES*/':le('three.min.js').replace('</script','<\\/script'),'/*DADOS*/':dados,'/*JOGO*/':js}.items(): h=h.replace(k,v,1)
s=A.parent/'index.html';s.write_text(h,encoding='utf-8',newline='\n');print(s,len(h.encode())//1024,'KB')
