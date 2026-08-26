# Plano Técnico — Weather App

## Architecture

A aplicação será uma SPA React/Vite organizada em camadas simples:

```text
UI (components)
    -> orquestração e máquina de estados (useWeather)
        -> acesso remoto e mapeamento (weatherService)
            -> contratos de domínio (types)
Funções puras de conversão e formatação (lib)
```

- **Presentation:** componentes controlados exibem busca, sugestões, clima,
  previsão e estados de UI. Não fazem chamadas HTTP diretamente.
- **Orchestration:** um hook coordena busca, seleção, carregamento, retry e
  unidade selecionada.
- **Data access:** o service encapsula URLs, timeout, validação da resposta,
  mapeamento Open-Meteo e erros tipados.
- **Pure domain helpers:** conversão de unidades, descrição de códigos e
  formatação de data ficam em funções sem efeitos colaterais.

A unidade interna é sempre Celsius; a UI deriva a apresentação em Celsius ou
Fahrenheit. Isso atende FR4 sem novo request e permite testar conversões
isoladamente.

### Regras de dependência

- `components` podem importar `hooks`, `lib` e `types`, mas não `services` nem
  `fetch` diretamente.
- `hooks` podem importar `services`, `lib` e `types`; concentram efeitos
  assíncronos e não renderizam markup.
- `services` podem importar `types` e utilitários de parsing, mas não React ou
  componentes. O formato bruto da Open-Meteo termina nessa camada.
- `lib` contém funções puras e depende apenas de `types` quando necessário.
- `types` não possui dependências de runtime.

Essa direção mantém efeitos colaterais em dois pontos controlados: chamadas
remotas no service e coordenação de estado no hook. Um componente pode ser
testado com props fixas, o hook com services mockados e o service com `fetch`
mockado, sem montar a aplicação inteira.

## Tech Stack

- **TypeScript strict:** contratos explícitos para dados externos e estado.
- **React 19:** componentes funcionais e composição simples.
- **Vite:** SPA estática com build rápido e deploy sem backend.
- **Tailwind CSS:** estilos responsivos mobile-first, consistentes com o tema
  dark glassmorphism definido pelo projeto.
- **Open-Meteo:** geocoding e forecast públicos, sem chave de API.
- **Vitest + Testing Library:** testes unitários e de componentes.
- **Playwright:** fluxos E2E em desktop e viewport mobile.
- **Biome:** lint e formatação já definidos pelo projeto.

Não será introduzido gerenciador global de estado, cliente HTTP ou biblioteca
de cache. O volume de estado é local à tela e `fetch` com `AbortController`
atende aos requisitos de timeout e cancelamento.

## Project Structure

```text
src/
  App.tsx                         Composição da tela e estado de unidade
  components/
    SearchBar.tsx                 Campo, submit, sugestões e teclado
    CurrentWeather.tsx            Condições atuais
    ForecastList.tsx              Lista dos cinco dias
    ForecastCard.tsx              Dados de um dia
    UnitToggle.tsx                Controle Celsius/Fahrenheit
    states/                        Empty, loading e error states
  hooks/
    useWeather.ts                 Orquestração do fluxo e status
  services/
    weatherService.ts             Open-Meteo, timeout, validação e mapping
  lib/
    temperature.ts                Conversões puras C/F
    format.ts                      Datas, números e unidades
    weatherCodes.ts                Código Open-Meteo para condição legível
  types/
    weather.ts                    Contratos de domínio
  styles/
    index.css                     Tokens e estilos globais
```

O service não conhece componentes; os componentes não conhecem o formato bruto
da API. Essa fronteira permite mockar `fetch` e testar a UI com dados de domínio
estáveis.

### Responsabilidades e testes por camada

| Camada | Responsabilidade | Verificação principal |
| --- | --- | --- |
| `components` | Renderizar dados, controles, foco e estados acessíveis. | Testing Library com props e interações de teclado. |
| `hooks` | Coordenar busca, seleção, retry e transições de status. | Vitest com `searchCities` e `getWeather` mockados. |
| `services` | Montar requests, aplicar timeout, validar e mapear payloads. | Vitest com `fetch` mockado e respostas de sucesso/erro/parciais. |
| `lib` | Converter, formatar e traduzir códigos sem efeitos colaterais. | Testes unitários determinísticos de entradas e saídas. |
| `types` | Definir contratos compartilhados do domínio. | Verificação pelo TypeScript durante o build. |

## Data Model

