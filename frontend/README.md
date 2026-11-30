# LEX frontend · Incrementos 13A–13D

Interface local do Plano B na branch `feat/frontend-contingencia`. A aplicação consome 62 endpoints da API Spring em `/api/v1` e usa a mesma origem para os cookies de sessão.

## Ambiente e instalação

Use Node.js 24 a partir de 24.11.0 com npm 11. A implementação foi verificada com Node 24.22.1 e npm 11.19.1 fornecidos pelo runtime ACP do IntelliJ. Ele precede no PATH o Node 24.11.0 e npm 11.6.1 observados em `C:\Program Files\nodejs` durante a revisão. As restrições de Node de toda a árvore travada aceitam 24.11.0. O typecheck e os 21 testes Vitest também passaram com o executável 24.11.0 do sistema. As dependências diretas e suas versões estão em [package.json](package.json).

```powershell
Set-Location frontend
npm ci
$env:LEX_API_TARGET = 'http://127.0.0.1:8080'
npm run dev
```

Abra a URL local apresentada pelo Vite. `LEX_API_TARGET` é uma variável do processo de desenvolvimento. O destino padrão é `http://127.0.0.1:8080`. O proxy preserva o caminho `/api`, cookies e cabeçalhos. Para configurações de máquina, também é possível usar `.env.local`, ignorado pelo Git.

### Backend local isolado

Use Java 21 e um banco PostgreSQL exclusivo para o frontend, com papel próprio. Para a suíte real, use `lex_frontend_13c` em um cluster de teste na porta 55473 e o backend na porta 18073. Execute os comandos abaixo a partir da raiz do repositório depois de provisionar esse banco. A variável `DB_PASSWORD` deve ser preenchida na sessão pelo seu mecanismo local de segredos.

```powershell
$env:DB_URL = 'jdbc:postgresql://127.0.0.1:55473/lex_frontend_13c'
$env:DB_USERNAME = 'lex_13a'
if (-not $env:DB_PASSWORD) { throw 'Configure DB_PASSWORD para a base isolada.' }
.\mvnw.cmd -DskipTests package
if ($LASTEXITCODE -ne 0) { throw 'Falha no empacotamento do backend.' }
java -jar target/lex-0.0.1-SNAPSHOT.jar --spring.profiles.active=local --server.address=127.0.0.1 --server.port=18073
```

O Flyway prepara a base exclusiva. O perfil `local` permite cookies por HTTP e deve ser usado em loopback apenas. Utilize dados fictícios. Reserve `lex_dev` para seu uso normal e `lex_test` para o script da suíte Java.

## Scripts

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Vite local com proxy. |
| `npm run typecheck` | TypeScript em modo estrito. |
| `npm run lint` | ESLint para TypeScript e regras de hooks. |
| `npm test` | Vitest, Testing Library e jsdom com respostas simuladas. |
| `npm run test:browser` | Playwright. Por padrão usa casos com respostas simuladas. |
| `npm run build` | Verificação de tipos e build estático em `dist/`. |
| `npm audit` | Consulta de avisos conhecidos na árvore instalada. |

Playwright usa Chromium instalado com `npx playwright install chromium` ou Edge já instalado com `LEX_BROWSER_CHANNEL=msedge`. A suíte real grava cadastros fictícios com um e-mail aleatório a cada execução. Use o ambiente isolado acima em outro terminal.

```powershell
Set-Location frontend
$env:LEX_API_TARGET = 'http://127.0.0.1:18073'
$env:LEX_E2E_LIVE = '1'
$env:LEX_BROWSER_CHANNEL = 'msedge'
npm run test:browser
Remove-Item Env:LEX_E2E_LIVE
```

As capturas ficam em `.validation/evidencias/13b/` e `.validation/evidencias/revisao-13a/` por padrão. Use `LEX_EVIDENCE_BATCH` para criar um subdiretório de execução. As evidências da revisão definitiva estão em `.validation/evidencias/revisao-final-13b/13b/` e `.validation/evidencias/revisao-final-13b/revisao-13a/`. Artefatos de falhas ficam em `test-results/`. Ambos os diretórios são ignorados.

## Organização

