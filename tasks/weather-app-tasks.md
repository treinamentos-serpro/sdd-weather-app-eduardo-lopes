# Backlog de Tarefas — Weather App

Este arquivo foi revisado para garantir granularidade, dependências explícitas e critérios verificáveis. Cada tarefa representa uma unidade pequena, rastreável à spec e testável de forma isolada.

---

## Entrega 1 — Fundamentos do domínio

### T-01 — Definir tipos do domínio
- Tipo: Data
- Descrição curta: Criar os contratos compartilhados de cidade, clima atual, previsão e unidade de exibição.
- Critérios de aceite:
  - `src/types/weather.ts` exporta `Unit`, `City`, `CurrentWeather`, `ForecastDay` e `WeatherData`.
  - Os campos e tipos refletem as estruturas de domínio definidas no plano e na API pública.
  - O arquivo não possui lógica de runtime e compila em strict mode.
  - Rastreio: FR1, FR2, FR3, FR4.
- Dependências: —
- Arquivos prováveis: `src/types/weather.ts`

### T-02 — Implementar conversão de temperatura
- Tipo: Data
- Descrição curta: Criar uma função pura para converter Celsius em Fahrenheit e formatar a exibição no domínio.
- Critérios de aceite:
  - `src/lib/temperature.ts` expõe operações determinísticas para conversão e formatação de temperatura.
  - Os valores de referência estão corretos: 0°C → 32°F, 100°C → 212°F e -40°C → -40°F.
  - A função não depende de DOM, fetch, estado global ou React.
  - Rastreio: FR4, AC4.1, AC4.2.
- Dependências: T-01
- Arquivos prováveis: `src/lib/temperature.ts`

### T-03 — Implementar o mapa de códigos meteorológicos
- Tipo: Data
- Descrição curta: Mapear os códigos WMO para texto e ícone em português com fallback seguro.
- Critérios de aceite:
  - `src/lib/weatherCodes.ts` retorna rótulos legíveis para os códigos principais da Open-Meteo.
  - Códigos desconhecidos usam fallback explícito e consistente.
  - O módulo é totalmente determinístico em qualquer execução.
  - Rastreio: FR2, FR3.
- Dependências: T-01
- Arquivos prováveis: `src/lib/weatherCodes.ts`

### T-04 — Implementar helpers de data e apresentação
- Tipo: Data
- Descrição curta: Centralizar a formatação de data, rótulos de dia e textos de apresentação da previsão.
- Critérios de aceite:
  - `src/lib/format.ts` expõe funções para labels de dia e datas.
  - A primeira previsão usa “Hoje”, a segunda usa “Amanhã” e as demais usam a abreviação do dia da semana.
  - O módulo é puro e não realiza chamadas remotas.
  - Rastreio: FR3, AC3.2.
- Dependências: T-01
- Arquivos prováveis: `src/lib/format.ts`

---

## Entrega 2 — Acesso a dados e orquestração

### T-05 — Definir a contract do geocoding no service
- Tipo: Data
- Descrição curta: Criar a função de busca por cidade com validação de entrada e configuração de request da API.
- Critérios de aceite:
  - `src/services/weatherService.ts` expõe `searchCities(name)`.
  - A função normaliza o texto e valida o comprimento esperado (2 a 80 caracteres após normalização).
  - O request usa `GET` e `AbortController` para controlar timeout e cancelamento.
  - Rastreio: FR1, AC1.2, AC1.4.
- Dependências: T-01
- Arquivos prováveis: `src/services/weatherService.ts`

### T-06 — Validar e mapear a resposta de geocoding
- Tipo: Data
- Descrição curta: Transformar a resposta da Open-Meteo em uma lista de cidades válidas, sem empilhar lógica de UI no service.
- Critérios de aceite:
  - A função `searchCities` ignora itens sem `id`, `name` ou coordenadas válidas.
  - O retorno respeita o limite máximo de cinco resultados e preserva a ordem da API.
  - Quando a lista é vazia ou inválida, o serviço sinaliza vazio/erro sem lançar exceção não tratada.
  - Rastreio: FR1, AC1.1, AC1.3, AC1.4.
- Dependências: T-05
- Arquivos prováveis: `src/services/weatherService.ts`