Os contratos abaixo são a referência do domínio. O payload da API não deve ser
exposto aos componentes.

```ts
// Unidade escolhida para exibição das grandezas convertíveis.
type Unit = 'celsius' | 'fahrenheit';

interface City {
  id: number;                  // Identificador do resultado de geocoding.
  name: string;                // Nome da cidade.
  country: string;             // País da cidade.
  admin1?: string;             // Estado ou região, quando disponível.
  latitude: number;            // Latitude em graus decimais.
  longitude: number;           // Longitude em graus decimais.
}

interface CurrentWeather {
  time: string;                // Data/hora local da medição da cidade.
  temperature: number;         // temperature_2m, armazenada em °C.
  weatherCode: number;         // weather_code WMO da condição atual.
  humidity: number;             // relative_humidity_2m em %.
  windSpeed: number;            // wind_speed_10m em km/h.
  pressure: number;             // surface_pressure em hPa.
  precipitation: number;        // precipitation acumulada na última hora em mm.
}

interface ForecastDay {
  date: string;                 // time no formato YYYY-MM-DD no fuso da cidade.
  min: number | null;            // temperature_2m_min em °C; null se ausente.
  max: number | null;            // temperature_2m_max em °C; null se ausente.
  weatherCode: number | null;    // weather_code; null se ausente.
  precipitation: number | null;  // precipitation_sum em mm; null se ausente.
  windMax: number | null;        // wind_speed_10m_max em km/h; null se ausente.
  unavailableReason?: string;    // Motivo exibido quando o dia está incompleto.
}

interface WeatherData {
  city: City;                   // Cidade usada na consulta.
  timezone: string;             // Fuso retornado pela Open-Meteo.
  current: CurrentWeather;      // Condições atuais normalizadas.
  forecast: ForecastDay[];      // Cinco dias: hoje e os quatro seguintes.
}
```

Na apresentação, vento e precipitação são convertidos junto com temperatura:
`km/h -> mph` e `mm -> in`; pressão permanece em `hPa`, umidade em `%` e
condições meteorológicas são derivadas de `weatherCode`. A conversão deve
arredondar apenas na apresentação, mantendo os dados internos sem perda
desnecessária de precisão.

## Data Flow

```mermaid
flowchart TD
  A[Input de busca] --> B{Entrada válida?}
  B -- Não --> S[Hook de estado: erro de validação]
  B -- Sim --> C[Service de geocoding]
  C -- Lista vazia --> T[Hook de estado: empty]
  C -- Erro ou timeout --> U[Hook de estado: error]
  C -- Resultados até 5 --> D[Componentes: sugestões]
  D --> E[Seleção de cidade]
  E --> F[Service de forecast]
  F -- Erro ou timeout --> U
  F -- Campo atual obrigatório ausente --> V[Hook de estado: error]
  F -- Dia diário incompleto --> Q[Hook de estado: success com dia indisponível]
  F -- WeatherData válido --> W[Hook de estado: success]
  W --> X[Componentes: clima atual e previsão]
  W --> Y[Componentes: UnitToggle deriva C/F sem novo request]
  Q --> X
  Q --> Y
  S --> Z[Componentes: mensagem de validação]
  T --> Z
  U --> Z
  V --> Z
```

1. `SearchBar` envia o texto normalizado ao hook.
2. O hook valida limites de 2 a 80 caracteres antes de chamar o service.
3. `searchCities` retorna no máximo cinco cidades na ordem de relevância da
   API; nenhuma cidade é escolhida automaticamente.
4. A seleção explícita passa `City` ao hook, que chama `getWeather`.
5. O service monta `WeatherData` após validar os campos atuais obrigatórios e
  cinco datas diárias; campos ausentes de um dia viram `null` e o dia recebe
  `unavailableReason`.
6. O hook publica o status e os dados aos componentes.
7. A troca de unidade apenas deriva valores de `WeatherData`, sem rede.

## External APIs

### Geocoding

- **URL:** `https://geocoding-api.open-meteo.com/v1/search`
- **Método:** `GET`.
- **Parâmetros:**
  - `name`: texto normalizado da busca.
  - `count=5`: limita a resposta às cinco primeiras opções.
  - `language=pt`: solicita nomes e metadados em português quando disponíveis.
  - `format=json`: formato da resposta.
- **Resposta resumida:**

```json
{
  "results": [
    {
      "id": 3439525,
      "name": "Brasília",
      "country": "Brazil",
      "admin1": "Federal District",
      "latitude": -15.79,
      "longitude": -47.88
    }
  ]
}
```

