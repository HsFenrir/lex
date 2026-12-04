# LEX — Sistema Contábil
### Integrantes: Pedro Vitor Ferreira Martins e João Felipe Guimarães Queiroz Santos

<img src="docs/assets/lex-logo-principal.png" alt="LEX — Sistema Contábil" width="360">

Sistema web de contabilidade educacional, desenvolvido para apoiar os alunos do curso técnico em Administração nas atividades de abertura empresarial, escrituração e interpretação das demonstrações contábeis.

**Backend tecnicamente validado em 29/11/2026 · Meta interna 30/11/2026 · Prazo acadêmico 02/12/2026**

O LEX busca transformar operações empresariais em registros contábeis rastreáveis, mantendo a integridade dos dados e uma interface compreensível para usuários em formação. Não se apresenta como produto fiscal certificado ou substituto de assessoria contábil profissional.

## Comece por aqui

| Documento | Finalidade |
|---|---|
| [Requisitos acadêmicos](docs/requisitos-academicos.md) | Escopo da entrega |
| [Decisões e cronograma](docs/decisoes-e-cronograma.md) | Diretrizes e prioridades |
| [Andamento](docs/andamento.md) | Estado atualizado, checkpoints e pendências |
| [Validação do backend](docs/validacao-backend.md) | Parecer técnico, evidências e matriz acadêmica RA01–RA29 |
| [Integração web](docs/integracao-web.md) | Contratos HTTP, downloads PDF e arquitetura de integração |
| [Guia frontend](docs/guia-frontend.md) | Arquitetura, Design System e critérios de integração da interface |
| [Homologação](docs/homologacao.md) | Ambiente local independente e roteiro de testes manuais |
| [Capacidade e recuperação](docs/capacidade-recuperacao.md) | Ensaio de 30 sessões, restauração isolada e persistência |
| [Frontend local](frontend/README.md) | Instalação, proxy, testes e build dos incrementos 13A–13D |
| [Empacotamento e produção](docs/producao.md) | JAR único, configuração externa e hospedagem |
| [Identidade visual](docs/identidade-visual.md) | Diretrizes da marca aprovada e implementação de interface |
| [Manual de identidade visual (PDF)](docs/Manual_Identidade_Visual_LEX.pdf) | Referência oficial da marca, versão acadêmica 1.0 |
| [Manual de Utilização do LEX (PDF)](docs/manual/Manual_Utilizacao_LEX.pdf) | Validado e aprovado pelo desenvolvedor em 02/12/2026. PDF e DOCX presentes no repositório local, com integridade conferida |
| [Checklist de entrega acadêmica](docs/entrega-academica.md) | Preparação da aula, publicação e encerramento |
| [AGENTS.md](AGENTS.md) | Orientações para desenvolvimento assistido por agentes |

## Funcionalidades

| Módulo | Estado em 29/11/2026 |
|---|---|
| Usuários, segurança e empresas | Cadastro, autenticação por sessão, proteção CSRF, titularidade e isolamento empresarial. Gestão cadastral, arquivamento e reativação |
| Plano e calendário contábil | Provisionamento no cadastro, consulta ao plano, exercícios e competências |
| Escrituração | Rascunhos, partidas, confirmação, estornos e cancelamento auditado de rascunhos manuais |
| Saldos iniciais | Abertura contábil, proteção temporal e importações iniciais de estoque e patrimônio |
| Estoque e patrimônio | Estoque PEPS, ativos, depreciação linear e reversões integradas à escrituração |
| Conciliação e fechamento | Conciliação operacional, fechamento mensal e anual e continuidade patrimonial |
| Livros e demonstrações | Diário, Razão individual e integral, Balancete, Balanço Patrimonial e DRE |
| Auditoria | Histórico empresarial e pessoal com trilha de escrituração manual, abertura, estornos e catálogo complementada no 12A |
| API HTTP | 64 endpoints, sendo seis de autenticação, 52 contábeis e seis de exportação PDF |
| PDFs | Histórico integral dos lançamentos, Diário, Razão integral, Balancete, Balanço Patrimonial e DRE. O Razão aceita emissão individual pela mesma rota |
| Interface, implantação e manual | Frontend integrado à main pelo PR #1 em `789f1fe`. JAR único validado no 14A. Acesso HTTPS básico à produção verificado em janela temporária. Manual acadêmico validado e aprovado pelo desenvolvedor |

