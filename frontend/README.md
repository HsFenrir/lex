# LEX frontend · Incrementos 13A e 13B

Interface local do Plano B na branch `feat/frontend-contingencia`. A aplicação consome 40 endpoints da API Spring em `/api/v1` e usa a mesma origem para os cookies de sessão.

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

Use Java 21 e um banco PostgreSQL exclusivo para o frontend, com papel próprio. Para a suíte real, use `lex_frontend_13b` em um cluster de teste na porta 55473 e o backend na porta 18073. Execute os comandos abaixo a partir da raiz do repositório depois de provisionar esse banco. A variável `DB_PASSWORD` deve ser preenchida na sessão pelo seu mecanismo local de segredos.

```powershell
$env:DB_URL = 'jdbc:postgresql://127.0.0.1:55473/lex_frontend_13b'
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

Typecheck, lint, build, 26 testes Vitest e seis Playwright aprovados, com dois cenários reais e quatro simulados. O cenário real usa PostgreSQL 18.4 isolado, schema V15. As asserções verificam os totais no Diário e Balancete, saldo de Caixa no Razão, ativo e PL no BP e resultado líquido na DRE. A verificação de RA06 depende do modelo acadêmico do professor, que permanece indisponível.

As variantes transparentes foram aprovadas pelo desenvolvedor. A revisão verificou a aplicação do positivo nas superfícies claras e do negativo nas superfícies azuis. O incremento 15 atualizará o manual oficial e distinguirá a nova aplicação do estudo monocromático negativo. [Identidade visual](../docs/identidade-visual.md)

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

## Distribuição e próximos módulos

O Vite emite `dist/index.html`, `dist/assets/` com nomes versionados por hash e `dist/licencas/`. Para incorporar ao JAR, servir os estáticos na mesma origem HTTPS da API. O roteamento usa URLs SPA e requer fallback de navegação para `index.html` nas rotas conhecidas, inclusive em acesso direto e recarregamento. O fallback deve excluir a API e os recursos estáticos. A integração de produção exige autorização explícita das páginas e dos assets previstos na configuração vigente de negação padrão do Spring Security.

O 13B integra plano de contas, abertura, escrituração, demonstrações e PDFs. O 13C poderá reutilizar contexto, consultas por empresa, campos decimais, referências exatas e downloads autenticados em estoque, patrimônio, depreciação, fechamento e auditoria. Os componentes de navegação, contexto, erros e decimais podem ser reutilizados nessas etapas. Cadastro inicial e complementação de calendário legado usam seus comandos próprios quando aplicáveis. O cadastro empresarial normal já provisiona o plano e o calendário. A revisão acadêmica de usabilidade e a conformidade integral de acessibilidade dependem de avaliação subsequente.