Mapeamento para `City`:

| Open-Meteo | `City` |
| --- | --- |
| `id` | `id` |
| `name` | `name` |
| `country` | `country` |
| `admin1` | `admin1` opcional |
| `latitude` | `latitude` |
| `longitude` | `longitude` |

`results` ausente ou vazio vira estado `empty`; item sem id, nome ou
coordenadas válidas torna a resposta inválida. A ordem recebida é preservada
para respeitar a relevância do geocoding.

### Forecast

- **URL:** `https://api.open-meteo.com/v1/forecast`
- **Método:** `GET`.
- **Parâmetros:**
  - `latitude` e `longitude`: coordenadas da `City` selecionada.
  - `current`: `temperature_2m`, `relative_humidity_2m`,
    `wind_speed_10m`, `surface_pressure`, `precipitation` e `weather_code`.
  - `daily`: `weather_code`, `temperature_2m_max`, `temperature_2m_min`,
    `precipitation_sum` e `wind_speed_10m_max`.
  - `forecast_days=5`: retorna hoje e os quatro dias seguintes.
  - `timezone=auto`: calcula datas e horários no fuso das coordenadas.
  - `temperature_unit=celsius`, `wind_speed_unit=kmh` e
    `precipitation_unit=mm`: fixam as unidades internas do domínio.
- **Resposta resumida:**

```json
{
  "timezone": "America/Sao_Paulo",
  "current": {
    "time": "2026-08-26T10:00",
    "temperature_2m": 19.4,
    "relative_humidity_2m": 62,
    "wind_speed_10m": 12.1,
    "surface_pressure": 1015.2,
    "precipitation": 0,
    "weather_code": 1
  },
  "daily": {
    "time": ["2026-08-26", "2026-08-27", "2026-08-28", "2026-08-29", "2026-08-30"],
    "temperature_2m_min": [15.1, 16.0, 17.2, 15.8, 14.9],
    "temperature_2m_max": [25.3, 26.1, 27.0, 24.8, 23.7],
    "weather_code": [1, 2, 3, 61, 2],
    "precipitation_sum": [0, 0.2, 1.8, 4.2, 0],
    "wind_speed_10m_max": [21.4, 18.6, 24.0, 29.1, 20.3]
  }
}
```

Mapeamento para `CurrentWeather`:

| Open-Meteo | `CurrentWeather` | Unidade interna |
| --- | --- | --- |
| `time` | `time` | ISO local retornado pela API |
| `temperature_2m` | `temperature` | °C |
| `weather_code` | `weatherCode` | código WMO |
| `relative_humidity_2m` | `humidity` | % |
| `wind_speed_10m` | `windSpeed` | km/h |
| `surface_pressure` | `pressure` | hPa |
| `precipitation` | `precipitation` | mm na última hora |

Mapeamento para `ForecastDay`: para cada índice `i` entre `0` e `4`, combinar
`daily.time[i]`, `daily.temperature_2m_min[i]`,
`daily.temperature_2m_max[i]`, `daily.weather_code[i]`,
`daily.precipitation_sum[i]` e `daily.wind_speed_10m_max[i]`. Esses valores
formam respectivamente `date`, `min`, `max`, `weatherCode`, `precipitation` e
`windMax`.

O campo `timezone` da resposta mapeia para `WeatherData.timezone`. A validação
exige `timezone`, todos os campos atuais e cinco datas diárias. Arrays diários
devem ter pelo menos cinco posições; campos ausentes em um índice não podem
ser substituídos por valores inventados e produzem um `ForecastDay` indisponível.

## State Management

Todo o estado da tela vive no hook `useWeather`, incluindo `unit`, para evitar
duas fontes de verdade. `App` apenas consome o retorno do hook e distribui
props aos componentes. Não há estado global.

```ts
type WeatherStatus = 'idle' | 'loading' | 'success' | 'error' | 'empty';

interface WeatherState {
  status: WeatherStatus;
  query: string;
  cities: City[];
  selectedCity: City | null;
  data: WeatherData | null;
  error: WeatherError | null;
  unit: Unit;
}
```

`data` contém somente valores normalizados em unidades internas. A UI não
persiste valores convertidos; cada renderização deriva um view model conforme
`unit`:

- `celsius`: temperatura em °C, vento em km/h e precipitação em mm.
- `fahrenheit`: temperatura pela regra `C * 9 / 5 + 32`, vento por
  `km/h / 1.609344` e precipitação por `mm / 25.4`.