O **14A foi publicado em `9e66a18`**. A suíte oficial aprovou **259 testes Java**, com zero falhas, erros ou ignorados, em PostgreSQL 18.4, base `lex_test` e schema V15. Passaram também **29 testes Vitest** e **quatro jornadas reais Playwright** contra o JAR. As seis jornadas simuladas foram reaproveitadas do 13D. O **14B** também prepara a homologação local para o colaborador. [Evidências e parecer](docs/validacao-backend.md)

O **13A** foi publicado na branch `feat/frontend-contingencia` no commit `b010005c56f0b51a63a8b8c8b2bf6f711f82533f`. Ele integra autenticação, gestão empresarial e calendário e estabelece o Design System em React + TypeScript.

O **13C**, publicado em `2fb9f2e5ef1ce64abcc77f7694ed2bce3888c86b`, completou a integração dos módulos e levou o total a **62 contratos**. As listagens de exercício e competência já fornecem os campos usados pela interface. O **13D** validou os fluxos integrados e refinou estoque, conciliação, patrimônio, auditoria e tabelas. Passaram typecheck, lint, build, 29 testes Vitest e dez jornadas Playwright, quatro reais e seis simuladas. A avaliação de acessibilidade foi dirigida a telas e comportamentos representativos. [Execução, cobertura e evidências](frontend/README.md)

A diretriz acadêmica dispensa o modelo específico de DRE. A estrutura atual, a consulta e a exportação em PDF seguem no escopo. O 14B validou a implantação local e o acesso HTTPS externo por 4G. A homologação independente foi publicada no GitHub em `92e32f3` e aprovou cinco jornadas autenticadas no Edge, inclusive após o reinício. O primeiro backup de produção foi gerado em 01/12/2026, com SHA-256 conferido. O 14C validou restauração independente, persistência e capacidade para 30 alunos nos perfis ensaiados. [Evidências e próximos passos](docs/andamento.md)


## Tecnologias e arquitetura

- Java 21, Spring Boot 4.1.2, Spring Security 7.1.2, Spring MVC e Spring Data JPA/Hibernate.
- PostgreSQL (18.4 no ambiente validado), Flyway e Maven Wrapper.
- OpenPDF 3.0.6 e fonte incorporada Liberation Sans para geração dos documentos.
- JUnit e testes de integração em PostgreSQL isolado.
- React 19.3.1, TypeScript 6.0.3, Vite 8.4.0, React Router 8.5.3 e TanStack Query 5.108.4. Em desenvolvimento, o proxy do Vite mantém API e interface na mesma origem. Em produção, Spring Boot serve a API e os estáticos do React no mesmo JAR. [Integração web](docs/integracao-web.md)

As regras de negócio ficam nos serviços e no domínio contábil. A API valida identidade e entrada, e a composição PDF reutiliza os dados dos serviços.

```mermaid
flowchart TD
    A[Interface React integrada] --> B[API Spring MVC]
    S[Spring Security] --> B
    B --> C[Serviços de aplicação e DTOs]
    C --> D[Domínio contábil]
    D --> E[Repositórios]
    E --> F[(PostgreSQL)]
    G[Flyway] --> F
    C --> P[Composição PDF]
```

### Estrutura do repositório

Recorte dos caminhos existentes ou incluídos neste conjunto documental.

