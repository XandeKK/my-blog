---
title: "Devlog #01: Criando um jogo"
date: 2026-12-26
categories: [Meu Pudim]
tags: [devlogs, godot-engine, game, visual-novel, ia, 3d]
image:
  path: /assets/aistudio/protagonista0_b613beb5.png
---

Bem, como eu estou desempr— quer dizer, com *bastante tempo livre*, resolvi tirar do papel uma vontade antiga: criar um jogo simples do zero.

Para começar, eu precisava definir o gênero. A ideia inicial era fazer algo em 3D top-down ou isométrico, mas travei completamente na hora de pensar em uma história curta que funcionasse bem nesse formato. Foi aí que veio o caminho mais óbvio: **Visual Novel**. É um gênero que eu joguei bastante na época em que não tinha um PC forte o suficiente para rodar praticamente nada.

No começo, o plano era seguir o modelo tradicional (só texto, caixa de diálogo e imagens estáticas). Mas, depois de escrever a história base, acabei evoluindo um pouco a ideia: o jogo vai ser em **3D em primeira pessoa**, porém com os **personagens em sprites 2D**. Mais abaixo eu explico o porquê dessa escolha técnica.

Antes de entrar na parte de desenvolvimento, vou deixar a história base logo abaixo. Se quiser ler para entender a vibe do jogo, fique à vontade; caso contrário, é só **[clicar aqui para pular direto para a parte técnica](#estilo-de-jogo)**.

> **Aviso rápido:** o tom da história é uma comédia *erótica* absurda, bem na pegada de *Grand Blue*. Nada sério, só caos estudantil e piadas sem filtro.

---

## Meu Pudim

— Não, não pode ser! — berrou Alexandre, encarando o interior vazio da geladeira como se ela tivesse acabado de traí-lo. — Q-quem pegou o meu pudim?!

Ele girou nos calcanhares e marchou até os colegas do conselho estudantil, deixando a tensão subir na sala.

— Não fui eu — retrucou Gabriel, sem tirar os olhos do PSP. — Você sabe que eu sou intolerante à lactose.

— Óbvio que não foi você. Estou falando das três aqui.

— Que pudim? — perguntou Nicole, ajeitando a saia com um sorriso disfarçado.

— Também não tô sabendo de pudim nenhum — disse Arielle, desviando o olhar com o rosto levemente corado.

— Não faço ideia — completou a presidente, cruzando os braços de um jeito que só destacava o decote.

— Como assim?! Não tem como ninguém ter visto! Eu deixei lá dentro, não foi, Gabriel?

— E eu sei lá — respondeu o amigo, antes de se tocar. — Ah, sim, aquela porcaria japonesa importada.

— Já disse que não é porcaria! É o melhor pudim do mundo!

— Tá, tá, entendi — murmurou Gabriel, apertando os botões freneticamente.

As três trocaram um olhar rápido, cúmplice demais, e balançaram a cabeça em negativa. Alexandre inspirou fundo, segurou o ar e soltou devagar, com um sorriso torto se formando no rosto.

— Querem saber? Não acredito em nenhuma de vocês. Vou acionar o **Protocolo 69**! É impossível um intruso ter invadido a sala só para roubar o meu pudim.

— Opa, estou fora disso — anunciou Gabriel, já se levantando.

— Senta aí. Ser intolerante não prova que você não pegou.

— Que furada vocês me meteram — resmungou ele para as garotas, largando o console de lado. — Agora vou ter que ouvir as bobagens dele.

— Alexandre, precisa mesmo desse drama todo? — suspirou a presidente, deixando a voz cair mais baixa. — Não é só comprar outro?

— Só?! Ha! — debochou ele. — Tem noção de quanto custou?

— Uns dez reais?

— Cem! Estou falando do melhor pudim do mundo, importado do Japão! Japão!

As três arregalaram os olhos — mas uma delas reagiu forte demais, engolindo em seco e apertando os joelhos. Gabriel, como sempre, nem piscou; já sabia o preço daquela loucura.

— E-eeh... fui eu — admitiu Arielle, erguendo a mão, culpada e trêmula.

— Sabia! Você violou a regra do conselho e, como o Protocolo 69 já foi acionado, vai ter que cumprir um pedido meu.

— Quê? Espera, que raio é Protocolo 69?

— Estava no termo que você assinou quando entrou — esclareceu a presidente, lambendo os lábios com um ar de quem adorava o caos. — Resumindo: se violar uma regra, prejudicar alguém e não confessar antes do protocolo, terá que cumprir um pedido do afetado quando for descoberta.

— Só isso?

— Você realmente não leu — completou ela, inclinada sobre a mesa. — "Pedido" significa qualquer coisa, das mais simples até... bem, você sabe, putaria explícita, obediência total, o que ele quiser cobrar na pele. Desde que seja aprovado por nós.

— O QUÊ?! — berrou Arielle, com o rosto pegando fogo.

*“Hahaha, exatamente como eu planejava”*, pensou Alexandre, já calculando onde ia encostar primeiro.

O que será que ele vai pedir?

O silêncio caiu de novo sobre a sala, mas agora era aquele silêncio elétrico, cheio de expectativa. A presidente apoiou os cotovelos na mesa, ajeitando os óculos com um sorriso quase imperceptível, enquanto Nicole fingia mexer nas unhas, sem perder um único movimento.

Alexandre deu um passo à frente, apontando o dedo diretamente para Arielle, mantendo a pose dramática de quem já tinha vencido a partida.

— Muito bem, Arielle! Já que você devorou a minha obra de arte japonesa, vai pagar na mesma moeda. Meu pedido é simples, direto e exatamente o que eu sempre quis ver: eu quero que você passe o resto da tarde servindo o conselho usando apenas um avental de empregada... e nada por baixo!

O rosto de Arielle congelou. Por dois segundos inteiros, o ar de menina inocente e assustada permaneceu intacto.

— E-eu... — ela gaguejou, apertando as mãos contra o peito. — Mas isso é... é muito embaraçoso...

— Relaxa, é para a ciência do conselho — rebateu Xandão, estufando o peito. — Aprovação, presidente?

— Aprovado — respondeu a presidente de imediato, sem nem piscar, com a voz um pouco mais rouca que o normal. — Vai ser interessante ver a disciplina em ação.

— Por mim, tanto faz — disse Nicole, dando de ombros, mas com os olhos brilhando de uma curiosidade nada inocente. — Desde que eu possa filmar... digo, registrar na ata.

— Eu não ligo — resmungou Gabriel, voltando a encarar a tela do PSP enquanto apertava os botões em sequência. — Só não sujem o sofá de novo.

Arielle baixou a cabeça, escondendo o rosto atrás dos fios de cabelo. Todos esperavam mais choro ou uma desculpa desesperada — afinal, ela sempre fazia o papel da certinha.

Mas, quando ela ergueu o olhar devagar, o rubor tímido havia sumido. No lugar, surgiu um sorriso calmo, torto e perigosamente satisfeito.

— Só um avental? — a voz dela saiu baixa, macia e completamente livre de vergonha. — Achei que o famoso Super Xandão fosse mais criativo.

Alexandre travou no meio da pose.

— Q-quê?

Ela soltou o primeiro botão da blusa com uma naturalidade desconcertante, dando um passo na direção dele em vez de recuar.

— A regra vale, então eu cumpro — sussurrou ela, deixando o perfume tomar conta do espaço.

O sorriso de Alexandre vacilou, mas ele tentou segurar a pose, sem saber se estava no comando ou se tinha acabado de cutucar algo maior do que o dossiê dele alcançava. Arielle não recuou; deslizando os dedos pelos botões até o tecido ceder, ela o encarou de cima a baixo.

— Você acha que sabe tudo sobre mim, Xandão? — murmurou ela. — Que fofo. Você anotou o que eu pareço ser, mas não imaginou o quanto eu gosto de ser flagrada.

A presidente deixou a caneta cair sobre a mesa, os olhos fixos na cena com uma mistura de fascínio e cálculo. No sofá, Nicole permaneceu recostada, o celular erguido, acompanhando cada segundo sem tirar o foco da gravação.

— E você também quer ver até onde ele aguenta antes de engolir o próprio ego, não quer? — provocou Arielle, olhando de relance para a presidente antes de voltar a encarar o dossiê aberto sobre a mesa.

A presidente não respondeu de imediato; apenas apoiou o queixo na mão, deixando o silêncio trabalhar a favor do caos.

Alexandre engoliu em seco, tentando manter a pose de Super Xandão, mas o ar na sala parecia ter mudado de dono.

— Tudo bem, então — disse ele, avançando um passo e puxando a cadeira para perto. — Se é pra mostrar o que tem por baixo da máscara, vamos logo. Sem truques.

No canto, Gabriel pausou o PSP pela primeira vez na tarde, soltou uma risada seca e balançou a cabeça sem nem disfarçar o deboche.

— Olha só, Xande... achei que o grande estrategista ia ter resposta pra tudo, mas bastou a certinha tirar um botão pra você travar. Vai encarar ou vai pedir arrego?

---

Certo, com a história definida como base, agora dá para estruturar o que realmente importa para transformar isso em um jogo.

## Estilo de jogo

Como adiantei lá em cima, o jogo vai ser em **3D em primeira pessoa com sprites 2D**. A ideia original era só uma Visual Novel clássica de ler e clicar, mas eu queria colocar uma camada de **investigação** no meio para deixar o negócio mais divertido de jogar.

Na cena que coloquei aqui isso ainda não aparece (porque ela é só um recorte simples para dar o tom), mas no jogo você vai precisar andar pela sala, vasculhar objetos, coletar pistas e descobrir quem realmente comeu o pudim. No final, chega a hora da acusação. E, claro, **escolher a pessoa errada traz consequências** (o que, dependendo do que acontecer, pode nem ser algo tão ruim assim para o jogador).

É justamente aí que misturar 3D com 2D faz toda a diferença:

* **Cenário 3D:** se eu fosse fazer essa investigação toda em 2D, teria que gerar ou desenhar o mesmo ambiente em vários ângulos diferentes só para passar sensação de movimento. No 3D, basta modelar a sala do conselho uma única vez e deixar o jogador caminhar livremente por ela, olhando de perto o que quiser.
* **Personagens 2D:** até pensei em modelar o elenco em 3D também, mas isso multiplicaria o trabalho de um jeito absurdo (modelagem, *rigging*, animação facial, física de roupa...). Usar sprites 2D dentro do espaço 3D dá um charme visual ótimo (meio na linha de *Danganronpa* nas partes de exploração) e economiza meses de produção.

Para ter uma noção melhor do espaço antes de sair modelando, pedi para o **Nano Banana** gerar uma planta baixa da sala do conselho. A ideia é concentrar tudo em um único ambiente fechado de 6m x 8m, já deixando mapeados os pontos de investigação: a copa com o frigobar ("cena do crime"), a linha de visão do vídeo das 14h15, o sofá com o celular da Nicole, a mochila do Alexandre com o dossiê, a poltrona do Gabriel, a mesa da presidente e até uma lixeira servindo de *red herring* (pista falsa):

![Planta baixa da sala do conselho estudantil](/assets/aistudio/planta_ae1b0341.webp)
_Planta baixa da sala do conselho estudantil (6,00 m x 8,00 m) com a distribuição dos móveis e dos principais pontos de investigação_

Sobre a mecânica de investigação em si, ainda estou fechando os detalhes, mas quero revisitar **Ace Attorney** como referência. É um dos jogos que mais gosto nessa pegada de coletar evidências, cruzar depoimentos e apontar contradições na cara dos suspeitos, então a ideia é adaptar essa lógica de interrogatório e acusação para o nosso "Protocolo 69".

---

## IA para gerar as imagens

Sendo bem honesto, eu obviamente não vou desenhar tudo na mão, porque isso tomaria um tempo que eu não tenho (e o jogo nunca sairia do papel). A minha ideia é deixar o trabalho pesado para a IA e entrar manualmente só para corrigir o que sair torto ou fora do lugar.

Meu fluxo atual está dividido entre duas ferramentas:

* **WAI-Illustrious SDXL:** é o meu modelo principal rodando localmente. Ele tem entregado resultados muito bons exatamente no estilo anime que eu quero para o jogo.
* **Nano Banana:** entra como ferramenta de apoio para etapas que pedem mais precisão. Como treinar um **LoRA** exige um dataset bem consistente (mesmo rosto, cabelo, roupa e proporções em vários ângulos), fazer tudo direto no WAI pode levar tempo demais. O Nano Banana agiliza bastante essa preparação; e, claro, para qualquer cena que esbarre nos filtros dele, eu resolvo direto no WAI local mesmo que precise de mais tentativas.

---

## Engine

Se você já acompanhou os posts anteriores aqui no blog, sabe que eu usei a **Godot** por um bom tempo tentando construir o [TypeBubbleX](/categories/typebubblex/) (que é um aplicativo). Dessa vez, vou finalmente usar a engine para aquilo para o qual ela realmente foi feita: **um jogo**.

E o grande motivo de eu ter escolhido a Godot em 3D em vez de ir para uma Visual Novel 2D tradicional é pura sanidade mental com consistência. Como eu sou desenhista, acabo reparando demais quando a perspectiva de um cenário muda de uma imagem para outra ou quando algum móvel gerado por IA muda de forma sem explicação. No 3D, a sala existe de verdade no espaço: ela não derrete nem muda de geometria quando você vira a câmera. Assim, eu só preciso quebrar a cabeça com a IA nos sprites 2D (cuidando de luz e sombra para eles encaixarem bem no cenário) e nas cenas especiais mais importantes.

Ainda estou na fase de testes e validações técnicas (vou detalhar esses experimentos nos próximos devlogs), mas o plano inicial está bem direto:

1. Fechar o visual definitivo de cada personagem.
2. Montar os datasets e treinar os LoRAs para manter a consistência do elenco.
3. Partir para a modelagem do cenário e a lógica de investigação na Godot.

Por enquanto, ainda não gerei os sprites finais dos personagens. O que eu tenho agora são alguns testes do protagonista (Alexandre) gerados no **WAI-Illustrious** usando um LoRA que treinei para aprender como o processo funcionava na prática. O visual ainda deve sofrer alterações, mas já deu para validar que dá para manter cabelo, óculos, gravata solta e proporções consistentes em situações bem diferentes:

![Teste 1 do protagonista encostado na parede](/assets/aistudio/protagonista0_b613beb5.png)
_Primeiro teste com o LoRA do protagonista em cena, mantendo o visual base de camisa branca, gravata solta e óculos_

![Teste 2 do protagonista sentado de blazer sobre fundo neutro](/assets/aistudio/protagonista1_679321fb.png){: width="520" }
_Teste de pose sentada com o blazer do conselho estudantil em fundo neutro_

![Teste 3 do protagonista sentado em um banco de parque](/assets/aistudio/protagonista2_f332be9c.png)
_Teste integrando o personagem a um cenário externo para verificar consistência de iluminação e traço_

![Teste 4 do protagonista de corpo inteiro em pose de sprite](/assets/aistudio/protagonista3_3e356458.png){: width="460" }
_Teste de corpo inteiro em fundo neutro, já bem próximo do formato que pretendo usar nos sprites 2D dentro da sala 3D_

---

## Mantendo o escopo curto

Para ser sincero, essa não é a primeira vez que tento fazer um jogo (quem acompanha o blog talvez lembre até do [protótipo da faculdade](/posts/projeto-de-faculdade-01/)). Só que quase sempre eu acabava me frustrando e largando no meio por tentar abraçar algo grande demais.

Por isso, dessa vez a regra é clara: **escopo curto**. Uma sala só, poucos personagens e uma história fechada. O objetivo principal aqui não é revolucionar a indústria, é simplesmente **terminar**.

Dá um bom trabalho acertar a consistência de todo mundo e treinar cada LoRA direitinho, então no próximo post vou mostrar na prática como estou montando esse fluxo do começo ao fim. Sei que esse primeiro devlog ficou curto, mas era só para dar o pontapé inicial mesmo.

Bem, é isso! Muito obrigado por acompanhar até aqui e até a próxima!