- Pressão permanece em hPa, umidade em % e códigos/datas não mudam.
- Arredondamento ocorre somente no texto exibido; a fonte de `data` não é
  mutada.

O componente `UnitToggle` chama uma transição local de unidade. Essa transição
  não chama `searchCities` nem `getWeather` e não altera `selectedCity` ou
  `data`.

### Estados explícitos

| Estado | Quando ocorre | Dados e UI esperados |
| --- | --- | --- |
| `idle` | Primeira abertura ou após limpar a busca. | Sem clima; formulário e orientação inicial visíveis. |
| `loading` | Busca de geocoding ou forecast em andamento. | Indicador acessível visível; dados novos ainda não são apresentados. |
| `success` | Forecast válido foi normalizado; alguns dias podem estar indisponíveis. | Cidade, clima atual e exatamente cinco dias, com indisponibilidade sinalizada quando necessário. |
| `empty` | Geocoding retornou zero resultados. | Mensagem de nenhum resultado; formulário continua disponível. |
| `error` | Rede, timeout, HTTP ou resposta inválida. | Mensagem categorizada, retry quando recuperável; dados anteriores podem permanecer. |

Transições principais:

- `idle -> loading` ao enviar busca válida ou selecionar cidade.
- `loading -> empty` para geocoding sem resultados.
- `loading -> success` após forecast válido.
- `loading -> error` em rede, timeout, HTTP inválido ou campo atual obrigatório
  ausente.
- `loading -> success` com dia indisponível quando apenas campos de um dia
  diário estiverem ausentes.
- `error -> loading` no retry.
- `success -> success` ao alternar unidade, sem request.

Uma busca válida sempre limpa a lista de sugestões anterior. A seleção de uma
cidade é explícita; o primeiro resultado não é carregado automaticamente.

Uma busca nova limpa sugestões antigas, mas dados meteorológicos válidos podem
permanecer visíveis durante retry, conforme FR5. Respostas obsoletas não devem
substituir uma seleção mais recente; requests anteriores devem ser cancelados
ou ignorados por identificador de consulta.

## Error Handling

`WeatherServiceError` deve carregar uma categoria estável e mensagem pt-BR:

```ts
type WeatherErrorKind =
  | 'validation'
  | 'no-results'
  | 'network'
  | 'timeout'
  | 'api'
  | 'invalid-response';

interface WeatherError {
  kind: WeatherErrorKind;
  message: string;
  retryable: boolean;
}
```

- **Validação:** não faz request; orienta o intervalo de 2 a 80 caracteres.
- **Nenhum resultado de geocoding:** estado `empty`, foco na mensagem ou campo
  de busca; não é tratado como falha técnica.
- **Rede:** estado `error` com mensagem para verificar a conexão e botão
  acessível de retry.
- **API/HTTP:** estado `error` com mensagem categorizada. Retry é permitido
  para falhas potencialmente temporárias; respostas 4xx não recuperáveis não
  devem gerar repetição automática.
- **Resposta parcial:** erro no clima atual se faltar qualquer campo obrigatório;
  dia incompleto recebe estado de indisponível e os demais dias continuam
  visíveis. Nenhum campo ausente recebe valor padrão silencioso.
- **Retry:** mantém dados anteriores válidos, mostra loading e substitui os
  dados apenas após sucesso.
- **Timeout:** `AbortController` com limite de 10 segundos; muda para `error`
  com mensagem específica e retry; o timer deve ser limpo em sucesso, erro ou
  cancelamento.

Todos os estados assíncronos devem usar regiões dinâmicas acessíveis; após a
busca, o foco vai para resultados ou mensagem correspondente. A UI nunca deve
ficar em loading indefinidamente.

## Testing Strategy

Os testes seguem a pirâmide: a maior parte será unitária e determinística,
com testes de integração do hook/componentes e poucos fluxos E2E. Cada teste
deve verificar comportamento observável ou contrato, não detalhes internos de
implementação.

### Vitest e Testing Library

- **Funções puras:** conversões C/F, km/h/mph e mm/in, valores negativos e
  decimais, arredondamento, formatação pt-BR e mapeamento de códigos WMO.
  Verificar também que a entrada não é mutada e que a conversão inversa mantém
  tolerância numérica definida.
