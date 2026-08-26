# Especificação do Produto — Weather App

## Overview

O Weather App é uma aplicação web para consulta rápida de condições
meteorológicas. O usuário informa uma cidade, escolhe o resultado correto
quando houver homônimos e visualiza o clima atual e a previsão de cinco dias.

O produto atende principalmente duas necessidades:

- **Viajante planejador:** consultar a tendência dos próximos dias para
  organizar deslocamentos e atividades.
- **Decisor do dia a dia:** consultar rapidamente as condições atuais para
  decidir roupa, transporte e necessidade de guarda-chuva.

### Objetivos

- Permitir uma busca simples e desambiguada por cidade.
- Apresentar informações meteorológicas atuais e futuras de forma escaneável.
- Permitir a leitura dos valores em Celsius ou Fahrenheit.
- Comunicar claramente os estados de vazio, carregamento e erro.
- Oferecer uma experiência mobile-first, sem exigir conta ou chave de API.

## Functional Requirements

### FR1 — Busca de cidade

O sistema deve permitir que o usuário pesquise uma cidade por nome. A busca
deve aceitar texto digitado, consultar o serviço de geocoding público ao enviar
o formulário e exibir no máximo cinco resultados. O texto deve ser removido de
espaços nas extremidades e ter entre 2 e 80 caracteres após a normalização.
Cada resultado deve conter nome da cidade, país e coordenadas válidas e, quando
disponível, estado ou região. Os resultados devem ser exibidos na ordem de
relevância retornada pelo geocoding. O usuário deve confirmar explicitamente
um resultado por clique ou pela tecla Enter na opção ativa.

### FR2 — Clima atual

Após uma cidade válida ser selecionada, o sistema deve exibir as condições
atuais dessa localidade, incluindo temperatura, condição meteorológica,
umidade, vento, pressão e precipitação. A unidade da temperatura e das
grandezas dependentes de unidade deve ser coerente com a unidade selecionada.
O valor atual de precipitação representa o acumulado na última hora, conforme o
campo de precipitação atual da fonte de dados.
Os campos obrigatórios são todos os seis campos listados neste requisito.

### FR3 — Previsão de cinco dias

Após uma cidade válida ser selecionada, o sistema deve exibir a previsão de
cinco dias, contando o dia atual e os quatro dias seguintes. Cada dia deve
mostrar temperatura mínima e máxima, condição meteorológica, precipitação e
vento. As datas devem usar o fuso horário da cidade, com rótulo de dia da
semana abreviado e data. A precipitação diária deve representar o acumulado do
dia e o vento deve representar a velocidade máxima do dia.

### FR4 — Alternância de unidade

O sistema deve permitir alternar entre Celsius e Fahrenheit. A alteração deve
atualizar todos os valores meteorológicos que dependem de unidade, tanto no
clima atual quanto na previsão, sem exigir uma nova busca de cidade.

As unidades exibidas devem seguir esta regra: temperatura em °C ou °F, vento
em km/h ou mph, precipitação em mm ou in e pressão em hPa nas duas opções.
Condições meteorológicas, umidade, datas e horários não são convertidos.

### FR5 — Estados da experiência

O sistema deve comunicar de forma distinguível os estados de vazio, carregamento
e erro. O estado de erro deve informar o problema em linguagem clara e oferecer
uma ação para tentar novamente quando a operação puder ser repetida.
Durante uma nova tentativa, a interface deve manter dados válidos anteriores,
quando existirem, e só substituí-los após uma resposta válida.

## User Stories

- **US1:** Como **decisor do dia a dia**, quero buscar uma cidade pelo nome para saber rapidamente como me preparar para o dia. *(RF1)*
- **US2:** Como **viajante planejador**, quero escolher entre resultados de cidades homônimas para consultar o destino correto. *(RF1)*
- **US3:** Como **decisor do dia a dia**, quero ver o clima atual completo para decidir roupa, transporte e necessidade de guarda-chuva. *(RF2)*
- **US4:** Como **viajante planejador**, quero consultar a previsão de hoje e dos quatro dias seguintes para organizar minha semana ou viagem. *(RF3)*
- **US5:** Como **viajante planejador**, quero alternar entre Celsius e Fahrenheit para usar a unidade com a qual estou mais familiarizado. *(RF4)*
- **US6:** Como **decisor do dia a dia**, quero receber mensagens claras de carregamento, vazio e erro para saber o que está acontecendo e o que fazer em seguida. *(RF5)*

## Acceptance Criteria

