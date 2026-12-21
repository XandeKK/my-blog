---
title: "Automatizando a contagem de parafusos: o projeto que ficou pela metade"
date: 2026-12-21
categories: [Automação]
tags: [devlogs, automacao, 3d, arduino, hardware]
image:
  path: /assets/aistudio/reservat_rio_com_bra_o_oscilante_bc1776d7.png
---

Bem, o post de hoje vai ser um pouco diferente do habitual por aqui: ele não vai focar em programação. Quer dizer, até existe uma parte de código no projeto, mas eu acabei não chegando nesse estágio antes de parar tudo.

Como comentei no post sobre a [automação do SAP](/posts/gerador-de-saida-sap/), eu estava trabalhando no almoxarifado. E uma das tarefas que mais tomavam tempo (*muito* tempo mesmo) era fazer os chamados **múltiplos** de parafusos, porcas e arruelas. Não sei se outras empresas usam o mesmo termo, mas lá "múltiplo" era basicamente separar as peças em lotes de 10 unidades e embalar em pacotinhos fechados para agilizar o atendimento no balcão e facilitar a contagem de inventário.

Não precisa nem trabalhar em almoxarifado para imaginar o quanto contar centenas de parafusos M4, M6 ou M10 na mão é cansativo, repetitivo e fácil de errar. A ideia desse projeto nasceu justamente para resolver essa dor. Quer dizer, eu nem cheguei a resolvê-la de verdade, porque acabei pedindo demissão antes de finalizar e agora não faz mais sentido levar a máquina para frente.

Mesmo assim, o principal objetivo desse post é o de sempre por aqui: **registrar tudo para eu não esquecer o que estava tentando fazer**. Então, vamos lá!

---

## Como a máquina deveria funcionar?

Antes de sair modelando qualquer peça ou escolhendo motor, o primeiro passo foi desenhar na cabeça o fluxo completo do que a máquina precisaria fazer:

1. **Alimentação:** receber o conteúdo de um pacote fechado (geralmente vinham pacotes de **100, 200 ou 500 unidades**) despejado de uma vez em um reservatório.
2. **Orientação:** um mecanismo alimentador iria pescando e alinhando esses parafusos para entrarem em fila indiana em um trilho.
3. **Contagem e retenção:** ao longo desse trilho, um sensor contaria cada peça que passasse. Ao bater 10 unidades, uma comporta fecharia o fluxo para segurar o próximo parafuso.
4. **Empacotamento e selagem:** os 10 parafusos separados seriam despejados em um funil para uma pequena empacotadora com seladora térmica, fechando o saquinho.
5. **Etiquetagem:** por fim, uma etiquetadora identificaria o pacote com o código do item, a descrição e a quantidade.

No papel, o conceito parece simples, né? O problema de verdade começa quando você tenta achar uma forma confiável de fazer isso com peças que variam bastante de tamanho e formato.

---

## Procurando soluções no mercado

Pesquisar como a indústria resolve isso foi bem mais chato do que eu esperava. Eu não achei uma máquina pronta exatamente do jeito que eu imaginava (compacta, barata e pensada para pequenos lotes variados), então fui atrás de equipamentos parecidos. E mesmo assim o material disponível não ajudava muito: a maioria dos resultados era vídeo antigo com resolução péssima ou clipes de poucos segundos mostrando a máquina rodando por fora sem explicar nada do mecanismo por dentro.

O jeito foi quebrar o problema em partes e pesquisar especificamente por **alimentadores de parafusos**. No fim, cheguei em quatro abordagens principais:

* **Step feeder (alimentador de degraus):** mecanicamente é o mais simples e barato de construir. Funciona muito bem quando o parafuso segue sempre o mesmo padrão, mas se mostrou limitado demais para o meu caso, já que eu precisava lidar com uma faixa larga (de **M4 até M12**).
* **Calha/panela vibratória (*vibratory bowl*):** é o clássico da indústria e relativamente barato em componentes, mas extremamente chato de acertar. Pede uma calibração muito fina de inclinação, frequência de vibração e geometria das rampas para não travar nem derrubar as peças.
* **Roda magnética (ou alimentador magnético rotativo):** confesso que não tenho certeza do nome comercial exato, mas é basicamente uma roda com ímãs embutidos em pontos estratégicos que pesca os parafusos no fundo do reservatório, leva até o topo e solta na saída. Como encontrei pouquíssimo detalhe técnico sobre como dimensionar isso, acabei descartando.
* **Lâmina oscilante:** foi a solução que fechou melhor a conta entre custo, tamanho compacto e versatilidade para diferentes diâmetros.

