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
| `DB_URL` | Obrigatória. Destino operacional `jdbc:postgresql://127.0.0.1:55480/lex_prod`, definido pelo script |
| `DB_USERNAME` | Obrigatória. Papel dedicado |
| `DB_PASSWORD` | Obrigatória. Segredo inserido no ambiente do processo pelo mecanismo local de segredos |
| `DB_POOL_MAX` | Opcional. Cinco conexões por padrão |
| `DB_POOL_MIN` | Opcional. Uma conexão ociosa por padrão |

Após o provisionamento manual descrito no README, execute `./scripts/start-prod.ps1` em PowerShell dedicado. O script exige Java 21 e porta 18080 livre. Antes da JVM, confirma escuta local do PostgreSQL na porta 55480 e consulta banco, usuário efetivo e de sessão, endereço, porta, identidade do cluster, major do servidor, proprietário e atributos do papel. Também verifica a ausência de `lex_dev` e `lex_test` nesse cluster. A configuração Spring é carregada do JAR e o script fixa o destino JDBC. O prompt protegido fornece a senha aos processos filhos e a limpeza ocorre ao sair.

```powershell
.\scripts\start-prod.ps1
```

O perfil exige as três variáveis, escuta em `127.0.0.1:18080`, habilita Flyway, valida o schema com Hibernate e desliga o log de SQL. O heap indicado e o pool são valores iniciais para uma instância. Encerre com Ctrl+C. Java e PostgreSQL são os requisitos de execução. O túnel HTTPS previsto é Tailscale Funnel, com ngrok como contingência.

## Rotas e segurança

O Spring MVC encaminha GET e HEAD das rotas conhecidas da SPA para `/index.html`. As rotas dinâmicas aceitam UUIDs de empresas, lançamentos, produtos e ativos. O Spring Security autoriza a navegação e os recursos públicos do build e aplica as regras de autenticação, autorização e CSRF à API, inclusive aos PDFs. O cookie `LEXSESSION` mantém HttpOnly, Secure, SameSite Lax e expiração de sessão de 30 minutos. A interface continua obtendo e renovando o token CSRF na mesma origem, com tentativas automáticas desabilitadas para mutações.

O perfil ignora `Forwarded` e `X-Forwarded-*`. O rate limiting usa o endereço TCP recebido pelo servlet. Se todas as conexões do túnel chegarem pelo loopback, os clientes compartilharão a cota observada pelo processo. Mesmo com identificação confiável pelo proxy, alunos atrás do mesmo NAT podem compartilhar IP. A resposta 429 mantém `Retry-After`. Quatro operações criptográficas simultâneas são uma cota de trabalho por instância. A capacidade para 30 alunos simultâneos depende do 14C.

## Validação e hospedagem futura