Os critérios abaixo são verificáveis e estão vinculados diretamente aos
requisitos funcionais.

### FR1 — Busca de cidade

- **AC1.1:** **Given** que o usuário está no estado inicial, **When** digita um nome de cidade válido, **Then** o sistema apresenta resultados de geocoding correspondentes para seleção.
- **AC1.2:** **Given** que o formulário contém entre 2 e 80 caracteres após a normalização, **When** o usuário o envia, **Then** o sistema faz uma consulta de geocoding e exibe no máximo cinco opções.
- **AC1.3:** **Given** que existem cidades homônimas, **When** os resultados são apresentados, **Then** cada opção exibe nome da cidade, país, coordenadas e, quando disponível, estado ou região.
- **AC1.4:** **Given** que uma opção de cidade está ativa, **When** o usuário clica nela ou pressiona Enter, **Then** essa localidade é selecionada e o sistema inicia a consulta meteorológica.

### FR2 — Clima atual

- **AC2.1:** **Given** que uma cidade foi selecionada e os dados atuais foram carregados, **When** o painel de clima é exibido, **Then** ele mostra temperatura, condição meteorológica, umidade, vento, pressão e precipitação.
- **AC2.2:** **Given** que a unidade atual é Celsius, **When** o clima atual é exibido, **Then** temperatura, vento, precipitação e pressão aparecem em °C, km/h, mm e hPa, respectivamente.

### FR3 — Previsão de cinco dias

- **AC3.1:** **Given** que uma cidade foi selecionada e a previsão foi carregada, **When** o usuário visualiza a previsão, **Then** existem exatamente cinco dias, começando pelo dia atual.
- **AC3.2:** **Given** que uma cidade foi selecionada e a previsão foi carregada, **When** o usuário visualiza a previsão, **Then** os cinco dias usam o fuso da cidade e são rotulados com dia da semana abreviado e data.
- **AC3.3:** **Given** que um dia da previsão é exibido, **When** o usuário consulta esse dia, **Then** são mostrados mínima, máxima, condição, precipitação acumulada e vento máximo.

### FR4 — Alternância de unidade

- **AC4.1:** **Given** que os dados meteorológicos estão visíveis, **When** o usuário alterna de Celsius para Fahrenheit ou de Fahrenheit para Celsius, **Then** os valores atuais e todos os valores dos cinco dias são atualizados para a unidade escolhida.
- **AC4.2:** **Given** que os dados meteorológicos estão visíveis, **When** o usuário alterna de Celsius para Fahrenheit ou de Fahrenheit para Celsius, **Then** temperatura, vento e precipitação são convertidos para °F/mph/in ou °C/km/h/mm, pressão permanece em hPa e nenhuma nova consulta de rede é feita.
- **AC4.3:** **Given** que o usuário alterna a unidade, **When** a atualização termina, **Then** a cidade selecionada e os dados meteorológicos permanecem os mesmos, exceto pela representação das unidades.

### FR5 — Estados da experiência

- **AC5.1:** **Given** que nenhuma cidade foi pesquisada ou selecionada, **When** a tela inicial é exibida, **Then** o sistema mostra um estado vazio orientando o usuário a iniciar uma busca.
- **AC5.2:** **Given** que uma busca ou consulta meteorológica está em andamento, **When** o usuário aguarda a resposta, **Then** o sistema mostra um estado de carregamento e não apresenta os dados como se fossem definitivos.
- **AC5.3:** **Given** que uma operação falha, **When** o erro é apresentado, **Then** o sistema encerra o carregamento, mostra uma mensagem categorizada e exibe um controle acessível de nova tentativa quando a operação for recuperável.
- **AC5.4:** **Given** que existem dados meteorológicos válidos de uma consulta anterior, **When** uma nova tentativa é iniciada, **Then** esses dados permanecem visíveis até que uma resposta válida os substitua.

## Traceability

| User Story | Requisito funcional | Acceptance Criteria | Requisitos não funcionais relevantes |
| --- | --- | --- | --- |
| US1 | FR1 — Busca de cidade | AC1.1, AC1.2, AC1.4 | Performance, responsividade, acessibilidade, resiliência |
| US2 | FR1 — Busca de cidade | AC1.3, AC1.4 | Responsividade, acessibilidade |
| US3 | FR2 — Clima atual | AC2.1, AC2.2 | Responsividade, acessibilidade, fonte de dados |
| US4 | FR3 — Previsão de cinco dias | AC3.1, AC3.2, AC3.3 | Responsividade, acessibilidade, fonte de dados |
| US5 | FR4 — Alternância de unidade | AC4.1, AC4.2, AC4.3 | Performance, acessibilidade |
| US6 | FR5 — Estados da experiência | AC5.1, AC5.2, AC5.3, AC5.4 | Acessibilidade, resiliência, idioma |

