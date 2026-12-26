/* As duas personagens do jogo. Cada uma tem o próprio progresso, guardado separado no aparelho. */
const QUEM={leticia:{nome:'Leticia',papel:'deleg',cargo:'Policial civil',lugar:'Delegacia da Maré Alta',cor:'#33506a',ap:{roupa:3,camisa:7,calca:0,cab:8,corCab:1,pele:1,sapato:0,olhar:3}},
karol:{nome:'Karol',papel:'banco',cargo:'Bancária do Banco Central',lugar:'Banco Central da Maré Alta',cor:'#17408f',ap:{roupa:2,camisa:6,casaco:0,calca:1,cab:4,corCab:0,pele:1,cracha:1,brinco:1,olhar:3}}};
const apDe=q=>limpaVisual({...VPADRAO(),...QUEM[q].ap}),outraDe=p=>p==='banco'?QUEM.leticia:QUEM.karol;