### T-07 — Definir a contract do forecast no service
- Tipo: Data
- Descrição curta: Criar a função que busca o clima atual e a previsão de cinco dias pela cidade selecionada.
- Critérios de aceite:
  - `src/services/weatherService.ts` expõe `getWeather(latitude, longitude)`.
  - A chamada inclui os parâmetros necessários para `current` e `daily`, com `forecast_days=5`.
  - O service monta a estrutura do domínio sem expor o payload bruto da API.
  - Rastreio: FR2, FR3, AC2.1, AC3.1.
- Dependências: T-01
- Arquivos prováveis: `src/services/weatherService.ts`

### T-08 — Validar e mapear a resposta de forecast
- Tipo: Data
- Descrição curta: Normalizar `current` e `daily`, tratando campos obrigatórios e dados parciais sem inventar valores.
- Critérios de aceite:
  - A função `getWeather` retorna `current` e exatamente cinco itens de previsão.
  - Campos obrigatórios ausentes geram erro do fluxo ou `unavailableReason` no dia afetado.
  - Dias incompletos continuam visíveis com indicação clara de indisponibilidade.
  - Rastreio: FR2, FR3, FR5, AC2.1, AC3.3, AC5.4.
- Dependências: T-07
- Arquivos prováveis: `src/services/weatherService.ts`

### T-09 — Implementar a máquina de estados do hook
- Tipo: Data
- Descrição curta: Criar o estado principal da aplicação para idle, loading, empty, error e success.
- Critérios de aceite:
  - `src/hooks/useWeather.ts` expõe `status`, `data`, `error`, `searchCities`, `selectCity` e `retry`.
  - O hook mantém dados anteriores até que a próxima resposta válida os substitua.
  - A transição entre estados é determinística e sem lógica de renderização.
  - Rastreio: FR5, AC5.2, AC5.3, AC5.4.
- Dependências: T-06, T-08
- Arquivos prováveis: `src/hooks/useWeather.ts`

### T-10 — Implementar a lógica de busca, seleção e retry
- Tipo: Data
- Descrição curta: Centralizar a interação do usuário com a busca, a escolha da cidade e a repetição da consulta em erro.
- Critérios de aceite:
  - O hook valida texto em 2 a 80 caracteres após normalização.
  - A seleção de cidade dispara a consulta meteorológica somente após confirmação explícita por clique ou Enter.
  - Retry reaproveita a última cidade válida e mantém o comportamento de loading/erro correto.
  - Rastreio: FR1, FR5, AC1.2, AC1.4, AC5.3, AC5.4.
- Dependências: T-09
- Arquivos prováveis: `src/hooks/useWeather.ts`

---

## Entrega 3 — Componentes e integração visual

### T-11 — Implementar os componentes de estado
- Tipo: UI
- Descrição curta: Criar os estados visuais de vazio, carregamento e erro para o fluxo da experiência.
- Critérios de aceite:
  - `src/components/states/EmptyState.tsx`, `LoadingState.tsx` e `ErrorState.tsx` existem e são reutilizáveis.
  - O estado de erro oferece ação de nova tentativa quando a operação puder ser repetida.
  - Os componentes usam texto em pt-BR, são acessíveis e representam estados distintos de forma inequívoca.
  - Rastreio: FR5, AC5.1, AC5.2, AC5.3.
- Dependências: T-09
- Arquivos prováveis: `src/components/states/*.tsx`

### T-12 — Implementar o campo de busca e a lista de sugestões
- Tipo: UI
- Descrição curta: Exibir input e resultados de geocoding com teclado e seleção explícita.
- Critérios de aceite:
  - `src/components/SearchBar.tsx` contém input, botão e lista de opções.
  - O formulário bloqueia envio com texto vazio, somente espaços ou fora do limite válido.
  - A seleção de cidade é confirmada por clique ou pela tecla Enter na opção ativa.
  - Rastreio: FR1, AC1.1, AC1.2, AC1.4.
- Dependências: T-10
- Arquivos prováveis: `src/components/SearchBar.tsx`

