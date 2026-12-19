---
title: "Automatizando o SAP: de Python para Rust + Tauri"
date: 2026-12-18
categories: [Automação]
tags: [devlogs, python, rust, tauri, sap, windows, automacao, sqlite]
image:
  path: /assets/aistudio/Screenshot_20261219_052213_a48f9723.png
---

## Introdução e Contexto

Lá no post [O Retorno](/posts/o-retorno/), eu cheguei a comentar que tinha virado almoxarife e que talvez contasse um pouco do que fazia no trabalho. Quem já lidou com rotina de almoxarifado e inventário usando **SAP GUI** sabe o quanto do dia vai embora repetindo exatamente a mesma sequência manual: abre `/nMB51`, escolhe variante, preenche data, exporta para planilha, abre `/nZMAR0005`, filtra o centro, cola a lista de materiais, exporta outra planilha... e aí começa a maratona no Excel. Limpa coluna, arruma número que vem com sinal negativo no final, monta `PROCV` para cruzar posição e saldo entre as duas planilhas, faz `SOMA`, ordena, formata cabeçalho, ajusta impressão e repete tudo de novo para cada unidade (**JAV**, **IVL** e **SUCOS**).

Era para eu ter escrito esse post faz um tempo, mas confesso que não estava com muita vontade. Agora que saí do **Maratá**, decidi finalmente colocar tudo no papel para não esquecer o que construí por lá, desde os primeiros scripts em **Python** até a reescrita em **Rust + Tauri v2** e a tentativa paralela com **Windows UI Automation (`sap-uia-diagnostic`)**.

Só um aviso rápido antes de começar: vou mostrar apenas um print da tela principal da versão em Rust + Tauri (com os códigos internos censurados), sem expor dados ou telas reais do SAP. É pura questão de segurança e precaução — mesmo sabendo que não tem nada ali que comprometa a empresa, prefiro não arriscar, ainda que eu não trabalhe mais lá.

Certo, neste post quero documentar essa trajetória inteira sem filtro: como fiz a primeira versão em Python, o que mudou na migração para Rust + Tauri, a saga com o `sap-uia-diagnostic` (e por que ela não deu certo do jeito que eu queria) e os problemas reais que apareceram no uso diário. Então, vamos lá!

---

## Como nasceu a primeira versão (em Python)

Antes de pensar em Rust, minha prioridade era uma só: botar a mão na massa e automatizar rápido o que eu fazia todo dia no SAP e no Excel. Como o SAP GUI Scripting não estava liberado no ambiente, o caminho mais direto em Python foi juntar interface desktop, automação visual e manipulação de tabelas em memória.

A primeira versão ficou montada assim:

* **Interface gráfica com `DearPyGui`:** criei a janela principal com menu lateral, seletor de empresa (`JAV`, `IVL`, `Sucos`), campos de data com popup de calendário (`DD.MM.YYYY`), janelas de ajuda com imagem de exemplo para cada módulo e telas separadas para cada rotina (etiquetas, lista rápida, alteração em lote na `MM02`, calculadora de tarugo, centro de custo, buscador, MRP, pedidos e POP).
* **Automação de tela com `PyAutoGUI` + `OpenCV`:** em vez de clicar em coordenada fixa (que quebra em qualquer monitor diferente), salvei recortes PNG dos botões e campos do SAP e criei rotinas para esperar cada elemento aparecer ou sumir da tela, com 70% de confiança mínima no casamento da imagem. O script esperava o botão aparecer, clicava com deslocamento calculado a partir do centro da imagem, digitava com intervalo controlado entre teclas e disparava os atalhos nativos do SAP (`F8`, `F9`, `Shift+F3`, `Ctrl+Shift+F9`).
* **O truque do clipboard com `Pyperclip` + `Pandas`:** no processo manual, a gente exportava do SAP para arquivo Excel e depois ficava cruzando tudo com `PROCV` e `SOMA`. Na automação, em vez de mandar o SAP salvar planilhas temporárias no disco, fiz o script clicar na opção de **exportar direto para a área de transferência** (*clipboard*), capturar o texto delimitado por `|` e jogar num DataFrame do `pandas`.
* **Adeus `PROCV` e `SOMA` na mão:** já com as tabelas dentro do `pandas`, o próprio Python fazia tudo o que antes era fórmula no Excel. Ele corrigia aquele padrão chato do SAP de jogar o sinal de menos à direita (`10,000-` → `-10,000`), normalizava códigos abreviados de 10 dígitos (`4.1774` → `4000001774`), fazia o cruzamento entre `MB51 × ZMAR0005`, `MB51 × ME5A` e `MB51 × MB25`, aplicava regras de negócio (como excluir códigos `60*` ou a blacklist da JAV) e já somava e agrupava os valores.
* **Saída pronta para uso com `OpenPyXL` e HTML:** no final de cada fluxo, o `openpyxl` montava a planilha já estilizada (título mesclado, cabeçalho Arial Black, bordas finas, formato monetário `R$ #,##0.00` e zebra A4 paisagem na Lista Rápida). Para etiquetas e busca, o Python preenchia templates HTML com os dados em JSON e abria o resultado direto no Windows.