---

## O modelo 3D do alimentador

Com a lâmina oscilante escolhida, parti para a modelagem 3D. Spoiler: só cheguei a modelar o conjunto do alimentador (e um rascunho do trilho), porque o restante da máquina ficou só no planejamento. Mas vou detalhar tanto o que eu modelei quanto como eu pretendia fazer o resto logo abaixo.

### 1. O reservatório

Aqui está o reservatório, a caixa que recebe os pacotes de parafusos. Dividi o projeto em duas partes: **uma fixa e uma móvel**. A ideia dessa divisão é regular o espaço interno para acomodar praticamente qualquer tipo de parafuso com cabeça (sextavado, Allen, cabeça escariada etc.) dentro da faixa de M4 a M12. Ficam de fora desse mecanismo os prisioneiros (parafusos sem cabeça), já que não têm ponto de apoio para escorregar alinhados no vão, além de porcas e arruelas, que pediriam outro tipo de alimentador.

![Reservatório completo modelado em 3D](/assets/aistudio/Reservat_rio_1661d7ba.png)
_Reservatório completo com a parede fixa e a parede móvel montadas_

Nesta outra imagem, dá para ver a caixa sem a parte móvel. Os dois furos alongados na base servem justamente para prender e travar o ajuste dessa parede móvel. Olhando com calma agora, percebo que esqueci de colocar um pequeno trilho/rebaixo de guia ali para garantir o alinhamento perfeito na hora de deslizar a peça. Mas, sendo bem honesto, bateu preguiça de editar o arquivo só para este post.

![Reservatório sem a parte móvel mostrando os rasgos de ajuste](/assets/aistudio/reservat_rio_somente_o_fixo_c4a3432e.png)
_Parte fixa do reservatório evidenciando os furos de travamento da parede móvel_

Abaixo estão a vista inferior e outro ângulo do reservatório para dar uma noção melhor do volume e das paredes internas:

![Vista inferior do reservatório](/assets/aistudio/reservat_rio_vis_o_de_baixo_eb9f0001.png)
_Vista de baixo do reservatório mostrando o vão central e os rasgos de regulagem_

![Outra vista do reservatório mostrando o interior](/assets/aistudio/reservat_rio_de_outra_vis_o_3cbd973e.png)
_Outro ângulo do reservatório destacando o formato interno das paredes_

### 2. A lâmina oscilante

Só o reservatório não faz mágica; para pescar e orientar os parafusos, entra a lâmina (ou braço oscilante). O funcionamento dela lembra **um braço que abre e fecha**, num movimento basculante — e já peço desculpa se não estiver explicando tudo com tantos detalhes técnicos: explicar esse tipo de coisa é complicado porque eu nem trabalho nessa área e, sinceramente, nem sei se usei os termos certos aqui no post, tipo "movimento basculante". Mas, basicamente, funciona assim:

1. Quando a lâmina está na posição **mais baixa (aberta)**, os parafusos do reservatório se acomodam sobre ela.
2. Conforme ela **sobe (fechando)**, alguns parafusos encaixam pelo corpo dentro do vão (rasgo) da própria lâmina, ficando suspensos pela cabeça.
3. Ao chegar no **topo**, a inclinação faz com que esses parafusos escorreguem em fila indiana até a saída, prontos para entrar no trilho onde ficaria o sensor de contagem.

![Modelo 3D da lâmina oscilante em perspectiva](/assets/aistudio/Bra_o_oscilante_41a561f4.png)
_Modelo 3D do braço/lâmina oscilante em duas partes reguláveis_

Seguindo a mesma lógica do reservatório, a lâmina também conta com um regulador na base para ajustar a largura do vão conforme o diâmetro do parafuso. E sim: novamente esqueci de adicionar o trilho de guia nessa peça também.

![Vista lateral da lâmina oscilante](/assets/aistudio/Bra_o_oscilante_vis_o_de_lado_f0153508.png)
_Vista lateral mostrando o perfil articulado da lâmina_