## Non-Functional Requirements

- **Performance:** em dispositivo móvel de referência e rede 4G, a interface
  inicial deve estar interativa em menos de 2 segundos no percentil 75. Após o
  envio da busca, um indicador visual deve aparecer em até 100 ms. A troca de
  unidade deve ocorrer sem chamada de rede e em até 100 ms no percentil 95.
- **Responsividade:** a experiência deve ser mobile-first e permanecer
  utilizável em larguras de 320 px até desktop, sem perda de conteúdo ou
  controles inacessíveis.
- **Acessibilidade:** todas as funções principais devem ser operáveis por
  teclado; controles e estados devem ter nomes e roles semânticos; o foco deve
  ser perceptível; o contraste deve atender ao nível AA da WCAG 2.1. Loading,
  erro, ausência de resultados e chegada de resultados devem ser anunciados
  por leitores de tela. Após uma busca, o foco deve ir para a lista de
  resultados ou para a mensagem de estado correspondente.
- **Resiliência:** falhas de rede, timeout, indisponibilidade e limitação do
  serviço devem resultar em degradação graciosa e mensagem acionável, sem
  deixar a interface travada.
- **Fonte de dados:** a aplicação deve usar o serviço público Open-Meteo para
  geocoding e previsão, sem exigir chave de API.
- **Idioma:** textos visíveis da interface e mensagens ao usuário devem estar
  em pt-BR na versão inicial.
- **Navegadores:** o produto deve funcionar em navegadores modernos
  evergreen.
- **Limites de entrada:** o formulário deve aceitar de 2 a 80 caracteres após
  remover espaços nas extremidades e normalizar espaços repetidos.

## Edge Cases

- **Cidade inexistente:** quando o usuário pesquisar um nome que não representa
  uma cidade válida, o sistema deve informar que a cidade não foi encontrada,
  não carregar dados meteorológicos e permitir uma nova busca.
- **Input vazio:** quando o usuário enviar a busca sem texto ou apenas com
  espaços, o sistema não deve fazer uma chamada remota e deve solicitar que o
  usuário informe uma cidade.
- **Caracteres especiais:** nomes com acentos, hífen e outros caracteres
  válidos devem ser aceitos e pesquisados corretamente. Texto com caracteres
  de controle ou sem caracteres pesquisáveis deve ser rejeitado com orientação
  clara, sem quebrar a interface.
- **Falha de API:** quando o serviço de geocoding ou previsão retornar erro, o
  sistema deve encerrar o carregamento, mostrar uma mensagem clara, não exibir
  dados incompletos como atuais e oferecer nova tentativa quando aplicável. Se
  já houver dados válidos, eles devem permanecer visíveis e identificados como
  dados anteriores.
- **Timeout:** quando a API não responder dentro do tempo esperado, o sistema
  deve encerrar o carregamento, informar que a consulta expirou e oferecer
  nova tentativa.
- **Geocoding sem resultados:** quando o geocoding retornar uma lista vazia, o
  sistema deve mostrar uma mensagem de nenhum resultado, manter o usuário no
  fluxo de busca e permitir que ele pesquise outro nome.
- **Resposta parcial:** se faltarem dados obrigatórios do clima atual ou de um
  dia da previsão, a consulta deve ser considerada inválida para o painel
  afetado. O painel de clima atual deve exibir erro se qualquer campo
  obrigatório faltar; um dia incompleto deve exibir estado de dado
  indisponível, enquanto os demais dias válidos permanecem visíveis. Nenhum
  valor deve ser inventado.
- **Mudança de unidade durante carregamento:** a unidade escolhida deve ser
  aplicada aos dados quando eles chegarem, sem duplicar consultas.
- **Seleção repetida:** selecionar novamente a mesma cidade não deve criar
  conteúdo duplicado nem deixar múltiplos estados de carregamento visíveis.

## Assumptions

- A fonte de dados será Open-Meteo, conforme decisão registrada no discovery.
- A previsão de cinco dias inclui hoje e os quatro dias seguintes.
- Celsius é a unidade inicial.
- O uso é individual e não exige autenticação, conta ou persistência em
  servidor.
