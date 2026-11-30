# LEX — Sistema Contábil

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
| [Frontend local](frontend/README.md) | Instalação, proxy, testes e build dos incrementos 13A–13D |
| [Empacotamento e produção](docs/producao.md) | JAR único, configuração externa e hospedagem |
| [Identidade visual](docs/identidade-visual.md) | Diretrizes da marca aprovada e implementação de interface |
| [Manual de identidade visual (PDF)](docs/Manual_Identidade_Visual_LEX.pdf) | Referência oficial da marca, versão acadêmica 1.0 |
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
| Interface, implantação e manual | Frontend integrado à main pelo PR #1 em `789f1fe`. JAR único validado no 14A. Implantação, link público e manual de utilização pendentes |

O **14A está apto para commit**. A suíte oficial aprovou **259 testes Java**, com zero falhas, erros ou ignorados, em PostgreSQL 18.4, base `lex_test` e schema V15. Passaram também **29 testes Vitest** e **quatro jornadas reais Playwright** contra o JAR. As seis jornadas simuladas foram reaproveitadas do 13D. A próxima etapa é o **14B**, que trata do provisionamento e da implantação. [Evidências e parecer](docs/validacao-backend.md)

O **13A** foi publicado na branch `feat/frontend-contingencia` no commit `b010005c56f0b51a63a8b8c8b2bf6f711f82533f`. Ele integra autenticação, gestão empresarial e calendário e estabelece o Design System em React + TypeScript.

O **13C**, publicado em `2fb9f2e5ef1ce64abcc77f7694ed2bce3888c86b`, completou a integração dos módulos e levou o total a **62 contratos**. As listagens de exercício e competência já fornecem os campos usados pela interface. O **13D** validou os fluxos integrados e refinou estoque, conciliação, patrimônio, auditoria e tabelas. Passaram typecheck, lint, build, 29 testes Vitest e dez jornadas Playwright, quatro reais e seis simuladas. A avaliação de acessibilidade foi dirigida a telas e comportamentos representativos. [Execução, cobertura e evidências](frontend/README.md)

A diretriz acadêmica dispensa o modelo específico de DRE. A estrutura atual, a consulta e a exportação em PDF seguem no escopo. A hospedagem local por HTTPS com Tailscale Funnel foi definida para o teste acadêmico. O teste preliminar com conteúdo textual foi aprovado e encerrado. A implantação do LEX, o manual de utilização e a demonstração continuam pendentes. [Decisão de hospedagem e próximos passos](docs/andamento.md)


## Tecnologias e arquitetura

- Java 21, Spring Boot 4.1.2, Spring Security 7.1.2, Spring MVC e Spring Data JPA/Hibernate.
- PostgreSQL (18.4 no ambiente validado), Flyway e Maven Wrapper.
- OpenPDF 3.0.6 e fonte incorporada Liberation Sans para geração dos documentos.
- JUnit e testes de integração em PostgreSQL isolado.
- React 19.3.1, TypeScript 6.0.3, Vite 8.4.0, React Router 8.5.3 e TanStack Query 5.108.4. Em desenvolvimento, o proxy do Vite mantém API e interface na mesma origem. Em produção, Spring Boot serve a API e os estáticos do React no mesmo JAR. [Integração web](docs/integracao-web.md)

As regras de negócio ficam nos serviços e no domínio contábil. A API valida identidade e entrada, e a composição PDF reutiliza os dados dos serviços.

```mermaid
flowchart TD
    A[Interface web em integração] --> B[API Spring MVC]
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
│   ├── package-prod.ps1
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

## Compilar e executar em produção

1. **Prepare as ferramentas.** Para compilar no Windows, use PowerShell, JDK 21, Node 24 compatível com `frontend/package.json`, npm e o Maven Wrapper do repositório. Para executar o JAR, use Java 21 e PostgreSQL 18 local.
2. **Gere o JAR a partir da raiz.** A opção `-Offline` se aplica ao Maven e pressupõe dependências Maven em cache. O `npm ci` poderá precisar de conectividade conforme seu cache e configuração.

   ```powershell
   .\scripts\package-prod.ps1 -Offline
   ```

   O resultado fica em `target/lex-0.0.1-SNAPSHOT.jar`. O `clean` da suíte oficial removeu o JAR validado pelo 14A. Gere o artefato novamente antes da implantação.

3. **Aguarde o provisionamento da base de produção.** O 14B provisionará a base local `lex_prod` e seu usuário dedicado. `lex_dev` é exclusiva de desenvolvimento e `lex_test` é exclusiva da suíte oficial. O perfil `prod` aplica as migrations Flyway e valida o schema.

   | Variável externa | Valor ou finalidade |
   | --- | --- |
   | `DB_URL` | Obrigatória. `jdbc:postgresql://127.0.0.1:5432/lex_prod` após o provisionamento |
   | `DB_USERNAME` | Obrigatória. Usuário dedicado de produção |
   | `DB_PASSWORD` | Obrigatória. Senha fornecida temporariamente ao processo |
   | `DB_POOL_MAX` | Opcional. Máximo de cinco conexões por padrão |
   | `DB_POOL_MIN` | Opcional. Mínimo de uma conexão ociosa por padrão |

4. **Inicie em uma sessão PowerShell dedicada**, a partir da raiz, após o provisionamento. O prompt da senha usa entrada protegida e mantém o valor literal fora do histórico. A variável de senha é removida ao sair do bloco.

   ```powershell
   $env:DB_URL = 'jdbc:postgresql://127.0.0.1:5432/lex_prod'
   $env:DB_USERNAME = Read-Host 'Usuario dedicado de producao'
   $senhaLex = Read-Host 'Senha do PostgreSQL' -AsSecureString
   try {
       $env:DB_PASSWORD = [pscredential]::new($env:DB_USERNAME, $senhaLex).GetNetworkCredential().Password
       java -Xms128m -Xmx1024m -jar .\target\lex-0.0.1-SNAPSHOT.jar --spring.profiles.active=prod
   } finally {
       Remove-Item Env:DB_PASSWORD -ErrorAction SilentlyContinue
       $senhaLex.Dispose()
   }
   ```

5. **Acesse `http://127.0.0.1:18080`** no computador que executa o JAR. Para encerrar, pressione **Ctrl+C** no terminal da aplicação. O 14A validou o perfil em HTTP local com banco descartável e porta alternativa.
6. **Disponibilize via HTTPS após a validação do 14B.** O endereço pretendido é `https://lex.tailb867df.ts.net/`. A aplicação ainda aguarda publicação. Durante a apresentação, o acesso dependerá da execução local do LEX e do Tailscale Funnel ativo.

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

A entrega deverá incluir link funcional, manual de utilização e demonstração dos fluxos obrigatórios. O manual permanece pendente. A hospedagem prevista é no computador da apresentação, com entrada HTTPS pelo Tailscale Funnel. O endereço pretendido é `https://lex.tailb867df.ts.net/`. O LEX aguarda publicação e a disponibilidade será limitada ao período em que a aplicação e o túnel estiverem ativos. A licença de distribuição do projeto permanece por definir.