```text
lex/
├── AGENTS.md
├── README.md
├── pom.xml
├── mvnw / mvnw.cmd
├── docs/
├── frontend/
├── scripts/
│   ├── backup-prod.ps1
│   ├── homolog-postgres.ps1
│   ├── package-prod.ps1
│   ├── probe-funnel.mjs
│   ├── prod-postgres.ps1
│   ├── setup-homolog.ps1
│   ├── start-homolog.ps1
│   ├── start-prod.ps1
│   └── test.ps1
└── src/
    ├── main/
    │   ├── java/br/com/lex/
    │   │   ├── LexApplication.java
    │   │   ├── api/
    │   │   ├── security/
    │   │   ├── infrastructure/pdf/
    │   │   ├── application/contabil/
    │   │   │   ├── dto/
    │   │   │   └── service/
    │   │   └── domain/contabil/
    │   │       ├── entity/
    │   │       ├── enums/
    │   │       └── repository/
    │   └── resources/
    │       ├── application.yaml
    │       ├── relatorios/
    │       ├── META-INF/
    │       └── db/migration/  # V1–V15
    └── test/
        ├── java/br/com/lex/
        └── resources/application-test.yaml
```

O build gera `frontend/dist/`, com HTML, recursos estáticos e avisos de licença. O script incorpora essa saída ao JAR e verifica seu conteúdo.

## Identidade visual

A marca LEX remete ao latim *lex* (lei). A identidade aprovada combina azul-marinho `#1C2842`, creme `#FAF4EA` e dourado `#B58A4A`, com Inter como fonte funcional preferencial e DM Serif Display ou Libre Baskerville para destaques editoriais. A matriz vetorial final permanece pendente. A web usa derivados transparentes da arte principal e da versão monocromática negativa em creme prevista no manual. O PNG original segue nos PDFs contábeis. [Manual original](docs/Manual_Identidade_Visual_LEX.pdf) · [Diretrizes de implementação](docs/identidade-visual.md)

## Ambiente local

Para iniciar localmente, usar Git, JDK 21, PostgreSQL e Maven Wrapper do repositório. O script de testes requer PowerShell. Cada colaborador usa seus próprios bancos e credenciais locais.

```powershell
git clone https://github.com/HsFenrir/lex.git
cd lex
java -version
.\mvnw.cmd -v
```

Provisionar um banco de desenvolvimento `lex_dev` e um banco de testes `lex_test` com papéis distintos. O papel de testes `lex_test_runner` não deve possuir CONNECT no banco de desenvolvimento, inclusive por permissões herdadas de PUBLIC. Solicitar ao responsável a configuração de provisionamento antes de executar a suíte.

Configuração de desenvolvimento (`DB_URL` tem fallback local conforme configuração conhecida; explicitar é preferível):

