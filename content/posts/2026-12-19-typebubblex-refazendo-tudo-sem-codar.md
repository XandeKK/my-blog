---
title: "TypeBubbleX: Refazendo Tudo de Novo (e Dessa Vez Sem Codar)"
date: 2026-12-19
categories: [TypeBubbleX]
tags: [typebubblex, open-source, devlogs, scanlation, react, typescript, sqlite, ia]
image:
  path: /assets/aistudio/01-dashboard-and-works_88a0362f.png
---

Bem, voltei. De novo.

Se você acompanhou a sequência de devlogs aqui no blog, deve lembrar que no [último post do TypeBubbleX](/posts/typebubblex-08/) eu tinha acabado de montar o **Gerenciador de Imagem na Godot** e terminei dizendo que o próximo passo seria o **Gerenciador de Telas**, porque o pobre do Gerenciador de Obras continuava sendo adiado. Pois é... ele continuou sendo adiado. Na verdade, aquela versão toda na Godot acabou ficando parada na branch `v2`.

E, para variar um pouco, eu decidi **refazer o TypeBubbleX do zero mais uma vez**.

Só que dessa vez aconteceu uma coisa bem diferente das outras: eu decidi reconstruir o projeto inteiro **sem codar manualmente**.

Antes que alguém já comece a torcer o nariz ou achar que isso aqui vai virar um discurso sobre "o futuro da programação" ou propaganda de ferramenta, calma. Não é nada disso. A motivação foi bem mais simples (e bem mais humana) do que parece.

---

## Por que começar tudo de novo (e sem escrever código na mão)

Para ser sincero, o TypeBubbleX já estava virando aquele projeto eterno que a gente gosta da ideia, começa com gás, escreve um monte de infraestrutura, pausa por uns meses, volta, e nunca chega de fato na parte de usar o programa pronto.

Na versão da Godot, eu tinha passado um bom tempo montando banco de dados, ORM próprio, testes no `GUT`, janela de configuração inicial, barra de menu dinâmica, gerenciador de imagem... e ainda nem tinha chegado perto do editor de texto, do OCR ou do editor de imagens de verdade. Era legal aprender aquilo? Era. Mas olhando para frente, dava para ver claramente que eu ainda teria meses de trabalho manual pela frente só para chegar perto do que eu tinha planejado lá no [primeiro post](/posts/typebubblex-01/).

E, sendo bem honesto, eu não estava com disposição para encarar outra maratona longa escrevendo cada tela, cada componente e cada integração na unha. Eu só queria ver o TypeBubbleX finalmente chegar em um estado completo.

Foi aí que pensei: *e se eu tentasse levar o projeto até o fim usando assistência de IA, só para ver até onde dava para ir?* Acabei usando o **Google AI Studio** nesse processo. A ideia não era provar nada para ninguém nem testar "o limite da tecnologia", mas simplesmente descobrir se eu conseguiria tirar da gaveta um software que eu queria ver pronto fazia tempo, sem precisar passar por toda a fricção de implementar cada detalhe manualmente.

Claro que "sem codar manualmente" não significa que eu cruzei os braços e o aplicativo apareceu pronto por mágica. Eu ainda tive que decidir o que o programa deveria fazer, revisar o que era gerado, testar fluxos, apontar o que estava ruim ou quebrado, discutir mudanças de arquitetura e pedir correções. A diferença é que o meu papel deixou de ser o de escrever linha por linha de código e passou a ser muito mais o de **especificar, cobrar, revisar e direcionar o projeto**.

---

## O que o TypeBubbleX acabou virando

Olhando para o repositório hoje, dá até um susto comparar com o TypeBubbleX original, e até com os planos que eu tinha listado lá no começo da série de devlogs.

A primeira mudança óbvia é que a Godot saiu de cena. A versão atual na branch `main` virou uma **aplicação web local-first** rodando em `Node.js` com `Express`, `React`, `TypeScript`, `SQLite` (via `better-sqlite3`, já com 19 migrações de schema) e `PixiJS v8` para o editor de imagens.

Tudo roda localmente na sua máquina, abrindo no navegador em `localhost:3000`, sem precisar de conta na nuvem e, o que eu particularmente achei ótimo, sem precisar configurar ambiente Python, Conda nem PyTorch. Toda a parte de IA roda direto no Node.js via `onnxruntime-node`.