- **Service de geocoding:** mock de `fetch` para sucesso, lista vazia, HTTP
  error, rede, timeout, item sem coordenada e nomes com acentos. Verificar URL,
  encoding, `count=5`, idioma e mapeamento para `City`.
- **Service de forecast:** mockar payload válido de cinco dias, HTTP error,
  rede, timeout, `current` ausente, `daily` ausente e arrays inconsistentes.
  Verificar parâmetros `current`, `daily`, `timezone=auto`, unidades internas,
  `forecast_days=5`, mapeamento por índice e ausência de API key.
- **Hook:** testar as transições `idle/loading/empty/success/error`, seleção
  explícita, retry preservando dados, erro categorizado, descarte de resposta
  obsoleta e troca de unidade sem novo request.
- **Componentes:** testar submit, normalização, limites de 2 a 80 caracteres,
  seleção por clique e teclado, labels/roles, foco, regiões dinâmicas e os
  estados vazio/loading/erro/sucesso. Com dados fixos, verificar todos os
  campos atuais, cinco cards e as unidades renderizadas.

As respostas da Open-Meteo serão mantidas em fixtures pequenas e válidas. O
`fetch` será substituído por mock por teste e restaurado ao final; nenhum teste
unitário dependerá da rede real.

### Playwright

- Interceptar os endpoints com `page.route` e respostas controladas para manter
  o CI determinístico.
- Fluxo feliz: buscar cidade, selecionar sugestão e verificar cidade, clima
  atual e exatamente cinco dias.
- Desambiguação: exibir homônimos, selecionar a segunda opção e confirmar que
  as coordenadas usadas pertencem a ela.
- Unidade: alternar C/F, verificar temperatura/vento/precipitação e confirmar
  que não houve nova chamada ao endpoint de forecast.
- Estados: validar tela inicial vazia, geocoding sem resultados, loading,
  resposta parcial, erro de API, timeout e retry.
- Acessibilidade básica: navegar pela busca e sugestões apenas com teclado,
  verificar nomes acessíveis e foco após sucesso, vazio e erro.
- Responsividade: executar o fluxo principal em largura de 320 px e viewport
  desktop, verificando que controles permanecem visíveis e não há overflow
  horizontal.

Os critérios de aceite são a matriz de cobertura: AC1.x para busca, AC2.x para
clima atual, AC3.x para previsão, AC4.x para unidades e AC5.x para estados.

### Gate de qualidade

Antes de considerar a implementação concluída, executar `pnpm lint`,
`pnpm build`, `pnpm test` e `pnpm test:e2e`. Falhas de rede real não devem
causar instabilidade no CI; por isso, os E2E usam mocks de API.

## Risks & Trade-offs

| Decisão | Benefício | Trade-off / alternativa considerada |
| --- | --- | --- |
| Open-Meteo sem backend | Deploy estático e sem chave | Dependência de disponibilidade/rate limit; erros e retry claros. |
| `fetch` nativo | Poucas dependências e fácil mock | Timeout e parsing precisam ser padronizados no service. |
| Estado local em hook | Simplicidade adequada a uma tela | Não serve para múltiplas telas; adicionar store só se o escopo crescer. |
| Celsius interno e conversão na UI | Alternância instantânea e sem request | Exige disciplina para não converter duas vezes; tipos e testes cobrem a regra. |
| `timezone=auto` | Datas corretas para a cidade | Testes precisam fixar relógio e timezone no payload. |
| Seleção explícita de cidade | Evita forecast do resultado errado | Adiciona um passo à UX; teclado e lista de sugestões reduzem atrito. |
| Sem cache/offline na v1 | Menor complexidade e escopo claro | Falhas não exibem dados antigos salvo durante retry; cache pode ser evolução. |
| Validação estrita de payload | Evita valores inventados | Um campo ausente reduz conteúdo; tratar dia incompleto isoladamente quando possível. |
| Fixtures e rotas mockadas nos E2E | Execução rápida e determinística | Não substitui teste manual de integração real; manter smoke test real opcional fora do CI. |
| Vitest + Testing Library | Feedback rápido e testes próximos do comportamento | Não valida navegador real; Playwright cobre integração e teclado. |
| Playwright apenas nos fluxos críticos | Menor custo e manutenção | Cobertura visual detalhada fica fora do plano; priorizar estados e viewport mínimo. |

O plano atende RF1-RF5 e RNF1-RNF6 da spec. Não inclui autenticação,
geolocalização automática, favoritos, histórico, previsão horária, alertas,
internacionalização ou suporte offline, conforme `Out of Scope`.