Bem, essa versão em Python funcionou, e funcionou **muito bem** por um bom tempo. Só que, conforme o app foi crescendo, os gargalos começaram a incomodar bastante:

* **Distribuição pesada e frágil:** empacotar Python + `DearPyGui` + `OpenCV` + `Pandas` + `OpenPyXL` para rodar limpo em máquinas Windows do trabalho dava trabalho demais e gerava pacotes enormes.
* **Interface travada durante a execução:** como os fluxos rodavam de forma síncrona, a janela congelava enquanto o script controlava o SAP, sem barra de progresso real e sem um jeito limpo de cancelar no meio.
* **Sem persistência local:** toda vez que alguém precisava gerar etiquetas ou consultar um material, tinha que passar pelo SAP ou depender de um arquivo HTML gigante e estático salvo em disco.
* **Parsers presos em posição de coluna:** qualquer pequena mudança de layout no SAP fazia o `pandas` deslocar colunas sem avisar.

---

## Migrando de Python para Rust + Tauri v2

Em vez de ficar remendando o projeto antigo em Python, decidi reescrever tudo do zero como um app desktop nativo. Antes de chegar no Rust, ainda tentei fazer em **C++**, mas acabei passando raiva. A complexidade só aumentava num nível que já estava me estressando muito. Foi aí que resolvi dar uma chance para o **Rust** e simplesmente amei.

Juntei **Rust + Tauri v2** no backend com **React + TypeScript + Tailwind CSS** no frontend, mantendo todos os fluxos, imagens de referência, templates HTML e planilhas de apoio que eu já tinha.

Além de ser bem mais agradável de programar, a migração resolveu direto os problemas da versão em Python:

* **Um executável único e leve**, sem precisar carregar Python, ambiente virtual, `Pandas` nem `OpenCV` na máquina do usuário.
* **Execução assíncrona fora da thread da interface**, com trava para impedir duas automações brigando pelo mouse ao mesmo tempo e **cancelamento cooperativo** no meio do processo.
* **Template matching em Rust puro:** em vez de carregar o OpenCV inteiro só para achar botão na tela, implementei o algoritmo `TM_CCOEFF_NORMED` com busca em pirâmide 2x direto sobre captura de tela nativa.
* **Controle nativo de entrada e clipboard:** simulação de mouse e teclado (com suporte decente a Unicode/ABNT2) e leitura/escrita direta da área de transferência.
* **Geração e leitura de Excel nativas:** planilhas já estilizadas saindo prontas e visualização de planilhas de apoio (como centros de custo e locais de instalação) direto dentro do app.

### Módulos que entraram em produção

No fim, o app acabou cobrindo praticamente toda a rotina operacional que existia no Python, com algumas melhorias extras:

1. **Contagem Diária (`MB51` + `ZMAR0005`):** cruza as saídas do período com posição de depósito e saldo atual, gerando a planilha pronta para conferência física.
2. **Contagem da Rua (`ZMAR0005`):** puxa todos os materiais de uma rua ou parede e monta a lista de contagem.
3. **Aviso de Recebimento (`MB51` + `ME5A`):** busca as entradas do dia e vincula os requisitantes por pedido e material.
4. **Gerador de Etiquetas (`ZMAR0005` + Cache SQLite):** normaliza códigos abreviados (`4.1774` → `4000001774`), consulta primeiro o **SQLite local** e só vai ao SAP buscar os códigos que faltam ou expiraram no cache (168h). Se 100% dos códigos já estiverem no cache, as etiquetas HTML saem na hora sem nem encostar no SAP.
5. **Material Sem Posição (`ZMAR0005`):** filtra itens sem localização definida e com saldo positivo, excluindo automaticamente códigos iniciados por `60`.
6. **Reservas Pendentes (`MB25` + `ZMAR0005`):** cruza reservas em aberto com posição/saldo e aplica automaticamente a blacklist e a exclusão de prefixo `2` para a unidade JAV.
7. **Adicionar/Alterar Posição (`MM02`):** permite colar colunas direto do Excel (até 100 linhas) e atualizar posições em lote no SAP.
8. **Relatório de EPIs e Fardamentos (`ZMAR0005` + `MB51` + `MB25`):** classifica os grupos de mercadoria de EPIs e fardamentos, cruza recebedor, usuário e centro de custo e gera um Excel com **3 abas** (*Fardamentos e EPIs*, *Somente EPIs* e *Somente Fardamentos*).
9. **Sistema de Busca Integrado (SQLite):** antes o app gerava um arquivo HTML gigante com JSON embutido. Migrei tudo para tabelas indexadas no SQLite com busca instantânea multi-palavra dentro do próprio app, mantendo importação automática do HTML antigo para não perder a base legada.
10. **Lista Rápida**, **MRP Zerados (`MM60`)**, **Pedidos Pendentes (`ME2M`)** e utilitários locais como a **Calculadora de Tarugo** e **Diagnóstico / Substituição de Imagens de Referência** (para trocar um print de botão do SAP sem precisar recompilar o programa).

### Manual vs. Automatizado: quanto tempo economizava na prática?

Para dar uma noção real do impacto no dia a dia, montei uma comparação aproximada de quanto tempo cada rotina levava fazendo na mão contra o app automatizado:

| Rotina | Fazendo na mão | Automatizado | Detalhes |
| :--- | :--- | :--- | :--- |
| **Contagem Diária** | 3 a 4 min | 1 a 2 min | Era uma das rotinas mais simples na mão, mas rodava todo dia |
| **Contagem da Rua** | ~2 min | ~1 min | Metade do tempo e já saía pronta para imprimir |
| **Aviso de Recebimento** | 5 a 10 min | ~3 min (sempre) | Na mão variava bastante quando entravam muitos materiais; automatizado mantinha sempre o mesmo tempo |
| **Gerador de Etiquetas** | ~30 s por etiqueta (30 etiquetas = ~15 min) | 1 a 2 min (Python) / **~5 s com cache** (Rust + Tauri) | Maior ganho de todos: com os itens no cache SQLite, saía quase instantaneamente |
| **Material Sem Posição** | ~2 min | ~1 min | Corte pela metade, já filtrado |
| **Reservas Pendentes** | ~4 min | ~2 min | Cruzamento e filtros aplicados sem fórmula manual |
| **Adicionar/Alterar Posição (`MM02`)** | Mais rápido na mão | Mais devagar no automático | Aqui a ideia nunca foi ganhar na velocidade, mas **não precisar ficar mexendo no computador**. Eu só deixava rodando |
| **Relatório de EPIs e Fardamentos** | ~10 min | ~5 min | Já entregava as 3 abas prontas, formatadas e com os totais |