| Variável | Exemplo / finalidade |
|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/lex_dev` |
| `DB_USERNAME` | Papel local de desenvolvimento |
| `DB_PASSWORD` | Segredo local; configurar no ambiente ou IDE |
| `TEST_DB_URL`, `TEST_DB_USERNAME`, `TEST_DB_PASSWORD` | Configuração exclusiva do perfil de testes, preparada pelo script |

```powershell
.\mvnw.cmd spring-boot:run
```

O comando pressupõe banco provisionado e variáveis configuradas. Com o backend em execução, use os endpoints descritos no guia de integração. Não executar migrations em bancos compartilhados sem autorização.

### Testes

```powershell
.\scripts\test.ps1
```

Executar em uma sessão PowerShell dedicada. O script solicita a senha de `lex_test_runner` e usa `psql` para verificar `lex_test` em `127.0.0.1:5432`, a identidade da role e a ausência de privilégio `CONNECT` em `lex_dev`. Ele configura e limpa as variáveis de teste. O Maven roda em modo offline por padrão. Use `-Online` quando for necessário obter dependências. [Ambiente de execução](docs/andamento.md#4-ambiente-de-execução).

Para executar o frontend em desenvolvimento, use Node 24, `npm ci` e `npm run dev` com o backend no perfil `local`. [Instalação e validação do frontend](frontend/README.md)

## Homologação local no Windows

Na busca de contas, digite parte da descrição ou do código e abra o seletor para escolher uma opção. A busca ignora acentos e diferenças entre maiúsculas e minúsculas. Se o fechamento for bloqueado por divergência, a mensagem exibe o diagnóstico e os saldos em formato brasileiro. [Roteiro de homologação](docs/homologacao.md)

Cada colaborador roda uma instância no próprio computador. A homologação usa o JAR unificado, o perfil `prod` e cookies Secure. Seu cluster SCRAM escuta em `127.0.0.1:55482`, com banco `lex_homolog` e papel `lex_homolog_app`. A produção usa cluster, banco, portas e credenciais próprios. Utilize exclusivamente dados fictícios.

1. Instale Git e abra PowerShell no Windows. Para compilar, use JDK 21, Node 24, npm e Maven Wrapper. Para executar, use Java 21, binários PostgreSQL 18 e um navegador. Ferramentas PostgreSQL ficam no PATH ou no diretório padrão do instalador.

   ```powershell
   git clone https://github.com/HsFenrir/lex.git
   Set-Location lex
   .\scripts\package-prod.ps1
   ```

   O JAR fica em `target/lex-0.0.1-SNAPSHOT.jar`. Use `-Offline` quando o cache Maven já estiver disponível. O npm depende do cache e da configuração de registry. Se já tiver o JAR validado no mesmo caminho, confira o hash e prossiga.

2. Com as portas 18082 e 55482 livres, execute uma vez:

   ```powershell
   .\scripts\setup-homolog.ps1
   ```

   O script cria o cluster sob `%LOCALAPPDATA%\LEX\postgres-homolog`, com ACL restrita. Defina a senha de `lex_homolog_admin`, informe-a novamente quando o `psql` solicitá-la e defina uma senha diferente para `lex_homolog_app`. Os prompts protegem a digitação. Os scripts usam PostgreSQL nativo e processos locais.

3. Em PowerShell dedicado, sem variáveis predefinindo o destino do LEX, inicie o aplicativo:

   ```powershell
   .\scripts\start-homolog.ps1
   ```

   Digite a senha de `lex_homolog_app`. O script verifica banco, sessão e porta, inicia o JAR em primeiro plano e limpa as variáveis temporárias ao sair. Aguarde o Flyway chegar à V15 e o servidor iniciar. Abra **`http://127.0.0.1:18082`** no Edge. Crie uma conta do LEX com dados fictícios. A senha do PostgreSQL é exclusiva dos scripts.

4. Para uma janela HTTPS autorizada no host Tailscale configurado, confirme que a produção está parada e confira `tailscale serve status` e `tailscale funnel status`. Com a porta HTTPS 443 livre, execute `tailscale funnel --bg 18082`. Confira que a rota pública aponta exclusivamente para 18082 antes de abrir `https://lex.tailb867df.ts.net/`.

5. Para encerrar, confirme o alvo 18082 no status e, se for a única publicação em segundo plano na porta 443, execute `tailscale funnel --bg --https=443 off`. Confira o status novamente. Pressione Ctrl+C no terminal do JAR. Para parar só o cluster dedicado após a JVM, use:

   ```powershell
   $lexPgCtl = Join-Path $env:ProgramFiles 'PostgreSQL\18\bin\pg_ctl.exe'
   $lexHomolog = Join-Path $env:LOCALAPPDATA 'LEX\postgres-homolog'
   & $lexPgCtl -D $lexHomolog status
   # Se o status confirmar o cluster em execucao:
   & $lexPgCtl -D $lexHomolog -m fast -w stop
   ```

   O banco preserva os dados entre sessões. Se o cluster estiver parado, execute `.\scripts\setup-homolog.ps1 -Start` e depois `.\scripts\start-homolog.ps1`.