### T-13 — Implementar o painel do clima atual
- Tipo: UI
- Descrição curta: Renderizar as condições meteorológicas atuais e os seis campos obrigatórios do requisito.
- Critérios de aceite:
  - `src/components/CurrentWeather.tsx` mostra temperatura, condição, umidade, vento, pressão e precipitação.
  - A unidade ativa é aplicada corretamente sem nova consulta de rede.
  - O componente usa os campos do domínio e mantém responsividade mobile-first.
  - Rastreio: FR2, FR4, AC2.1, AC2.2, AC4.1, AC4.2.
- Dependências: T-02, T-03, T-10
- Arquivos prováveis: `src/components/CurrentWeather.tsx`

### T-14 — Implementar a lista e o card de previsão
- Tipo: UI
- Descrição curta: Construir a exibição da previsão de cinco dias em cards com dados diários.
- Critérios de aceite:
  - `src/components/ForecastList.tsx` e `src/components/ForecastCard.tsx` renderizam exatamente cinco dias.
  - Cada dia mostra mínima, máxima, condição, precipitação e vento máximo.
  - Quando o dia estiver incompleto, o componente exibe o motivo de indisponibilidade sem inventar valores.
  - Rastreio: FR3, FR4, AC3.1, AC3.2, AC3.3, AC4.1.
- Dependências: T-02, T-03, T-04, T-10
- Arquivos prováveis: `src/components/ForecastList.tsx`, `src/components/ForecastCard.tsx`

### T-15 — Implementar o toggle de unidade
- Tipo: UI
- Descrição curta: Permitir a alternância de Celsius e Fahrenheit sem nova busca de dados.
- Critérios de aceite:
  - `src/components/UnitToggle.tsx` intercala C/F com interação por mouse e teclado.
  - Temperatura, vento e precipitação mudam de unidade; pressão continua em hPa.
  - A cidade selecionada e os dados meteorológicos permanecem os mesmos, somente com representação visual alterada.
  - Rastreio: FR4, AC4.1, AC4.2, AC4.3.
- Dependências: T-02, T-10
- Arquivos prováveis: `src/components/UnitToggle.tsx`

### T-16 — Integrar a composição principal da página
- Tipo: UI
- Descrição curta: Montar a tela completa conectando busca, estados, clima atual, previsão e toggle de unidade.
- Critérios de aceite:
  - `src/App.tsx` compõe a interface principal do aplicativo.
  - A tela inicial mostra estado vazio e passa pelos estados de carregamento, sucesso e erro conforme a ação do usuário.
  - O layout continua funcional em mobile e desktop, com experiência coerente e sem blocos quebrados.
  - Rastreio: FR1, FR2, FR3, FR4, FR5, AC5.1, AC5.2, AC5.3.
- Dependências: T-11, T-12, T-13, T-14, T-15
- Arquivos prováveis: `src/App.tsx`, `src/styles/index.css`

---

## Entrega 4 — Testes

### T-17 — Cobrir conversão de unidade com testes unitários
- Tipo: Test
- Descrição curta: Validar a lógica de conversão de Celsius/Fahrenheit e a formatação dos valores exibidos.
- Critérios de aceite:
  - `tests/unit/temperature.test.ts` cobre casos de 0°C, 100°C, -40°C e conversões de temperatura com arredondamento esperado.
  - A suíte verifica que a conversão é determinística e não depende de DOM, API ou estado global.
  - Rastreio: FR4, AC4.1, AC4.2.
- Dependências: T-02
- Arquivos prováveis: `tests/unit/temperature.test.ts`

### T-18 — Cobrir o service com testes de fetch mockado
- Tipo: Test
- Descrição curta: Testar `searchCities` e `getWeather` simulando sucesso, erro, timeout e resposta parcial da API.
- Critérios de aceite:
  - `tests/unit/weatherService.test.ts` mocka `fetch` para cenários de sucesso, erro, timeout e resultado vazio.
  - A cobertura inclui validação de resposta parcial e rejeição de dados inválidos sem quebrar a UI.
  - Rastreio: FR1, FR2, FR3, FR5, AC1.2, AC2.1, AC3.3, AC5.3.
- Dependências: T-05, T-06, T-07, T-08
- Arquivos prováveis: `tests/unit/weatherService.test.ts`