Certo, em vez de ficar preso só naquela ideia inicial de um editor focado em colocar texto em balão, o fluxo de capítulo foi dividido em **seis áreas dentro do mesmo workspace** (além do **Work Manager** que aparece na capa deste post para organizar mangás, manhwas, manhuas, webtoons e HQs).

### 1. Page Manager

A porta de entrada do capítulo: serve para importar, reordenar, mesclar e exportar páginas, além de acompanhar rapidamente quais já foram limpas ou diagramadas e alternar a visualização entre a versão original, limpa e editada.

![Gerenciador de Páginas do TypeBubbleX](/assets/aistudio/02-chapter-workspace_221f0687.png)
_Page Manager exibindo todas as páginas do capítulo com status individual e resumo lateral_

### 2. Cleaning

Essa parte cresceu muito além do que eu imaginava no começo. Hoje ela conta com detecção e segmentação local de texto, balões e onomatopeias (usando modelos ONNX como `RF-DETR Seg 2XL` ou `RT-DETR-v2`), refinamento manual de máscaras com pincel, linha reta, borracha e varinha mágica, inpainting local (`LaMa` e `AOT-GAN`) e até um preenchimento simples para fundos lisos que não precisa baixar modelo nenhum.

Na prática, o fluxo funciona em etapas bem visuais. Primeiro, a detecção gera as máscaras automaticamente em cima dos textos da página:

![Detecção automática e editor de máscaras na aba Cleaning](/assets/aistudio/Screenshot_20261219_041927_5a75d173.png)
_Detecção automática de texto e geração inicial de máscaras usando RF-DETR Seg 2XL no motor ONNX do Node.js_

Depois, se precisar ajustar alguma área extra ou aumentar a margem da máscara antes de limpar, dá para retocar tudo direto no editor (por exemplo, marcando áreas extras com a ferramenta de linha e ajustando a expansão circular):

![Refinamento manual de máscara na aba Cleaning](/assets/aistudio/Screenshot_20261219_042457_f74fdef2.png)
_Refinamento manual da máscara e ajuste de expansão antes de rodar o inpainting_

E quando o `LaMa Manga Inpainting` termina, o app abre uma comparação lado a lado com a página original para você aprovar ou descartar o resultado:

![Comparação lado a lado antes e depois da limpeza com LaMa](/assets/aistudio/Screenshot_20261219_042444_0f0d6a46.png)
_Comparação lado a lado (Original vs. Clean Candidate) gerada localmente com LaMa Manga Inpainting_

### 3. Translation

Aqui entrou o OCR local via `Manga OCR` e `PaddleOCR` (bem longe da minha ideia inicial de ficar só no Tesseract), mantendo o texto cru do OCR separado da revisão manual e da tradução. E, claro, entrou aquele destaque em tempo real para personagens, locais e termos do glossário que eu tanto queria desde o primeiro post, além de poder jogar as falas direto para o editor de imagem.

![Aba de Tradução com detecção de balões, OCR em japonês e tradução manual](/assets/aistudio/Screenshot_20261219_043114_82df44ee.png)
_Workspace de tradução com detecção de balões, texto extraído em japonês, monitoramento de glossário/personagens/locais e tradução manual_

### 4. Image Editing

O editor de imagens agora roda em `PixiJS v8`, com praticamente tudo o que eu tinha prometido e mais um pouco: edição de texto direto no canvas, texto curvado em curva Bézier, preenchimento com textura (`pattern`) e gradiente, múltiplos contornos, perspectiva em 4 cantos, desfoque de movimento, texto vertical para mangá, máscaras por camada, réguas, guias, histórico de desfazer/refazer e alternância rápida entre a página original e a versão limpa.

![Editor de Imagens do TypeBubbleX rodando em PixiJS v8](/assets/aistudio/Screenshot_20261219_092238_ea487cb1.png)
_Aba Image Editing em PixiJS v8 com réguas, painel de propriedades (Outline, Curved Text Path, Motion Blur, Perspective, Element Mask), edição direto no canvas e lista de camadas_

### 5. Reading / Preview e 6. Stitch & Split

Para fechar o fluxo do capítulo, temos o **Reading / Preview** (para revisar o resultado final tanto página por página quanto em rolagem vertical de webtoon) e o **Stitch & Split** (para juntar e cortar páginas longas sem precisar sair do app).

Dá até uma satisfação boa ver uma página inteira saindo do japonês, passando pela limpeza e aparecendo pronta no preview:

![Modo Reading / Preview exibindo a página já limpa e diagramada](/assets/aistudio/Screenshot_20261219_081525_a6507301.png)
_Aba Reading / Preview mostrando a página finalizada após limpeza, tradução e diagramação_

### Gerenciador de Fontes, Modelos e Backups

Fora as seis abas do capítulo, também entraram recursos de base bem completos:

* **Gerenciador de Fontes:** com categorias, favoritos, apelidos personalizados, notas de uso, texto de preview em tempo real e paginação. No print abaixo, por exemplo, ele está segurando mais de 1.500 famílias (3.570 arquivos de variantes) instaladas localmente sem engasgar:

![Gerenciador de Fontes do TypeBubbleX com mais de 1500 famílias instaladas](/assets/aistudio/Screenshot_20261219_050606_63a9bf72.png)
_Font Manager com 1.532 famílias instaladas localmente, preview ao vivo, categorias e campos para apelidos_

* **Gerenciador de Modelos local:** lista 15 modelos opcionais baixados sob demanda direto do HuggingFace (com pausa, retomada e checagem de SHA-256). Nada vem embutido no repositório nem baixa sozinho sem você mandar.
* **Backups e documentação:** sistema de backup em `.zip` com restauração segura, limpeza seletiva de armazenamento e até uma Wiki documentando o fluxo todo.

O código-fonte do TypeBubbleX em si está sob licença `MIT`, deixando separado e documentado que dependências de terceiros e pesos de modelos baixados seguem suas próprias licenças (como os termos acadêmicos ligados ao dataset Manga109 em um dos modelos de segmentação).

### O que ficou de fora?

Também vale ser honesto sobre o que não entrou, comparando com aquele meu [post de planejamento](/posts/typebubblex-01/):

* Eu tinha falado de deixar tradução automática/LLM como opcional, mas essa versão seguiu o caminho oposto de propósito. O OCR e as ferramentas de consistência são locais, mas **a tradução em si continua 100% manual**.
* Lembra do dicionário integrado, que eu mesmo escrevi na época *"esse é um problema do meu eu do futuro"*? Pois é, o meu eu do futuro também deixou quieto.
* A parte de **Upscale** que apareceu lá nos [wireframes do Excalidraw](/posts/typebubblex-02/) não foi implementada.
* E não existe empacotamento nativo em `Tauri` ou `Electron` por enquanto. Embora a camada de acesso a dados no frontend tenha sido pensada para ficar desacoplada, hoje o TypeBubbleX roda como uma aplicação web local servida pelo Node.js.

---

## Só que não foi simplesmente "apertar um botão"

Se tem uma coisa que ficou bem clara nesse processo é que **delegar a escrita do código não transforma um projeto grande em passeio no parque**.

Quando o aplicativo começou a crescer e acumular dezenas de serviços, tabelas no SQLite, pipelines ONNX e um editor gráfico complexo em PixiJS, os problemas de verdade começaram a aparecer, exatamente como acontece quando a gente coda na mão, só que com um tipo diferente de trabalho para investigar e corrigir.

Teve, por exemplo, um problema bem sério justamente no **Gerenciador de Fontes**: sem paginação e tentando lidar com uma biblioteca gigante (aquelas milhares de fontes que apareceram no print acima), o aplicativo inteiro ficava instável e começava a apresentar tela preta/cinza. Foi preciso investigar a causa raiz, adicionar paginação, criar índices no banco e parar de registrar tudo de uma vez na memória do navegador.

No editor de imagens então, nem se fala. Passou por várias rodadas de correção:

* Bug em que interagir com objetos de texto parecia resetar o editor;
* Layout da interface se mexendo sozinho toda vez que o autosave disparava;
* Autosave salvando com frequência exagerada;
* Uma lentidão bem incômoda até para operações básicas como dar pan no canvas ou arrastar uma caixa de texto.

Para resolver isso, foi preciso mexer fundo na forma como o PixiJS redesenhava a cena, separar atualizações de viewport e cursor dos re-renders pesados do React, indexar a busca de fontes e repensar a política de autosave.

Também rolou uma **auditoria geral de estabilidade e qualidade** que pegou coisas chatas de encontrar, como jobs de limpeza ou OCR que ficavam travados para sempre se o servidor caísse no meio, tensores ONNX que não estavam sendo liberados direito depois da inferência, escrita de arquivos que não era atômica e interfaces de seleção de modelo que estavam poluídas demais ou cortando em modal.