Olhando uma rotina isolada, pode até parecer poucos minutos. Mas somando várias unidades por dia, sem o desgaste mental de ficar montando `PROCV`, conferindo sinal negativo invertido e formatando planilha toda vez, a diferença no final da semana era absurda.

---

## Por que tentei abandonar o reconhecimento de imagem

Mesmo funcionando bem, qualquer automação baseada em *screenshot* e clique de mouse carrega dois problemas bem chatos:

1. **Você não pode mexer no computador enquanto está rodando.** Como a automação sequestra o mouse, o teclado e o foco da janela durante todo o processo, o PC fica travado para qualquer outra tarefa até o script terminar. Se clicar fora ou trocar de janela no meio, quebra tudo.
2. **Ela é cega para a estrutura real da tela.** Se o Windows mudar a escala de DPI de 100% para 125%, se o SAP trocar de tema, se surgir um popup inesperado ou se a janela perder o foco por meio segundo, o clique erra ou o detector fica esperando uma imagem que nunca vai aparecer.

O caminho clássico no mundo SAP seria usar **SAP GUI Scripting**. Eu até cheguei a entrar em contato com o pessoal de TI para ver a possibilidade de liberar esse recurso, mas eles explicaram que isso só poderia ser autorizado pela diretoria. Sabendo o quanto esse tipo de liberação corporativa costuma ser burocrático e desgastante de correr atrás, achei melhor nem insistir e decidi tentar outro caminho por conta própria.

Aí veio a ideia que parecia perfeita na teoria:

> *"E se, em vez de procurar PNG na tela, eu usar a API nativa de acessibilidade do Windows — **Microsoft UI Automation (UIA)** ou **MSAA** — para ler os campos, tabelas e botões do SAP diretamente?"*

Já aviso de antemão: **não deu certo para o que mais importava**. Mas, antes de descartar a ideia no achismo, eu quis testar de verdade e medir tudo com precisão.

---

## A saga do `sap-uia-diagnostic` (e por que UIA não salvou o dia)

Para não correr o risco de quebrar o aplicativo principal nem misturar código experimental com código de produção, criei um projeto **totalmente separado** chamado `sap-uia-diagnostic`, também em Rust + Tauri, mas conversando direto com as APIs Win32, COM `IUIAutomation` e `IAccessible` (MSAA), de forma **100% externa e read-only** (sem injeção de DLL e sem hook dentro do processo do SAP).

### Round 1: a falsa esperança

No primeiro teste contra uma sessão real do **SAP GUI 8.00 (64-bit, `saplogon.exe`)**, o diagnóstico até me empolgou:

* Detectou as janelas principais do SAP (`SAP_FRONTEND_SESSION`) sem esforço.
* Enxergou a barra de menu, o botão **Voltar**, os botões da barra de ferramentas e o **campo de comando** (aquele onde a gente digita `/nMB51`, `/nZMAR0005`, etc.).

O balde de água fria veio logo abaixo da barra de ferramentas: **o miolo inteiro da transação, onde ficam os formulários, campos de filtro e as tabelas ALV (como a lista de documentos de material), simplesmente não aparecia**.

A árvore inteira da janela no `ControlView` devolvia apenas **30 nós**, e a **User Area** (`AutomationId="100"`, classe `Afx:00007FF90C200000:1008`, ocupando 1584×671 pixels da tela) aparecia como uma caixa-preta opaca.

### Round 2: "deve ser o Modo de Acessibilidade desligado"... só que não

Minha primeira suspeita foi a mais óbvia: *"esqueci de ativar o Accessibility Mode no SAP GUI"*.

Errado. **O Modo de Acessibilidade já estava ligado.** O próprio inspetor de registro que coloquei no diagnóstico confirmou:

* `HKCU\Software\SAP\General\AccMode = "on"`
* `EnhancedTabChain = 1`
* `SymbolsAsLetters = 1`