- Há conexão com a internet na maior parte do tempo, mas falhas de conexão são
  esperadas e devem ser tratadas pelos estados de erro; a aplicação não promete
  funcionamento offline.
- Não haverá geolocalização automática na versão inicial.
- A interface será disponibilizada em pt-BR.
- O serviço público poderá fornecer os dados necessários de geocoding e
  previsão sem uma chave de API.

## Risks

| Risco | Probabilidade | Impacto | Mitigação |
| --- | --- | --- | --- |
| Rate limiting ou indisponibilidade da API | Média | Alto | Mensagens de erro acionáveis e nova tentativa quando a operação for recuperável. |
| Cidade ambígua ou homônima | Alta | Médio | Exibir país e estado ou região nas opções de geocoding. |
| Inconsistência entre dispositivos | Média | Médio | Design mobile-first e validação em viewport mobile e desktop. |
| Falha de rede do usuário | Média | Médio | Estado de erro claro, encerramento de loading e ação de tentar novamente. |
| Conversão de unidade incorreta | Baixa | Alto | Definir conversões com precisão e validar os valores convertidos. |
| Dados meteorológicos ausentes ou alterados pela API | Média | Médio | Validar presença dos campos obrigatórios e comunicar dados indisponíveis. |

## Out of Scope

- Geolocalização automática baseada na posição do dispositivo.
- Login, contas de usuário ou perfis.
- Favoritos, histórico de buscas e persistência de preferências em servidor.
- Cache local da última consulta e suporte offline completo ou garantia de
  atualização sem conexão.
- Alertas meteorológicos, notificações push ou previsões horárias.
- Histórico meteorológico e comparação entre cidades.
- Integração com fontes de dados pagas ou exigência de chave de API.
- Internacionalização para idiomas além de pt-BR na versão inicial.

## Open Questions

As decisões necessárias para a primeira versão foram fechadas no discovery.
As perguntas abaixo permanecem como possíveis evoluções e não bloqueiam o
escopo desta especificação:

- A unidade escolhida deve permanecer após o recarregamento da página?
- A versão futura deve incluir previsão horária, alertas ou localização
  automática?
- O produto deverá oferecer outros idiomas além de pt-BR?

## Development Readiness

**Status: development-ready.** A especificação contém requisitos funcionais,
critérios de aceite testáveis, regras de unidade e data, limites de entrada,
comportamentos de erro, requisitos não funcionais mensuráveis e escopo da v1.
As questões abertas restantes tratam somente de evoluções futuras e não exigem
decisões adicionais para desenvolver a versão inicial.

## Critical Review

### Requisitos faltantes

- **Unidades das grandezas meteorológicas:** FR2 exige coerência de unidade,
  mas não define quais unidades devem ser usadas para temperatura, vento,
  pressão e precipitação. **Sugestão:** declarar explicitamente as unidades de
  cada campo em Celsius e Fahrenheit e quais campos são convertidos na troca.
- **Comportamento da busca:** FR1 não define quando a consulta deve ser
  iniciada nem como o usuário confirma uma sugestão. **Sugestão:** especificar
  que a busca ocorre ao enviar o formulário ou selecionar uma sugestão, que
  Enter confirma a opção ativa e que nenhuma consulta meteorológica ocorre
  antes da seleção de uma cidade.
- **Retry e dados anteriores:** FR5 menciona nova tentativa, mas não define se
  dados anteriores permanecem visíveis durante uma nova consulta. **Sugestão:**
  definir que a nova tentativa encerra o erro, mostra loading e substitui os
  dados somente após uma resposta válida.
- **Fuso horário e rotulagem dos dias:** FR3 exige cinco dias a partir de hoje,
  mas não define se as datas seguem o fuso da cidade consultada ou o do
  usuário, nem como cada dia é rotulado. **Sugestão:** adotar o fuso da cidade
  retornado pela API e definir o formato de rótulo, por exemplo, dia da semana
  abreviado com data.
- **Anúncio acessível de mudanças de estado:** o RNF de acessibilidade cobre
  teclado, roles e contraste, mas não exige que transições assíncronas sejam
  percebidas por leitores de tela. **Sugestão:** exigir que loading, erro e
  chegada de resultados sejam anunciados por região dinâmica e definir para
  onde o foco vai após uma busca.

### Ambiguidades

- **“Resposta percebida como instantânea”:** o RNF de performance não possui
  limite mensurável. **Sugestão:** definir um prazo de feedback visual, por
  exemplo, até 100 ms após o envio, e um prazo-alvo para retorno de resultados
  em condições de referência.
