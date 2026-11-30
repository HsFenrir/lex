# Empacotamento e execução do LEX

O PR #1 integrou o frontend 13D à `main` no checkpoint `789f1fe74e1892beda0e5615d66823ea0c2a703f`. O 14A prepara a distribuição em um JAR Spring Boot, com React e API na mesma origem.

## Gerar o artefato

Na raiz do repositório, com PowerShell, JDK 21, Node 24 compatível com `frontend/package.json` e npm:

```powershell
.\scripts\package-prod.ps1 -Offline
```

O script instala dependências pelo lockfile com `npm ci`, executa o build de produção, verifica os arquivos emitidos e roda `mvnw.cmd -Pdistribuicao -DskipTests clean package`. A saída limpa do Vite vai para `BOOT-INF/classes/static/` com HTML, JavaScript, CSS, fontes, logos da marca e avisos de licença. Source maps ficam desabilitados. O script verifica as entradas do JAR e imprime caminho, tamanho e SHA-256. Use `-Offline` quando as dependências Maven estiverem em cache. O npm usa seu cache e registry configurados.

O artefato fica em `target/lex-0.0.1-SNAPSHOT.jar`. O JAR validado tinha 65.742.274 bytes. Antes da suíte oficial, o desenvolvedor conferiu o SHA-256 `F33C3C879D489DD1C8BA01515F8F3BCAFCAB53D8B6992E566B0AF64935BD4E65`. O `clean` da suíte removeu o artefato de `target`. Reexecute o empacotamento antes da implantação.

## Configuração externa e execução

| Variável | Valor ou finalidade |
|---|---|
| `DB_URL` | Obrigatória. Destino previsto `jdbc:postgresql://127.0.0.1:5432/lex_prod` |
| `DB_USERNAME` | Obrigatória. Papel dedicado |
| `DB_PASSWORD` | Obrigatória. Segredo inserido no ambiente do processo pelo mecanismo local de segredos |
| `DB_POOL_MAX` | Opcional. Cinco conexões por padrão |
| `DB_POOL_MIN` | Opcional. Uma conexão ociosa por padrão |

Em PowerShell dedicado, preencha `DB_URL` e `DB_USERNAME` e injete o segredo no ambiente. Também é possível usar `Read-Host -AsSecureString` e `[pscredential]` para preencher temporariamente `DB_PASSWORD`. Limpe a variável após encerrar a execução. Mantenha o segredo fora de argumentos do processo, arquivos versionados e logs.

```powershell
java -Xms128m -Xmx1024m -jar target/lex-0.0.1-SNAPSHOT.jar --spring.profiles.active=prod
```

O perfil exige as três variáveis, escuta em `127.0.0.1:18080`, habilita Flyway, valida o schema com Hibernate e desliga o log de SQL. O heap indicado e o pool são valores iniciais para uma instância. Encerre com Ctrl+C. Java e PostgreSQL são os requisitos de execução. O túnel HTTPS previsto é Tailscale Funnel, com ngrok como contingência.

## Rotas e segurança

O Spring MVC encaminha GET e HEAD das rotas conhecidas da SPA para `/index.html`. As rotas dinâmicas aceitam UUIDs de empresas, lançamentos, produtos e ativos. O Spring Security autoriza a navegação e os recursos públicos do build e aplica as regras de autenticação, autorização e CSRF à API, inclusive aos PDFs. O cookie `LEXSESSION` mantém HttpOnly, Secure, SameSite Lax e expiração de sessão de 30 minutos. A interface continua obtendo e renovando o token CSRF na mesma origem, com tentativas automáticas desabilitadas para mutações.

O perfil ignora `Forwarded` e `X-Forwarded-*`. O rate limiting usa o endereço TCP recebido pelo servlet. Se todas as conexões do túnel chegarem pelo loopback, os clientes compartilharão a cota observada pelo processo. Mesmo com identificação confiável pelo proxy, alunos atrás do mesmo NAT podem compartilhar IP. A resposta 429 mantém `Retry-After`. Quatro operações criptográficas simultâneas são uma cota de trabalho por instância. A capacidade para 30 alunos simultâneos depende do 14C.

## Validação e hospedagem futura

O 14A está apto para commit. A execução oficial do desenvolvedor com `scripts/test.ps1` aprovou 259 testes Java. Passaram typecheck, lint, build de produção e 29 testes Vitest. Os seis testes de `DistribuicaoSpaTest` cobrem encaminhamento da SPA, recursos ausentes, API e PDFs, CSRF, métodos de escrita, propriedades de produção e endereço TCP para rate limiting. O JAR recusou a inicialização sem `DB_PASSWORD`. [Resultado detalhado da suíte](validacao-backend.md#empacotamento-e-preparação-da-implantação)

O JAR executável foi testado em `127.0.0.1:18073`, com o perfil `prod`, PostgreSQL 18.4 descartável no schema V15 e dados fictícios. A página inicial, as rotas operacionais por UUID e os 17 arquivos do frontend foram servidos. Um asset ausente retornou 404 e a API e o PDF preservaram 401 sem sessão. A emissão de `LEXSESSION` incluiu Secure, HttpOnly e SameSite Lax.

Quatro jornadas reais no Edge passaram contra o JAR, incluindo login, sessão, recarregamento de lançamento, escrituração, operações, relatórios e downloads PDF. As seis jornadas simuladas foram reaproveitadas do 13D. A publicação está pendente, e a próxima etapa é o 14B, que inclui o ensaio HTTPS de cookies, CSRF e cabeçalhos do Funnel. O endereço pretendido é `https://lex.tailb867df.ts.net/`, com disponibilidade prevista durante a apresentação.

No 14B, provisionar `lex_prod` e papel exclusivo com permissões restritas ao necessário para Flyway e execução, separado de dev e test. Confirmar a aplicação de V1–V15 em base nova, sem fixtures de desenvolvimento. Manter PostgreSQL fora da exposição pública. Confirmar o que o Funnel encaminha ou descarta antes de considerar confiança em cabeçalhos de proxy.

Para backup, planejar `pg_dump` em formato customizado antes da demonstração e após a janela de uso, com cópia independente protegida. A retenção pretendida abrange a janela acadêmica até a avaliação, sujeita a confirmação do responsável. Usar credenciais fora do comando e restringir acesso ao arquivo. Restaurar com `pg_restore` em base separada e conferir versão Flyway, integridade, contagens e consultas representativas. Backup e restauração aguardam validação no ambiente de implantação.