Ou seja, mesmo com o SAP GUI 8.00 (64-bit) no tema Belize/Quartz configurado com acessibilidade ativa, a User Area continuava opaca para o UI Automation padrão.

### Round 3: o Deep Inspector da User Area (6 experimentos na unha)

Antes de desistir, resolvi tirar a prova dos nove. Implementei dentro do `sap-uia-diagnostic` um **User Area HWND Deep Inspector** mirando direto no handle da janela (HWND) da User Area, rodando seis experimentos independentes e gravando cada `HRESULT`, erro Win32 e resposta sem esconder nada:

1. **STA vs MTA em threads dedicadas:** inicializei COM separadamente em *Single-Threaded Apartment* e *Multi-Threaded Apartment* para descartar bug de marshaling cross-thread. Resultado: os `HRESULT`s, contagens de filhos e interfaces suportadas foram **100% idênticos**. O apartamento COM não era o problema.
2. **Envio direto de `WM_GETOBJECT`:** disparei `WM_GETOBJECT` para `UiaRootObjectId`, `OBJID_CLIENT`, `OBJID_WINDOW`, `OBJID_NATIVEOM`, `OBJID_CARET`, `OBJID_VSCROLL` e `OBJID_HSCROLL`. Resultado: **todos os 7 retornaram `0x0000000000000000` (zero `LRESULT`)**. A User Area não expõe um provedor UIA nativo, e o Windows cai no proxy genérico `Microsoft: MSAA Proxy (uiautomationcore.dll)`.
3. **Probe direto de MSAA (`AccessibleObjectFromWindow`, `AccessibleChildren`, `IEnumVARIANT`, `QueryInterface`/`QueryService`):**
   * `IAccessible2` retornou `E_NOINTERFACE` (`0x80004002`).
   * `IAccessible2` e `IAccessibleTable2` via `IServiceProvider::QueryService` retornaram `E_INVALIDARG` (`0x80070057`).
   * `IAccessible::get_accChild(1)` também retornou `0x80070057`.
   * Os únicos dois filhos expostos eram contêineres vazios chamados `Custom  Container` (`role=Window`).
4. **Inspeção dos HWNDs filhos Win32:** abriu a "boneca russa" de controles legados MFC/ActiveX dentro da User Area (`Custom Container Class` → `Shell Window Class` → `AfxOleControl140` → `AfxMDIFrame140` → `AfxFrameOrView140`), junto com `GridView.ocx` e `SAPfewin.OCX` carregados no processo. Vários desses HWNDs estavam invisíveis ou retornavam apenas nós genéricos sem células nem texto tabular.
5. **Focus & Hit-testing (grade 5×5 na área da tela):** o `AccessibleObjectFromPoint` pela grade inteira retornou só objetos genéricos sem texto nem valor. Além disso, o teste deixou claras duas limitações importantes do Windows: `SPI_GETSCREENREADER` estava `false` (vários caminhos legados de acessibilidade do SAP só "acordam" de verdade quando um leitor de tela ativo sinaliza `SPI_SETSCREENREADER` ou carrega uma extensão SRX) e qualquer janela sobreposta intercepta o hit-test.
6. **Checklist de comparação com `Inspect.exe` / Accessibility Insights** e compilação cruzada Linux → Windows (`cargo-xwin`): até para compilar o diagnóstico a partir do meu ambiente Linux usando `cargo-xwin` teve sua cota de perrengue, desde erros de *borrow checker* em Rust até mudanças de caminho do tipo `VARIANT` na crate `windows`.

### O veredito da investigação

No fim, o `sap-uia-diagnostic` não foi tempo perdido, muito pelo contrário. Ele me poupou semanas tentando reescrever o app principal em cima de uma premissa furada.

A conclusão prática foi bem clara: **no SAP GUI 8.00 64-bit sem SAP GUI Scripting, UIA/MSAA até detecta janelas e enxerga a barra superior e o campo de comando, mas não entrega acesso confiável ao conteúdo real das telas e tabelas ALV dentro da User Area**.