### T-19 — Cobrir estados de loading, erro e vazio em componentes
- Tipo: Test
- Descrição curta: Garantir que os componentes de estado e a tela principal se comportem corretamente em cenários de carregamento e falha.
- Critérios de aceite:
  - `tests/unit/App.test.tsx` e `tests/unit/SearchBar.test.tsx` validam `loading`, `empty`, `error` e `retry`.
  - O teste confirma que elementos de carregamento não são exibidos como dados definitivos e que a ação de retry fica disponível.
  - Rastreio: FR5, AC5.1, AC5.2, AC5.3, AC5.4.
- Dependências: T-11, T-12, T-16
- Arquivos prováveis: `tests/unit/App.test.tsx`, `tests/unit/SearchBar.test.tsx`

### T-20 — Executar o fluxo E2E principal em desktop e mobile
- Tipo: Test
- Descrição curta: Simular a jornada do usuário com busca, seleção, visualização e troca de unidade, incluindo viewport mobile.
- Critérios de aceite:
  - O Playwright valida o fluxo principal: busca → seleção → clima atual → previsão → troca de unidade.
  - O cenário inclui viewport mobile e interceptação da API para manter o teste determinístico.
  - O teste finaliza com sucesso quando os dados esperados aparecem e a alternância de unidade é refletida na tela.
  - Rastreio: FR1, FR2, FR3, FR4, FR5, AC1.4, AC2.1, AC3.1, AC4.1, AC5.2.
- Dependências: T-16
- Arquivos prováveis: `tests/e2e/weather.spec.ts`, `playwright.config.ts`

---

## Entrega 5 — Hardening e resiliência

### T-21 — Revisar acessibilidade e foco da interface
- Tipo: Infra
- Descrição curta: Ajustar labels, foco, teclado e contraste para cumprir requisitos de acessibilidade.
- Critérios de aceite:
  - Controles principais possuem labels, names acessíveis e foco visível.
  - Busca, seleção, toggle e retry são operáveis por teclado.
  - O contraste e o idioma pt-BR atendem ao nível AA e às especificações de acessibilidade do produto.
  - Rastreio: NFR de acessibilidade e FR5.
- Dependências: T-16
- Arquivos prováveis: `src/components/**`, `src/App.tsx`, `src/styles/index.css`

### T-22 — Cobrir edge cases de rede, timeout e dados parciais
- Tipo: Infra
- Descrição curta: Garantir comportamento resiliente em falhas reais da API e dados incompletos.
- Critérios de aceite:
  - Timeout e falha de rede exibem mensagem clara sem travar a interface.
  - Quando há dados válidos anteriores, eles permanecem visíveis até que uma resposta nova e válida os substitua.
  - Dias incompletos mostram indisponibilidade sem inventar informação ou mascarar erro.
  - Rastreio: FR5, AC5.3, AC5.4, edge cases da spec.
- Dependências: T-08, T-09, T-11
- Arquivos prováveis: `src/services/weatherService.ts`, `src/hooks/useWeather.ts`, `src/components/states/ErrorState.tsx`

---

## Rastreabilidade resumida

| Requisito funcional | Critérios de aceite principais | Tarefas relacionadas | Status |
| --- | --- | --- | --- |
| FR1 — Busca de cidade | AC1.1, AC1.2, AC1.3, AC1.4 | T-05, T-06, T-10, T-12, T-18, T-20 | Coberto |
| FR2 — Clima atual | AC2.1, AC2.2 | T-07, T-08, T-13, T-18, T-20 | Coberto |
| FR3 — Previsão de cinco dias | AC3.1, AC3.2, AC3.3 | T-07, T-08, T-14, T-18, T-20 | Coberto |
| FR4 — Alternância de unidade | AC4.1, AC4.2, AC4.3 | T-02, T-13, T-15, T-17, T-20 | Coberto |
| FR5 — Estados da experiência | AC5.1, AC5.2, AC5.3, AC5.4 | T-09, T-11, T-16, T-19, T-21, T-22 | Coberto |

### Observação de cobertura

Nenhum requisito funcional da spec ficou sem tarefa correspondente no backlog atual. A cobertura de FR1 a FR5 foi mapeada para tarefas de dados, UI, testes e hardening, com dependências e ordem de execução respeitadas.

A revisão mantém a ordem recomendada pelo plano e deixa explícitas as tarefas de teste pedidas: conversão de unidade, service com mock de `fetch`, estados de UI e fluxo E2E com viewport mobile.