Ou seja, eu não escrevi o código manualmente, mas o projeto só chegou onde está porque passei por vários ciclos de olhar o resultado, achar o que estava quebrado ou desconfortável de usar e insistir até ficar decente.

---

## O problema é que eu não estou com vontade de usar

Aqui entra a parte mais pessoal (e talvez a mais irônica) dessa história toda.

Depois de tanto trabalho para finalmente ver o TypeBubbleX ganhar forma, o esperado seria eu pegar um mangá, abrir o programa e passar horas limpando, traduzindo, diagramando e estressando cada botão no uso real.

O problema é que eu não estou fazendo isso. E não é só por falta de tempo ou porque é chato testar.

Para ser sincero, **hoje eu simplesmente não estou muito motivado a voltar a traduzir e editar mangás**.

Tem um pouco de histórico nisso. Quem acompanha esse meio há algum tempo sabe o clima que ficou por causa da chamada "caça às bruxas" contra scans e sites de mangá. Vários grupos e sites acabaram caindo ou sendo atingidos por ações de derrubada, e esse cenário mudou bastante o ambiente da comunidade.

Não quero exagerar nada aqui nem transformar este post em discurso contra editoras ou em discussão jurídica, até porque isso nem foi o único motivo pelo qual eu fui me afastando do hobby. Mas não dá para negar que ver a comunidade nessa situação deu uma bela esfriada na minha empolgação. Quando você perde a vontade de traduzir e diagramar, fica muito difícil sentar na frente do computador por horas só para testar a fundo uma ferramenta feita exatamente para esse fluxo.

No fim das contas, eu acabei esbarrando numa contradição curiosa: **terminar de construir o aplicativo e ter motivação para usá-lo são duas coisas completamente diferentes**. Eu ainda tinha aquela coceira antiga de não deixar o TypeBubbleX inacabado para sempre, mesmo sem estar no clima de voltar para a rotina de scanlation que originou o projeto lá atrás.

---

## Afinal, o TypeBubbleX está "pronto"?

Depende muito do que você chama de pronto.

Em termos de implementação, ele está anos-luz à frente de qualquer versão anterior que eu já fiz. A arquitetura está organizada, o fluxo completo existe de ponta a ponta, o build e a checagem de tipos passam limpos, e o repositório conta com **mais de vinte scripts de verificação automatizada** cobrindo migrações, persistência no SQLite, histórico do editor, limpeza, OCR, costura e corte de páginas, backups e várias regressões que foram corrigidas no caminho.

Por outro lado, eu seria desonesto se chegasse aqui dizendo que o aplicativo está 100% livre de bugs e super validado em produção.

Teste automatizado dá confiança na estrutura e evita quebrar o que já funcionava, mas não substitui o teste real de alguém pegando capítulos inteiros de 30 ou 50 páginas, rodando modelos pesados em GPU local por horas e esbarrando naqueles casos bizarros que só aparecem no dia a dia. Nem todas as capturas de tela definitivas da pasta de documentação foram preenchidas ainda, justamente porque falta esse uso mais intenso no mundo real.

Então o estado honesto hoje é este: **o TypeBubbleX atingiu um ponto bem completo e usável em arquitetura e funcionalidades, mas ainda depende de validação prática mais pesada**, seja minha, quando (e se) a vontade de voltar a editar bater de novo, ou de quem quiser clonar o repositório e experimentar por conta própria.

---

## Conclusão

Olhando para trás, fico satisfeito de pelo menos ter encerrado aquele incômodo de ver o TypeBubbleX parado pela metade. Mesmo que o caminho tenha sido bem diferente do que eu planejei quando comecei os devlogs na Godot, o projeto finalmente existe em um estado que faz jus à ideia original.

Não sei dizer exatamente quando (ou se) vou voltar a traduzir e diagramar mangás com frequência. Mas fazer o quê? Às vezes a gente termina um projeto mais para fechar um ciclo do que porque vai sair usando ele todos os dias na semana seguinte. E tudo bem também.

Se você tiver curiosidade de ver como ficou, testar ou dar uma olhada no código e na documentação, o repositório continua aberto lá no GitHub em [XandeKK/TypeBubbleX](https://github.com/XandeKK/TypeBubbleX).

Bem, é isso! Muito obrigado por acompanhar até aqui e até a próxima!