![Vista inferior da lâmina oscilante](/assets/aistudio/Bra_o_oscilante_vis_o_de_baixo_45c6c690.png)
_Vista de baixo da lâmina destacando os rasgos de ajuste de abertura_

### 3. O conjunto montado e teste

Juntando o reservatório com a lâmina oscilante, o resultado fica assim:

![Conjunto do reservatório com a lâmina oscilante montada](/assets/aistudio/reservat_rio_com_bra_o_oscilante_bc1776d7.png)
_Conjunto reservatório + braço oscilante montado_

Na simulação abaixo, dá para ver o conceito funcionando com **12 parafusos**. Claro que está longe de ser a versão final (falta quase toda a máquina ainda), mas improvisei um trilho vibratório só para conseguir ver os parafusos saindo da lâmina e entrando alinhados no trilho, em vez de simplesmente caírem no chão:

::youtube[a35cofeZwG0]

_Simulação do alimentador com braço oscilante despejando 12 parafusos alinhados no trilho improvisado_

---

## Próximos passos (o que eu planejava construir)

Foi exatamente nesse ponto que parei o projeto por causa da saída do emprego. Ainda assim, a arquitetura do restante da máquina já estava bem encaminhada na minha cabeça. O plano para transformar esse protótipo em um equipamento completo passava por quatro etapas:

### 1. Trilho vibratório definitivo com ajuste de largura

O trilho da simulação era puramente improviso. A ideia seguinte era fazer o modelo definitivo também em duas partes (fixa e móvel), com guias e parafusos de aperto para ajustar a abertura de M4 até M12 sem que o parafuso trave nem caia de lado. Na verdade, eu até cheguei a rascunhar essa peça em 3D (e, olha só, dessa vez eu lembrei de colocar as guias na base!):

![Modelo 3D do trilho vibratório com ajuste de largura](/assets/aistudio/trilha_vibrat_ria_77ed3150.png)
_Rascunho 3D do trilho vibratório regulável em duas partes, agora com guias de alinhamento na base_

Para gerar a vibração constante que empurra os parafusos para a frente, existiam dois caminhos:

* **Motor de vibração com peso excêntrico:** mais barato e simples de controlar via PWM. Um motor DC pequeno com contrapeso preso sob o trilho (isolado com molas ou coxins de borracha para não chacoalhar a estrutura inteira) já resolveria um protótipo inicial.
* **Vibrador eletromagnético (solenoide):** é o padrão dos alimentadores industriais. Entrega controle bem mais preciso de amplitude e não tem rolamento para desgastar, mas pede um driver AC ou um circuito de chaveamento um pouco mais elaborado.

### 2. Comporta e sensor de contagem

Na ponta do trilho entraria o mecanismo responsável por separar de fato o múltiplo de 10:

* **Sensor de contagem:** a saída mais barata seria um **sensor óptico de barreira (infravermelho)** posicionado na saída do trilho, onde a queda ajuda a separar uma peça da outra para que não fiquem encostadas e cortem o feixe como se fossem um parafuso só. Uma alternativa mais robusta contra óleo e poeira metálica seria um **sensor indutivo de proximidade**, que só reage a metal; o cuidado ali seria calibrar a distância de leitura por causa da diferença de massa entre um M4 e um M12.
* **Comporta:** para travar o fluxo e liberar o lote, um micro servo **SG90** ou **MG90S** (de preferência com engrenagens metálicas, para aguentar o tranco repetitivo) bastaria para acionar uma pequena portinhola. Como o movimento é curto e rápido, um servo de 180° resolve sem precisar de sensores de fim de curso.

### 3. Eletrônica e firmware

Aqui entraria a parte de programação que nem cheguei a escrever. O plano era centralizar todo o controle em um **Arduino**:

* **Acionamento de potência:** como o motor da lâmina e o vibrador puxam mais corrente do que os pinos do microcontrolador suportam, ambos seriam chaveados via **MOSFETs** (como IRLZ44N ou IRFZ44N) com sinal PWM, permitindo regular a velocidade da lâmina e a força da vibração dependendo do tamanho do parafuso.
* **Lógica de contagem:** o sinal do sensor entraria em um pino de interrupção do Arduino com *debounce* por software (fundamental para evitar que o mesmo parafuso seja contado duas vezes se vibrar na frente do sensor). Ao completar 10 pulsos, o código pausaria o vibrador, fecharia a comporta para segurar o próximo lote, abriria a saída para os 10 parafusos caírem no saquinho e zeraria o contador.

