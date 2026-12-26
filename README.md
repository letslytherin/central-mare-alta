# Central Bancária e de Policiamento

Jogo de estudo em 3D para duas pessoas. Uma trabalha na delegacia, a outra no banco, e as duas dividem a mesma cidade.

**Tudo é inventado:** a cidade, o banco, a delegacia, as pessoas e os casos. O “Banco Central da Maré Alta” não é o Banco Central do Brasil, que não atende clientes. O jogo não tem ligação com nenhum órgão público, banco ou banca de concurso.

## O que tem

- Hoje: o que fazer em cada dia, na ordem, conforme o tempo (15 min, 30 min ou 1 hora). Oito fases, cada uma com aula curta, caso individual, caso a dois e fechamento. Nada fica trancado.
- 8 casos a dois: cada pessoa cuida de um lado, e o que uma decide aparece na história da outra. O final é o mesmo para as duas. Em quatro deles há a cena das duas metades: cada pessoa vê uma parte da informação e pede a outra.
- 16 casos individuais, 8 para cada personagem, com três paradas e quatro questões.
- Quase 800 questões **criadas para treino**, com explicação de cada alternativa. Nenhuma é apresentada como questão de prova real.
- Certo ou errado, caderno de erros, aula curta e caso do dia.
- Sala de Estudos com relógio de foco em comum, conversa, gestos, relâmpago a dois e álbum da dupla.
- Personagens com muitas opções de visual.

## Como as duas se conectam

Uma manda o link e a outra abre. Não há código para digitar: o link fica guardado no aparelho e, nas próximas vezes, basta abrir o jogo. Trocar de link não apaga conversa nem casos. Não há conta nem servidor do jogo. O PeerJS ajuda um aparelho a encontrar o outro, e a conversa segue direto entre eles. Se a ligação direta não funcionar em oito segundos, as mensagens passam embaralhadas (AES-GCM, com chave feita a partir do final do link) por dois servidores públicos de mensagens, `broker.emqx.io` e `broker.hivemq.com`. Quem tiver o link consegue entrar: mande só para quem vai jogar. Se ele vazar, há um botão para trocar.

A outra pessoa vê a personagem, o lugar, as mensagens, os gestos, a letra marcada nas questões respondidas em dupla, a soma do relâmpago e as decisões do caso a dois. Caderno de erros e progresso ficam no aparelho.

## Fontes

Leis no site do Planalto, súmulas do Superior Tribunal de Justiça e páginas do Banco Central, conferidas em dezembro de 2026. O endereço aparece na explicação das questões. A lei muda: confira o texto oficial antes da prova.

## Montar

Os arquivos ficam em `fonte/`. Depois de alterar, rode `python -X utf8 monta.py` dentro da pasta: ele confere o glossário e gera o `index.html`. A letra Saira Semi Condensed usa a licença SIL OFL; three.js e PeerJS usam a licença MIT.