- `src/app` contém o roteamento e as políticas de cache. As rotas públicas são `/login` e `/cadastro`. As protegidas são `/`, `/empresas`, `/empresas/nova`, `/empresas/:id`, `/empresas/:id/editar` e `/conta`.
- `src/features/auth` contém os formulários e o provedor de sessão. `/auth/me` recupera a identidade e distingue ausência de sessão de indisponibilidade. O cliente carrega CSRF sob demanda, em memória, e invalida o token após login, logout, troca de senha ou 403 em escrita. Uma escrita recusada por 403 pode sondar a sessão com GET, sem reenviar a operação.
- `src/features/companies` contém cadastro, listagem paginada, consulta, edição, arquivamento, reativação e calendário. Os seletores usam respostas reais e chaves por usuário, empresa e exercício. A seleção fica em memória. Ao recarregar, o LEX recupera a sessão e escolhe novamente a primeira empresa ativa, o exercício aberto mais recente e a primeira competência aberta, com alternativas quando só há registros históricos.
- `src/components`, `src/layouts` e `src/styles` contêm a fundação visual. A sidebar usa faixa azul contínua com a variante negativa transparente. Login, cadastro e estados de sessão usam a variante positiva. [Origem e regras das variantes](../docs/identidade-visual.md#variantes-transparentes-de-interface) Em telas de até 850 px, o menu abre em diálogo nativo e o contexto começa recolhido com resumo de empresa, exercício, competência e situação. A expansão reutiliza a seleção em memória. Os PNGs transparentes são derivados para a web. O PNG principal conserva seus bytes. Inter e DM Serif Display são locais e os avisos OFL acompanham o build. Os pontos de mudança do layout são 850 px e 540 px.
- `src/lib/http.ts` centraliza JSON, 204, problemas HTTP, sinais de cancelamento e leitura binária para integrações posteriores. Formulários bloqueiam duplo envio e respeitam `Retry-After`. Se a escrita tiver resultado incerto, o usuário deve consultar o estado antes de reenviar.
- `src/lib/decimal.ts` mantém decimais como strings e usa `BigInt` apenas no agrupamento da parte inteira. Formata moeda, sinais e escalas em pt-BR sem arredondar. O cliente identifica os tokens inteiros de `numero`, `numeroLancamento` e `numeroContabil` no texto JSON e os lê como strings. Os demais campos mantêm sua representação de origem. Use UUID para referências.

## Resultado da revisão do 13A em 29/11/2026

Typecheck, lint e build aprovados. Vitest 5.1.2 aprovou 21 testes. Playwright 1.65.1 no Edge aprovou um cenário com a API real e dois com respostas simuladas. O npm audit reportou zero vulnerabilidades nessa execução. O fluxo real usou apenas `lex_frontend_13a`, em PostgreSQL 18.4 com schema V15. A revisão verificou teclado, Escape, retorno de foco, inércia do fundo do diálogo, preservação da competência e reflow nos quatro tamanhos de referência.

A seleção além da primeira página e as condições do calendário legado foram verificadas com respostas simuladas. A criação normal do calendário e a criação de sucessor foram verificadas com a API real. A revisão de acessibilidade foi dirigida às telas exercitadas. A leitura exata dos `Long` contábeis, registrada como requisito nessa revisão, foi integrada no 13B.

## 13B — Escrituração e relatórios

- `/plano-contas` consulta o plano e permite navegar na hierarquia ou buscar por código e descrição.
- `/lancamentos` lista registros com os filtros da API. `/lancamentos/novo` salva o cabeçalho e direciona ao editor. `/lancamentos/:empresaId/:id` consulta o estado persistido. A inclusão e a remoção de cada partida são comandos independentes. A confirmação ou o cancelamento requer revisão. Se a resposta de inclusão se perder, o editor consulta novamente o lançamento. O reenvio e a confirmação ficam bloqueados nesta sessão de edição enquanto a consulta não mostrar o resultado esperado. Uma consulta sem alterações pode ter ocorrido antes da gravação. A API não fornece um identificador do comando para correlacionar gravações concorrentes de conteúdo idêntico.
- `/lancamentos/:empresaId/:id/estornar` cria um estorno de origem elegível no contexto de destino. O servidor inverte as partidas e controla a reserva do original. O editor mantém a referência ao original por UUID.
- `/saldos-iniciais` permite registrar posição anterior no primeiro exercício aberto, sem movimentos escriturados. Os saldos ficam locais até a confirmação. A API valida a elegibilidade final.
- `/relatorios` consulta cinco documentos e usa os parâmetros efetivamente emitidos na exportação. O Histórico é disponibilizado em PDF e inclui os rascunhos ainda persistidos no recorte. O Razão usa o mesmo contrato para emissão individual e integral.

### Resultado da revisão do 13B em 29/11/2026

O 13B foi publicado em `ab1768ff8bf0268a99e98da02deee81c6d2f85fc`. Typecheck, lint, build, 26 testes Vitest e seis Playwright passaram, com dois cenários reais e quatro simulados. O cenário real usou PostgreSQL 18.4 isolado, schema V15. As asserções verificaram Diário, Balancete, Razão, BP e DRE. A diretriz posterior dispensa o modelo específico do professor, e RA06 tornou-se não aplicável. A estrutura da DRE, sua consulta e a exportação PDF permanecem obrigatórias. [Matriz acadêmica](../docs/validacao-backend.md#matriz-acadêmica)

As variantes transparentes foram aprovadas pelo desenvolvedor. A revisão verificou a aplicação do positivo nas superfícies claras e do negativo monocromático em creme nas superfícies azuis. O negativo adapta a versão já prevista no M.I.V. para fundo transparente. A atualização do PDF institucional foi cancelada. O manual de utilização segue pendente. [Identidade visual](../docs/identidade-visual.md)

### Contratos do 13B

Com prefixo `/api/v1`, `E` é `/empresas/{empresaId}`, `X` é `E/exercicios/{exercicioId}` e `L` é `E/lancamentos/{lancamentoId}`.

| Método | Caminhos novos no frontend |
| --- | --- |
| GET | `E/plano-contas`, `E/lancamentos`, `L` |
| POST | `E/lancamentos`, `L/partidas`, `L/confirmacao`, `L/estornos`, `E/estornos/{estornoId}/confirmacao`, `X/saldos-iniciais` |
| DELETE | `L/partidas/{partidaId}`, `L`, `E/estornos/{estornoId}` |
| GET | `X/relatorios/{diario,razao,balancete,bp,dre}` |
| GET | `X/relatorios/{historico,diario,razao,balancete,bp,dre}/pdf` |

São 23 contratos novos. A validação com o Edge usou duas jornadas reais, incluindo a regressão do 13A. O cenário do 13B conferiu cinco relatórios e sete downloads, contando as duas modalidades do Razão. Os cálculos oficiais de relatórios e a composição dos PDFs permanecem no backend. A UI calcula somente o resumo exato das partidas, para revisão. Em produção, o fallback SPA deve servir também as rotas do 13B, incluindo os detalhes por UUID. [Contratos completos](../docs/integracao-web.md)

## 13C — Operações, fechamento e auditoria

| Rotas | Fluxo |
| --- | --- |
| `/estoque`, `/estoque/produtos/:id`, `/estoque/inicial` | Catálogo, atividade, ficha, compra, venda, lotes de abertura e estornos. |
| `/patrimonio`, `/patrimonio/ativos/:id`, `/patrimonio/aquisicao`, `/patrimonio/inicial` | Lista, ficha, aquisição, disponibilidade, abertura e estorno especializado. |
| `/depreciacao` | Processamento por competência e acesso às fichas para apropriação individual e estorno. |
| `/fechamento` | Conciliação por data-base, encerramento mensal, anual e acesso explícito ao sucessor. |
| `/auditoria`, `/auditoria/pessoal` | Filtros, paginação e projeções de eventos empresariais e pessoais. |

### Contratos do 13C

Com prefixo `/api/v1`, `E` é `/empresas/{empresaId}`, `S` é `E/estoque`, `P` é `E/patrimonio` e `X` é `E/exercicios/{exercicioId}`.

| Método | Caminhos novos |
| --- | --- |
| GET | `S/produtos`, `S/produtos/{produtoId}` |
| PATCH | `S/produtos/{produtoId}` |
| POST | `S/produtos`, `S/compras`, `S/vendas`, `S/saldos-iniciais`, `S/movimentos/{movimentoId}/estornos` |
| GET | `P/ativos`, `P/ativos/{ativoId}` |
| POST | `P/ativos`, `P/ativos/{ativoId}/disponibilidade`, `P/saldos-iniciais`, `P/ativos/{ativoId}/estornos`, `P/ativos/{ativoId}/apropriacoes`, `P/depreciacao/processamentos`, `P/depreciacao/apropriacoes/{apropriacaoId}/estornos` |
| GET | `X/conciliacao`, `E/auditoria`, `/auditoria/pessoal` |
| POST | `X/periodos/{periodoId}/encerramento`, `X/encerramento` |

O 13C preserva os 40 contratos dos incrementos anteriores e acrescenta 22, totalizando 62 dos 64 disponíveis. As listagens retornam identificadores, datas, estado e vínculo com o exercício anterior, quando aplicável. A interface usa esses dados no contexto contábil, nas verificações e na navegação de continuidade. As duas consultas individuais são complementares.

### Precisão, recuperação e limites da consulta

- Quantidades e custos unitários de estoque preservam até seis e oito casas, respectivamente. A apresentação usa strings decimais e as referências contábeis continuam exatas. PEPS, CMV, depreciação, conciliação e transferências de encerramento vêm do servidor.
- A ficha de estoque recebe produto, saldo, movimentos e reversões. O endpoint não expõe o saldo de cada lote ou as alocações do PEPS.
- A abertura operacional usa uma abertura contábil confirmada. As importações complementam os controles auxiliares e referenciam a abertura. A ficha consulta o lançamento vinculado ao último movimento efetivo para oferecer estorno apenas quando sua origem e estado o permitem. Dezembro é encerrado na operação anual.
- Mutações são enviadas uma vez por confirmação, com os dados e o contexto originais. Se a resposta se perde, o bloqueio permanece na visita à rota e no contexto selecionado, inclusive ao alternar compra e venda. A tela oferece atualização das consultas e preserva o estado incerto mesmo que a primeira leitura ainda mostre o saldo antigo. O bloqueio fica em memória e se perde ao sair da rota, mudar o contexto contábil ou recarregar. Antes de repetir o comando, consulte a ficha, os lançamentos ou a auditoria. Idempotência distribuída exigiria garantias adicionais.
- A trilha de auditoria usa a projeção autorizada pela API. Operações anteriores à criação do evento correspondente podem não constar do histórico.
- Os cenários `operations.live.spec.ts` e `operations.mock.spec.ts` cobrem as jornadas novas. As capturas da API real ficam no grupo `13c`. Os casos simulados verificam escrita incerta, recuperação de consultas e paginação de auditoria.

O 13C está apto para commit. Typecheck, lint, build e 29 testes Vitest passaram. A rodada completa do Playwright aprovou quatro jornadas reais e seis simuladas. Na árvore final, as duas jornadas reais e as duas simuladas dos módulos operacionais foram reexecutadas e aprovadas. As reais usaram apenas `lex_frontend_13c` em PostgreSQL 18.4 com schema V15. As capturas operacionais da rodada final ficaram em `.validation/evidencias/13c-parecer-final/13c/`. Os 253 testes Java e o resultado de zero vulnerabilidades do npm audit são evidências anteriores.

- Estoque: vendas de R$ 360,00 com CMV de R$ 140,00, lucro bruto de R$ 220,00 por diferença e saldo de três unidades por R$ 60,00. O estorno restaurou 15 unidades e R$ 200,00.
- Patrimônio: aquisição de R$ 1.200,00, residual de R$ 120,00 e vida útil de 12 meses. A primeira apropriação foi de R$ 90,00, com líquido de R$ 1.110,00. O estorno zerou a depreciação acumulada, e o processamento de novembro reaplicou R$ 90,00.
- Integração: Diário e Balancete totalizaram R$ 5.170,00 em cada lado, o Razão mostrou R$ 60,00 em Mercadorias e o BP retornou ativo e PL de R$ 2.130,00, com diferença zero. O lucro de novembro foi R$ 130,00. Após encerrar novembro e apropriar R$ 90,00 em dezembro, o encerramento de 2025 transferiu R$ 40,00 e criou 2026, acessado por ação explícita.
- Importações: cinco unidades por R$ 50,00 e um terreno de R$ 500,00 foram vinculados ao UUID da mesma abertura. A listagem contábil mostrou somente a abertura. O estorno de aquisição foi verificado em um segundo terreno.

## Distribuição e próxima etapa

O Vite emite `dist/index.html`, `dist/assets/` com nomes versionados por hash e `dist/licencas/`. O 14A incorpora essa saída ao JAR e encaminha somente as rotas conhecidas para o HTML da SPA. A hospedagem prevista usa Windows, PostgreSQL local e Tailscale Funnel na mesma origem HTTPS. [Empacotamento e configuração](../docs/producao.md)

No 14A, passaram typecheck, lint, build, 29 testes Vitest e quatro jornadas reais Playwright no Edge contra o JAR. As seis jornadas simuladas foram reaproveitadas do 13D. O empacotamento está validado e a publicação segue pendente para o 14B.

Para repetir as jornadas reais contra o JAR, verifique primeiro a identidade do PostgreSQL descartável e inicie o artefato com o perfil `prod` e `--server.port=18073`. Em uma sessão de teste, configure `LEX_E2E_LIVE=1`, `LEX_E2E_PACKAGED=1`, `LEX_API_TARGET=http://127.0.0.1:18073` e, para Edge, `LEX_BROWSER_CHANNEL=msedge`. Execute `npm run test:browser` em `frontend/`. Esse modo aponta o navegador para o JAR e omite novas capturas das jornadas. A validação HTTPS pública pertence ao 14B.

O próximo incremento prepara a implantação no Windows e o teste de capacidade. O cadastro empresarial normal provisiona o plano e o calendário. A revisão acadêmica com usuários e a avaliação integral de acessibilidade dependem de evidência específica.

## 13D — Validação final

O 13D partiu do checkpoint publicado do 13C `2fb9f2e5ef1ce64abcc77f7694ed2bce3888c86b`. O frontend ficou apto para integração à main com 62 contratos. As consultas individuais de exercício e competência são complementares porque as listagens fornecem os campos necessários ao contexto, à validação das seleções e à continuidade.

- Estoque usa uma operação por vez, com atividade em ação secundária, entrada contextual para estorno e retorno de foco ao fechar o formulário. A resposta de compra ou venda distingue quantidade, valor comercial ou receita, custo e referência. O saldo atualizado exige leitura bem-sucedida da ficha que contenha o movimento confirmado.
- A regressão de escrita incerta verificou primeira leitura ainda antiga, atualização manual, fechamento e alternância do formulário sem reenvio. Uma resposta `429` mantém o `Retry-After` mesmo após fechar e reabrir o formulário na mesma visita. O estado é local à rota e ao contexto. Sair, mudar de contexto ou recarregar encerra essa proteção local. Consulte o estado efetivo antes de repetir o comando.
- Conciliação resume e filtra o diagnóstico recebido. Controles de fechamento ficam antes da tabela. Patrimônio destaca custo, depreciação acumulada e valor líquido. Auditoria mantém a consulta por código exato, incluindo códigos futuros, e por UUID.
- Tabelas preservam os cabeçalhos e o alinhamento de valores. Quando há excesso horizontal, a região recebe foco pelo teclado e apresenta uma instrução de rolagem. Erros de seleção de conta ficam associados ao campo correspondente.

Na árvore final passaram typecheck, lint, build, 29 Vitest e dez jornadas Playwright, quatro reais e seis simuladas, com zero falhas ou ignorados. O npm audit retornou zero vulnerabilidades. As jornadas reais usaram apenas `lex_frontend_13c`, PostgreSQL 18.4 e schema V15. Os 253 testes Java permanecem como evidência anterior.

A suíte percorreu autenticação, alteração de senha, cadastro de empresa, troca de contexto, abertura, plano, lançamentos, partidas, confirmações, cancelamentos, estornos e livros e demonstrações com os seis endpoints PDF. Também cobriu PEPS, importações, aquisição, depreciação, conciliação, fechamento, continuidade e auditoria. As regressões simuladas incluem empresa arquivada, recuperação de sessão e resposta incerta.

As capturas ficam em `.validation/evidencias/13d-validado/` e usam 1440 × 900, 1280 × 720, 768 × 1024 e 390 × 844 conforme a tela. A avaliação com referência em WCAG 2.2 AA combinou axe, teclado, foco, diálogo, rolagem, reflow e inspeção visual em telas representativas. Permanecem em aberto a avaliação em leitores de tela, a revisão manual de todos os critérios e a avaliação com usuários. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

RA06 segue não aplicável. A DRE e o PDF continuam no escopo. As variantes da marca e o PDF institucional foram preservados. O teste preliminar de conectividade HTTPS foi encerrado e a implantação efetiva permanece pendente, assim como o manual de utilização.