### 4. Empacotadora, seladora e etiquetadora

Essa era a parte mecanicamente mais chata e que eu nem tinha começado a desenhar:

* **Embalagem e selagem:** em pequena escala, o mais viável seria colocar um funil na saída da comporta despejando o lote direto em um saquinho plástico (pré-cortado ou puxado de bobina) e adaptar uma **seladora térmica de impulso** acionada por um atuador linear ou solenoide para fechar o pacote logo após a queda das peças.
* **Etiquetagem:** para sair com código, descrição e quantidade, o caminho natural seria integrar uma **impressora térmica de etiquetas** via USB/Serial ou rede, puxando os dados de uma lista local ou até direto do banco de dados de itens do almoxarifado. Automatizar a colagem da etiqueta no saquinho já pediria um braço aplicador dedicado; em um protótipo caseiro, faria bem mais sentido a impressora apenas ejetar a etiqueta pronta para o operador colar, ou usar um dispensador simples na passagem do pacote.

---

## Outras ideias que eu tinha para o almoxarifado

Já que estou registrando tudo aqui para não esquecer, aproveito para citar outras duas ideias que eu tinha na cabeça para resolver problemas chatos do dia a dia por lá (as outras que pensei na época eu já nem lembro direito). Eu até queria explicar mais sobre o organizador de mangueiras e sobre a câmera — e, na verdade, talvez até detalhar melhor todas essas ideias —, mas sinceramente não estou muito a fim de escrever um textão técnico sobre isso agora, até porque explicar esse tipo de coisa fora da minha área é bem complicado. Então vou deixar só o resumo mesmo:

### 1. Organizador e medidor para mangueiras pneumáticas e cabos

Atender mangueira pneumática, cabo PP ou cabo flexível era uma tarefa ridiculamente chata. Ficar desenrolando e medindo no braço ou com trena toda vez que alguém pedia alguns metros fazia perder muito tempo, além de virar uma bagunça fácil.

A primeira ideia foi fazer um suporte com carretéis tradicionais e um contador de metragem acoplado. O problema é que carretel vertical ocupa espaço demais. A solução que pensei foi **deixar os rolos deitados em um suporte empilhado**, como carretéis na horizontal mesmo, em vez de um eixo único gigante na vertical.

Na lateral dessa estrutura, entraria um **único medidor de metros compartilhado** (com roldanas guia): quando precisasse cortar um pedaço, era só passar a ponta do cabo ou da mangueira escolhida por esse medidor lateral, puxar até bater a metragem exata e cortar. Isso economizaria espaço, manteria tudo organizado e evitaria ter que comprar ou montar um medidor para cada bitola.

### 2. Câmera com IA no balcão para auditoria de saída

A segunda ideia era bem mais voltada para controle de estoque e auditoria. Eu queria instalar uma câmera apontada direto para o balcão de atendimento, ligada a um sistema com **inteligência artificial** rodando para identificar quais materiais estavam saindo do almoxarifado.

O objetivo não era substituir o registro no sistema, mas criar uma **rede de segurança para itens caros**. Na hora da contagem de inventário, se a gente descobrisse que estava faltando um componente de alto valor, em vez de ficar no escuro tentando adivinhar o que aconteceu ou revirar horas de gravação, bastaria consultar o log gerado pela IA com o **material identificado, data e hora exata** em que ele passou pelo balcão.

Infelizmente, essa ideia foi reprovada logo de cara sem justificativa nenhuma. Bem, fazer o quê, né?

---

## Conclusão

Como saí do almoxarifado, o projeto da máquina de parafusos (e o resto das ideias) acabou parando por aqui. Não faz sentido gastar tempo e dinheiro construindo algo físico para um problema que não é mais o meu dia a dia.

Mesmo inacabado, valeu muito deixar tudo isso registrado: deu para entender bem como alimentadores industriais resolvem um problema aparentemente banal, botar a mão na massa com modelagem 3D e validar o movimento na simulação.

Bem, é isso! Muito obrigado por acompanhar até aqui e até a próxima!