- **“Conexão típica” e carga inicial:** o limite de 2 segundos não informa
  ambiente, tamanho de amostra nem o que caracteriza a conclusão da carga.
  **Sugestão:** definir uma condição de teste, como dispositivo móvel de
  referência e rede 4G, e considerar a interface inicial pronta quando o campo
  de busca estiver interativo.
- **Resumo diário:** FR3 pede precipitação e vento por dia, mas não define se
  esses valores representam soma, média ou máximo. **Sugestão:** especificar a
  agregação e a unidade exibida para cada indicador diário.
- **Escopo de “caracteres válidos”:** o edge case não define como tratar
  caracteres de controle, texto excessivamente longo ou entrada composta
  apenas por símbolos. **Sugestão:** estabelecer limite de tamanho, normalização
  de espaços e mensagem para entrada sem caracteres pesquisáveis.
- **Definição de “dia atual”:** sem fuso definido, uma consulta próxima à
  virada do dia pode produzir listas diferentes. **Sugestão:** fixar a
  referência de data e usar um relógio controlável nos testes.
- **Momento da lista de sugestões:** o Overview sugere escolha apenas quando há
  homônimos, enquanto FR1 descreve seleção a partir de resultados em qualquer
  busca. **Sugestão:** definir uma regra única, preferencialmente sempre exibir
  a lista e exigir seleção explícita.

### Inconsistências

- **Resposta parcial:** o edge case permite “indicar a indisponibilidade” ou
  “tratar a resposta como erro”, deixando duas implementações válidas.
  **Sugestão:** escolher uma política única: exibir o painel com marcador de
  dado indisponível para campos opcionais e usar estado de erro quando faltar
  qualquer campo obrigatório.
- **Cache e resiliência:** a mitigação de riscos menciona cache leve, enquanto
  cache ainda aparece como questão aberta e o suporte offline está fora de
  escopo. **Sugestão:** declarar cache de última consulta como fora do escopo
  da v1 ou defini-lo como requisito, incluindo validade e comportamento quando
  a rede falhar.
- **Precipitação no clima atual:** FR2 exige precipitação, mas não esclarece se
  o valor é acumulado no dia, na hora atual ou outra janela. **Sugestão:**
  definir a janela temporal e a unidade do valor atual.
- **Ordenação de resultados:** a seção de questões abertas afirma que nada é
  bloqueante, mas a ordenação afeta diretamente FR1 e o limite de opções
  exibidas. **Sugestão:** mover a ordenação para requisito da v1, definindo
  critério e quantidade máxima de resultados.
- **Premissa de conectividade:** as premissas afirmam conexão disponível na
  maior parte do tempo, enquanto resiliência e edge cases tratam falhas como
  cenário obrigatório. **Sugestão:** reescrever a premissa deixando claro que
  a falha de rede é esperada e sempre tratada.

### Critérios de aceite fracos ou não verificáveis

- **FR1:** “resultados de geocoding correspondentes” não define o que conta
  como correspondência nem um limite de resultados. **Sugestão:** definir que
  cada resultado deve conter nome e coordenadas válidas, além de um limite
  máximo de opções exibidas.
- **FR2:** “unidades correspondentes a Celsius” não permite validar todos os
  campos. **Sugestão:** listar unidade esperada por campo e exemplos de valores
  ou regras de conversão para temperatura, vento, pressão e precipitação.
- **FR4:** “atualizados” não define a tolerância da conversão nem comprova que
  não houve nova requisição. **Sugestão:** exigir valores calculados a partir
  dos mesmos dados recebidos, tolerância numérica definida e nenhuma nova
  chamada de rede ao alternar a unidade.
- **FR5:** “mensagem clara” e “quando aplicável” são subjetivos. **Sugestão:**
  definir mensagens ou categorias mínimas por tipo de falha e exigir um botão
  de nova tentativa para erros recuperáveis, com nome acessível.
- **FR1:** “a seleção é confirmada” não indica o gatilho observável.
  **Sugestão:** descrever a confirmação por clique na sugestão ou Enter sobre a
  opção ativa.
- **FR3:** “começando pelo dia atual” fica instável sem fuso e relógio
  definidos. **Sugestão:** fixar o fuso da cidade e usar data controlada no
  teste para comparar os cinco rótulos esperados.
- **FR5:** “não apresenta os dados como se fossem definitivos” é subjetivo.
  **Sugestão:** exigir que, durante o loading, o indicador esteja visível e os
  painéis de clima atual e previsão não estejam presentes.