# LEX frontend · Incremento 13A

Interface local do Plano B na branch `feat/frontend-contingencia`. A aplicação consome 17 endpoints da API Spring em `/api/v1` e usa a mesma origem para os cookies de sessão.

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

Use Java 21 e um banco PostgreSQL exclusivo para o frontend, com papel próprio. Para a suíte real, use `lex_frontend_13a` em um cluster de teste na porta 55473 e o backend na porta 18073. Execute os comandos abaixo a partir da raiz do repositório depois de provisionar esse banco. A variável `DB_PASSWORD` deve ser preenchida na sessão pelo seu mecanismo local de segredos.

```powershell
$env:DB_URL = 'jdbc:postgresql://127.0.0.1:55473/lex_frontend_13a'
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

As capturas desta revisão ficam em `.validation/evidencias/revisao-13a/`. Artefatos de falhas ficam em `test-results/`. Ambos os diretórios são ignorados.

## Organização

- `src/app` contém o roteamento e as políticas de cache. As rotas públicas são `/login` e `/cadastro`. As protegidas são `/`, `/empresas`, `/empresas/nova`, `/empresas/:id`, `/empresas/:id/editar` e `/conta`.
- `src/features/auth` contém os formulários e o provedor de sessão. `/auth/me` recupera a identidade e distingue ausência de sessão de indisponibilidade. O cliente carrega CSRF sob demanda, em memória, e invalida o token após login, logout, troca de senha ou 403 em escrita. Uma escrita recusada por 403 pode sondar a sessão com GET, sem reenviar a operação.
- `src/features/companies` contém cadastro, listagem paginada, consulta, edição, arquivamento, reativação e calendário. Os seletores usam respostas reais e chaves por usuário, empresa e exercício. A seleção fica em memória. Ao recarregar, o LEX recupera a sessão e escolhe novamente a primeira empresa ativa, o exercício aberto mais recente e a primeira competência aberta, com alternativas quando só há registros históricos.
- `src/components`, `src/layouts` e `src/styles` contêm a fundação visual. A sidebar usa faixa azul contínua e placa creme. Em telas de até 850 px, o menu abre em diálogo nativo e o contexto começa recolhido com resumo de empresa, exercício, competência e situação. A expansão reutiliza a seleção em memória. O PNG oficial conserva seus bytes. Inter e DM Serif Display são locais e os avisos OFL acompanham o build. Os pontos de mudança do layout são 850 px e 540 px.
- `src/lib/http.ts` centraliza JSON, 204, problemas HTTP, sinais de cancelamento e leitura binária para integrações posteriores. Formulários bloqueiam duplo envio e respeitam `Retry-After`. Se a escrita tiver resultado incerto, o usuário deve consultar o estado antes de reenviar.
- `src/lib/decimal.ts` mantém decimais como strings e usa `BigInt` apenas no agrupamento da parte inteira. Formata moeda, sinais e escalas em pt-BR sem arredondar. O parser JSON comum ainda perde precisão em Java `Long` acima de `Number.MAX_SAFE_INTEGER`. A próxima integração deve usar UUID para referências e leitura exata para exibir números contábeis longos.

## Resultado da revisão em 29/11/2026

Typecheck, lint e build aprovados. Vitest 5.1.2 aprovou 21 testes. Playwright 1.65.1 no Edge aprovou um cenário com a API real e dois com respostas simuladas. O npm audit reportou zero vulnerabilidades nessa execução. O fluxo real usou apenas `lex_frontend_13a`, em PostgreSQL 18.4 com schema V15. A revisão verificou teclado, Escape, retorno de foco, inércia do fundo do diálogo, preservação da competência e reflow nos quatro tamanhos de referência.

A seleção além da primeira página e as condições do calendário legado foram verificadas com respostas simuladas. A criação normal do calendário e a criação de sucessor foram verificadas com a API real. A revisão de acessibilidade foi dirigida às telas exercitadas. O 13B precisa preservar os `Long` contábeis exatos e usar UUID para referências.

## Distribuição e próximos módulos

O Vite emite `dist/index.html`, `dist/assets/` com nomes versionados por hash e `dist/licencas/`. Para incorporar ao JAR, servir os estáticos na mesma origem HTTPS da API. O roteamento usa URLs SPA e requer fallback de navegação para `index.html` nas rotas conhecidas, inclusive em acesso direto e recarregamento. O fallback deve excluir a API e os recursos estáticos. A integração de produção exige autorização explícita das páginas e dos assets previstos na configuração vigente de negação padrão do Spring Security.

Plano de contas, abertura, escrituração, demonstrações e download de PDFs ficam para o 13B. Os demais módulos contábeis ficam para o 13C. Os componentes de navegação, contexto, erros e decimais podem ser reutilizados nessas etapas. Cadastro inicial e complementação de calendário legado usam seus comandos próprios quando aplicáveis. O cadastro empresarial normal já provisiona o plano e o calendário. A revisão acadêmica de usabilidade e a conformidade integral de acessibilidade dependem de avaliação subsequente.