Para extrair dados em massa de transações como `ZMAR0005`, `MB51`, `MB25`, `ME5A` e `MM60`, continuar usando **automação visual + exportação nativa do SAP para a área de transferência** (com parsers robustos em Rust) segue sendo muito mais confiável e rápido do que tentar raspar controles MFC opacos.

---

## O que também deu errado no app principal (e como fui consertando)

Aceitando que o app principal continuaria no fluxo visual + clipboard, voltei o foco para os problemas reais que apareceram no uso diário.

### 1. O SAP muda o layout das colunas quando bem entende

No começo, o parser do `ZMAR0005` assumia posições fixas de coluna, exatamente como o script Python fazia. Bastou mudar o perfil de exibição no SAP para tudo desandar:

* Apareceu uma coluna `Cen.` na posição 0 deslocando todo mundo.
* Apareceu uma coluna inicial vazia (`||Material|...`).
* Em certos layouts, o SAP exporta **duas colunas com o cabeçalho `Material`** (uma com o código numérico e a outra com a descrição do item).

Reescrevi o parser (em Rust e no fallback TypeScript do preview) para resolver colunas pelo cabeçalho **mais** classificação estatística do conteúdo das linhas. Se houver ambiguidade real entre duas colunas parecidas, o app agora devolve um erro claro em vez de gerar planilha com código trocado pela descrição. Bem melhor, não acha?

### 2. Ordenação de posições quebrada (`D.100.01` vindo antes de `D.11.01`)

Como as posições de depósito eram ordenadas por comparação lexicográfica simples de string, acontecia o clássico pesadelo de inventário físico:

```text
Errado (lexicográfico): D.10.03 → D.10.04 → D.100.01 → D.100.02 → D.11.01
Certo (natural):        D.10.03 → D.10.04 → D.11.01  → D.100.01 → D.100.02
```

Implementei um comparador **natural alfanumérico** (tanto no backend Rust quanto no frontend TypeScript) que quebra os segmentos numéricos e compara numericamente, preservando os zeros à esquerda no texto original exibido, e apliquei em **Contagem Diária**, **Contagem da Rua** e **Gerador de Etiquetas**.

### 3. O recurso de P.O.P. inacabado

O visualizador de **P.O.P. (Procedimento Operacional Padrão)** acabou ficando incompleto por um motivo bem simples: era cansativo demais escrever e documentar todos os processos na mão. Em vez de deixar um item meio pronto no menu confundindo quem usava o sistema (ou deletar o código todo), ocultei o módulo da navegação principal e da ajuda, deixando o resto funcionando limpo.

---

## O que ficou de aprendizado

Olhando para trás agora que saí da empresa, esse projeto acabou sendo uma ótima aula de pragmatismo:

1. **Testar hipóteses fora do código principal vale ouro.** Criar o `sap-uia-diagnostic` separado me deu respostas concretas (com `HRESULT`, dump de HWNDs e relatórios JSON reais) sem contaminar o app que estava rodando no dia a dia.
2. **Nem sempre a solução "mais elegante na teoria" funciona no mundo corporativo.** UI Automation parecia muito mais limpo que template matching, mas contra controles MFC/ActiveX fechados do SAP GUI 8.00 sem Scripting, a realidade vence a teoria.
3. **Confiabilidade dos dados importa mais que feature nova.** Travar parsing ambíguo quando o SAP muda de layout e consertar a ordenação natural das posições evitava dor de cabeça real no fechamento de inventário.

No fim das contas, o projeto saiu de um conjunto de scripts Python frágeis para um executável nativo em Rust + Tauri com banco local, testes automatizados e bem menos surpresas no meio do expediente. E até as tentativas que não funcionaram ficaram registradas aqui como aprendizado (e código de diagnóstico pronto) para os próximos projetos.

Bem, é isso! Muito obrigado por acompanhar até aqui e até a próxima!