O 14A está apto para commit. A execução oficial do desenvolvedor com `scripts/test.ps1` aprovou 259 testes Java. Passaram typecheck, lint, build de produção e 29 testes Vitest. Os seis testes de `DistribuicaoSpaTest` cobrem encaminhamento da SPA, recursos ausentes, API e PDFs, CSRF, métodos de escrita, propriedades de produção e endereço TCP para rate limiting. O JAR recusou a inicialização sem `DB_PASSWORD`. [Resultado detalhado da suíte](validacao-backend.md#empacotamento-e-preparação-da-implantação)

O JAR executável foi testado em `127.0.0.1:18073`, com o perfil `prod`, PostgreSQL 18.4 descartável no schema V15 e dados fictícios. A página inicial, as rotas operacionais por UUID e os 17 arquivos do frontend foram servidos. Um asset ausente retornou 404 e a API e o PDF preservaram 401 sem sessão. A emissão de `LEXSESSION` incluiu Secure, HttpOnly e SameSite Lax.

Quatro jornadas reais no Edge passaram contra o JAR, incluindo login, sessão, recarregamento de lançamento, escrituração, operações, relatórios e downloads PDF. As seis jornadas simuladas foram reaproveitadas do 13D. Essas jornadas precedem o ensaio público do 14B.

## Operação do 14B

O empacotamento de 30/11/2026 concluiu com `BUILD SUCCESS`, 17 recursos estáticos verificados e JAR de 65.742.274 bytes. O SHA-256 do novo build coincidiu com o artefato do 14A. A inspeção local confirmou Java 21.0.10, cliente PostgreSQL 18.4 e Tailscale 1.104.7. Havia cerca de 1 GiB de memória física livre. Execute somente uma JVM do LEX por vez na máquina principal.

O desenvolvedor confirmou o provisionamento do cluster `lex_prod_14b`, com SCRAM, ACL restrita e schema V15, e uma publicação temporária em `https://lex.tailb867df.ts.net/` acessível por celular em 4G. A raiz e `/relatorios` retornaram 200, a API de empresas sem sessão retornou 401 e um asset inexistente retornou 404. O CSRF retornou 200 via HTTPS. O cookie `LEXSESSION` apresentou Secure, HttpOnly e SameSite=Lax. A inspeção que abriu a preparação da homologação encontrou a produção parada e o Funnel sem publicação ativa. A validação autenticada por HTTPS, a análise dos cabeçalhos do Funnel e o backup real permanecem pendentes. Os testes locais do colaborador devem usar o cluster próprio. [Homologação independente](homologacao.md)

Na inspeção, o serviço PostgreSQL instalado escutava em `0.0.0.0:5432` e `[::]:5432`. Isso descreve o bind e não demonstra acessibilidade externa. O procedimento usa um cluster PostgreSQL 18 separado, com SCRAM, somente em `127.0.0.1:55480`. O administrador do cluster é distinto do papel `lex_prod_app`, proprietário apenas de `lex_prod`. O papel proprietário executa Flyway e atende a aplicação, com poderes DDL nessa base. Separar migrador de executor reduziria esse poder durante a operação, ao custo de um fluxo adicional de migração e grants. O serviço existente e as bases de desenvolvimento e teste ficam fora do procedimento.

Após iniciar o JAR, confira o hash informado pelo script, o log do Flyway V15, a validação Hibernate e o PID no listener de `127.0.0.1:18080`. Como administrador, conectado apenas a `lex_prod` no cluster dedicado, verifique `SELECT version, success FROM public.flyway_schema_history ORDER BY installed_rank;`. Exija 15 registros bem-sucedidos e última versão 15. Faça GET da raiz, JS e CSS referenciados no HTML e rota como `/relatorios`. Verifique que `/api/v1/empresas` retorna 401 sem sessão, e um asset inexistente retorna 404.

### Diagnóstico temporário do Funnel

Mediante autorização, com Serve e Funnel livres, rode `node scripts/probe-funnel.mjs` e, em outro terminal, `tailscale funnel 18081`. Confira `tailscale funnel status`. Em duas redes, incluindo celular com 4G e fora da tailnet, compare GET normal com o GET usando marcadores reservados. Use o HTTPS com verificação normal do certificado.

```powershell
curl.exe --fail https://lex.tailb867df.ts.net/
curl.exe --fail -H 'Forwarded: for=192.0.2.14;proto=http' -H 'X-Forwarded-For: 192.0.2.14' -H 'X-Forwarded-Proto: http' https://lex.tailb867df.ts.net/
```

O diagnóstico informa se o peer TCP está no loopback, se os cabeçalhos chegaram, quantas entradas foram recebidas e em quais posições apareceu o marcador. Para o protocolo, distingue `http` e `https` e resume os demais valores. O ensaio local confirmou o loopback e a detecção de marcadores, sem emissão de IPs de clientes ou cookies. O comportamento pelo Funnel ainda precisa ser medido. Registre se o marcador foi mantido, concatenado ou descartado. A ausência de marcador isoladamente não prova origem confiável. Encerre primeiro o Funnel em primeiro plano com Ctrl+C, confira seu status e encerre o diagnóstico com Ctrl+C. Preserve `forward-headers-strategy: none`.

### Ensaio HTTPS da aplicação

Para os fluxos que escrevem dados, use cluster descartável separado, com base sem dados reais e porta diferente de 55480. Antes de iniciar a instância de ensaio em 18080, confira com `psql` seu `current_database()`, `current_user`, `session_user`, `inet_server_addr()` e `inet_server_port()`. Configure `DB_URL`, `DB_USERNAME` e `DB_PASSWORD` exclusivos nessa sessão. Use o comando Java com perfil `prod` para esse ensaio, pois o script operacional fixa `lex_prod`. Garanta que a instância final esteja parada enquanto o ensaio usa a porta 18080.

Após autorização e confirmação de que o Funnel aponta somente para 18080, valide o certificado e a ausência de conteúdo misto, links diretos, cadastro, login, recuperação de sessão, logout, cookies e renovação de CSRF. Confirme rejeição de mutação sem token, isolamento entre dois usuários fictícios, PDF autenticado e resposta após expiração da sessão. Registre as evidências da instância descartável separadamente da inicialização e da identidade da instância final. Encerre a publicação e a aplicação antes de fechar a sessão.

### Backup e restauração

Após autorização, execute `./scripts/backup-prod.ps1 -Diretorio <diretorio-restrito>` em uma pasta existente, fora do repositório e com ACL restrita ao responsável. O script verifica a identidade da base antes do dump, usa formato customizado, valida o índice com `pg_restore --list` e gera um SHA-256. Guarde uma cópia independente e criptografada. A retenção proposta é de sete dias, ajustável para cobrir a avaliação.

Verifique o SHA-256 da cópia, provisione uma base nova e isolada (por exemplo, `lex_restore_14b`) e confirme com `psql` o host, a porta, a base e o usuário de restauração. Nesse destino, use `pg_restore -h 127.0.0.1 -p <porta-isolada> -U <usuario-de-restauracao> -W -d lex_restore_14b --exit-on-error --no-owner --no-privileges <arquivo.dump>`. Confira a versão Flyway, as constraints, as contagens e consultas representativas. A leitura do índice não comprova recuperação. Backup real e restauração integral aguardam autorização e execução. Se a restauração ficar para o 14C, registre-a como pendência.