6. Se houver porta ocupada, confira o PID do listener e encerre apenas sua instância pelo terminal. Se o diretório já existir, preserve-o e use `-Start` somente para um cluster provisionado. Para erro de autenticação, confira o papel solicitado no prompt. Para login do navegador, use o endereço de loopback exato e verifique o cookie Secure. Para registrar defeitos, informe checkpoint ou SHA-256, versão do navegador, fluxo, resultado esperado e resultado observado. Remova senhas, tokens e dados pessoais do relato. [Roteiro, recuperação e diagnóstico](docs/homologacao.md)

O desenvolvedor confirmou em 4G o acesso público à homologação durante uma janela de publicação. A mesma URL pode apontar para produção ou homologação em janelas distintas. Antes de usar a [suíte HTTPS](docs/homologacao.md#regressão-automatizada-pela-origem-https), confira que o Funnel aponta exclusivamente para a porta 18082.

## Compilar e executar em produção

1. **Prepare as ferramentas.** Para compilar no Windows, use PowerShell, JDK 21, Node 24 compatível com `frontend/package.json`, npm e o Maven Wrapper do repositório. Para executar o JAR, use Java 21 e PostgreSQL 18 local.
2. **Gere o JAR a partir da raiz.** A opção `-Offline` se aplica ao Maven e pressupõe dependências Maven em cache. O `npm ci` poderá precisar de conectividade conforme seu cache e configuração.

   ```powershell
   .\scripts\package-prod.ps1 -Offline
   ```

   O resultado fica em `target/lex-0.0.1-SNAPSHOT.jar`. Confira o tamanho e o SHA-256 retornados pelo empacotamento e compare com o hash exibido na inicialização.

3. **Provisione manualmente o cluster de produção**, após autorização. Use uma pasta nova com ACL restrita no perfil do Windows. O exemplo pressupõe PostgreSQL 18 instalado em `Program Files`. O cluster usa a porta 55480 somente em loopback e mantém o serviço da porta 5432 separado. Execute em PowerShell dedicado e pare se algum comando nativo retornar erro.

   ```powershell
   $lexPg = Join-Path $env:ProgramFiles 'PostgreSQL\18\bin'
   $lexCluster = Join-Path $env:LOCALAPPDATA 'LEX\postgres-prod'
   if ((Test-Path -LiteralPath $lexCluster) -or
       (Get-NetTCPConnection -State Listen | Where-Object LocalPort -EQ 55480)) {
       throw 'Inspecione o cluster ou o listener existente antes de continuar.'
   }
   & "$lexPg/initdb.exe" -D $lexCluster -U lex_prod_admin -A scram-sha-256 -W -E UTF8
   if ($LASTEXITCODE) { throw 'initdb falhou' }
   & "$lexPg/pg_ctl.exe" -D $lexCluster -l "$lexCluster/server.log" -o '-h 127.0.0.1 -p 55480 -c cluster_name=lex_prod_14b' -w start
   if ($LASTEXITCODE) { throw 'pg_ctl falhou' }
   & "$lexPg/psql.exe" -X -W -h 127.0.0.1 -p 55480 -U lex_prod_admin -d postgres -v ON_ERROR_STOP=1
   ```

   No `psql`, confira o diretório criado, a identidade do cluster, o bind e a ausência da base e do papel.

   ```sql
   SELECT current_database(), current_user, inet_server_addr(), inet_server_port(),
          current_setting('cluster_name'), current_setting('data_directory'),
          current_setting('listen_addresses');
   SELECT datname FROM pg_database WHERE datname IN ('lex_prod', 'lex_dev', 'lex_test');
   SELECT rolname FROM pg_roles WHERE rolname = 'lex_prod_app';
   ```

   Prossiga somente se a sessão for `postgres` como `lex_prod_admin` em `127.0.0.1:55480`, com cluster `lex_prod_14b`, diretório esperado, escuta `127.0.0.1` e as duas últimas consultas vazias. Se a base ou o papel existir, inspecione antes de continuar. Ainda no `psql`, execute:

   ```sql
   CREATE ROLE lex_prod_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
   \password lex_prod_app
   CREATE DATABASE lex_prod OWNER lex_prod_app;
   REVOKE CONNECT ON DATABASE postgres, template1 FROM PUBLIC;
   REVOKE ALL ON DATABASE lex_prod FROM PUBLIC;
   \q
   ```

   Use senhas distintas nos prompts protegidos. `lex_prod_app` é proprietário de `lex_prod` para executar Flyway e atender o LEX. `lex_dev` e `lex_test` continuam nos ambientes existentes e fora do procedimento.

   Para reabrir o cluster já provisionado, execute apenas o comando `pg_ctl ... start` acima, com o diretório e os parâmetros conferidos. As etapas de criação são executadas uma vez.

   | Variável externa | Valor ou finalidade |
   | --- | --- |
   | `DB_URL` | Obrigatória. O script define `jdbc:postgresql://127.0.0.1:55480/lex_prod` |
   | `DB_USERNAME` | Obrigatória. Usuário dedicado de produção |
   | `DB_PASSWORD` | Obrigatória. Senha fornecida temporariamente ao processo |
   | `DB_POOL_MAX` | Opcional. Máximo de cinco conexões por padrão |
   | `DB_POOL_MIN` | Opcional. Mínimo de uma conexão ociosa por padrão |

4. **Inicie em PowerShell dedicado.** O script confirma a identidade e os privilégios do PostgreSQL, confere a porta 18080, solicita a senha com entrada protegida e limpa as variáveis que define ao sair.

   ```powershell
   .\scripts\start-prod.ps1
   ```

   A JVM roda em primeiro plano com `-Xms128m -Xmx1024m` e perfil `prod`. O script usa a configuração embarcada no JAR. Heap e pool são valores iniciais sujeitos à avaliação do 14C.

5. **Valide em `http://127.0.0.1:18080`.** Confirme o listener exclusivo em loopback, Flyway V15, validação Hibernate, HTML, assets e uma rota direta. O desenvolvedor confirmou a inicialização e as respostas básicas da base final durante a janela de validação do 14B.
6. **Publique temporariamente após validação local e autorização.** Confira `tailscale serve status` e `tailscale funnel status` antes de abrir o túnel. Com a configuração livre e o hostname esperado, execute `tailscale funnel 18080` em outro terminal e confira `tailscale funnel status`. O endereço pretendido é `https://lex.tailb867df.ts.net/`. Use instância descartável para jornadas que gravam dados. O modo `--bg` persiste até desativação e, se usado no dia da apresentação, requer acompanhamento explícito. A disponibilidade depende do processo Java, do PostgreSQL local e do Funnel.
7. **Encerre a publicação e a aplicação.** Pressione Ctrl+C no terminal do Funnel em primeiro plano e confira `tailscale funnel status`. Para o modo em segundo plano, se o status confirmar que a única configuração da porta HTTPS 443 é a publicação do LEX, execute `tailscale funnel --bg --https=443 off` e confira novamente. Encerre o Java com Ctrl+C no terminal da aplicação e confirme que a porta 18080 foi liberada. Para parar somente o cluster dedicado, após o backup autorizado, use `pg_ctl -D <diretorio-do-cluster> -m fast -w stop`.
8. **Faça backups quando autorizado.** Prepare uma pasta existente com ACL restrita fora do repositório e execute `./scripts/backup-prod.ps1 -Diretorio <pasta-restrita>`. Os hashes dos dumps inicial e representativo conferiram. Ambos foram restaurados em bases independentes com V15 e 47 chaves estrangeiras validadas em cada base. O operador informou que concluiu a cópia em pendrive criptografado. A comprovação independente da mídia e de seus hashes ainda não foi apresentada. A retenção inicial proposta é de sete dias.
9. **Recupere em um cluster separado após autorização.** Verifique o hash do dump e provisione um PostgreSQL 18 em loopback na porta 55484 com SCRAM. Confira com `psql` a identidade `lex_restore_14c`, a porta e o diretório antes de criar uma base vazia como `lex_restore_inicial_14c`. Use `pg_restore -h 127.0.0.1 -p 55484 -U lex_restore_admin -W -d lex_restore_inicial_14c --exit-on-error --no-owner --no-privileges <arquivo.dump>`. Valide a V15, as restrições e os registros recuperados. Confira o SHA-256 também na cópia independente criptografada. [Comandos de provisionamento e critérios de recuperação](docs/capacidade-recuperacao.md#restauração-isolada)

### Ensaiar capacidade na homologação

Com somente a homologação em execução e o Funnel fechado, rode `./scripts/preflight-homolog.ps1 -Atestar` e depois `node scripts/capacidade-14c.mjs` na raiz. Os resultados ficam em `target/LEX-14C-*.json`. Para ensaios HTTPS autorizados, publique apenas 18082, use a atestação `-Atestar -Https` e execute `node scripts/capacidade-14c.mjs --https` para um usuário ou `--https-30` para entrada em grupos e consultas. O 14C comprovou 30 sessões locais com uso misto e 30 sessões HTTPS com entrada em grupos de cinco e consultas em grupos de dez. Na aula, mantenha uma única JVM e escalone o login. [Resultados, método e checklist](docs/capacidade-recuperacao.md)

Após reiniciar a homologação com o Funnel fechado e o cluster de recuperação parado, execute `./scripts/verificar-persistencia-14c.ps1` para comparar, em modo somente leitura, os dados do ensaio local com a referência anterior ao encerramento. A senha é solicitada no terminal. [Procedimento de persistência](docs/capacidade-recuperacao.md#persistência-e-preparação-para-a-avaliação)

[Referência operacional complementar](docs/producao.md)

## Regras de desenvolvimento

- Implementar em incrementos pequenos, revisar diffs e executar a suíte relevante antes de integrar alterações de código.
- Não editar migrations já aplicadas; criar a próxima migration incremental.
- Preservar isolamento por empresa, transações, constraints e bloqueios existentes.
- Usar `BigDecimal` e preservar precisão monetária; o frontend não é fonte de verdade para saldos.
- Lançamentos confirmados não são editáveis. Estornos preservam original e reversão nas datas contábeis próprias.
- Rascunhos não integram os livros; operações em períodos fechados e anteriores à abertura de migração são bloqueadas conforme regras do servidor.
- Os módulos operacionais devem utilizar o núcleo de escrituração em transações coerentes, sem contabilização paralela.
- Não publicar segredos, dados reais de usuários, logs sensíveis ou configurações privadas da IDE.

## Colaboração

O Plano B foi desenvolvido em React + TypeScript na branch `feat/frontend-contingencia` e integrado à `main`. A interface aplica a identidade oficial do LEX, e a revisão do 13A verificou navegação por teclado, foco em diálogo, contexto recolhível e reflow nas quatro resoluções de referência. [Plano de integração](docs/integracao-web.md#plano-do-incremento-13)

Sincronizar a branch principal antes do trabalho e combinar alterações em contratos HTTP, DTOs, segurança e arquivos compartilhados. Manter commits focados e revisar diffs antes da integração controlada na `main`.

O frontend pode usar fixtures fictícias explicitamente marcadas enquanto integra a API. Não apresentar mocks como dados persistidos nem inventar endpoints definitivos. Consulte o [guia frontend](docs/guia-frontend.md) antes de começar.

## Entrega acadêmica

A entrega inclui link funcional, manual de utilização e demonstração dos fluxos obrigatórios. O desenvolvedor produziu o manual, concluiu sua validação prática e o aprovou em 02/12/2026. O PDF e o DOCX aprovados estão no repositório local em `docs/manual/`, com SHA-256 conferidos. A hospedagem prevista é no computador da apresentação, com entrada HTTPS pelo Tailscale Funnel. `https://lex.tailb867df.ts.net/` foi validado para acesso básico em uma publicação temporária. A disponibilidade depende de nova publicação autorizada e dos processos locais ativos. A licença de distribuição do projeto permanece por definir.
