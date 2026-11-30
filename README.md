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
| [Frontend local](frontend/README.md) | Instalação, proxy, testes e build dos incrementos 13A–13C |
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
| Interface, implantação e manual | 13A e 13B publicados na branch do Plano B. 13C tecnicamente validado. Revisão 13D, implantação e manual de utilização pendentes |

O checkpoint publicado do backend é `94175c2cd8699450f67e037410c014900d2d9511`, com a correção de auditoria do 12A. A validação de 29/11/2026 cobre essa correção. Às 02:53:07 (UTC−03:00), a suíte terminou em 06:11 min com `BUILD SUCCESS` e **253 testes aprovados**, com zero falhas, erros ou ignorados. Foram compiladas **112 fontes principais Java e 22 fontes de teste**, com **21 classes de teste executadas**, em PostgreSQL 18.4 com schema V15. [Evidências e parecer](docs/validacao-backend.md)

O backend está apto para integração e preparação da implantação. O **13A** foi publicado na branch `feat/frontend-contingencia` no commit `b010005c56f0b51a63a8b8c8b2bf6f711f82533f`. Ele integra autenticação, gestão empresarial e calendário e estabelece o Design System em React + TypeScript.

O **13B** foi publicado em `ab1768ff8bf0268a99e98da02deee81c6d2f85fc` com 40 contratos integrados. O **13C** está apto para commit e amplia a interface para **62 contratos**, com estoque, patrimônio, depreciação, conciliação, fechamento e auditoria. As listagens de exercício e competência já fornecem os campos usados pela interface. Typecheck, lint e build passaram, assim como 29 testes Vitest. A rodada completa do Playwright aprovou quatro jornadas reais e seis simuladas, com revalidação dirigida aos módulos operacionais na revisão final. O próximo incremento é o **13D**. [Execução e evidências](frontend/README.md)

A diretriz acadêmica dispensa o modelo específico de DRE. A estrutura atual, a consulta e a exportação em PDF seguem no escopo. A hospedagem local por HTTPS com Tailscale Funnel foi definida para o teste acadêmico. O teste preliminar com conteúdo textual foi aprovado e encerrado. A implantação do LEX, o manual de utilização e a demonstração continuam pendentes. [Decisão de hospedagem e próximos passos](docs/andamento.md)


## Tecnologias e arquitetura

- Java 21, Spring Boot 4.1.2, Spring Security 7.1.2, Spring MVC e Spring Data JPA/Hibernate.
- PostgreSQL (18.4 no ambiente validado), Flyway e Maven Wrapper.
- OpenPDF 3.0.6 e fonte incorporada Liberation Sans para geração dos documentos.
- JUnit e testes de integração em PostgreSQL isolado.
- O Plano B usa React 19.3.1, TypeScript 6.0.3, Vite 8.4.0, React Router 8.5.3 e TanStack Query 5.108.4. O proxy local mantém API e interface na mesma origem. A distribuição estática na mesma origem HTTPS permanece prevista para a integração com o JAR. [Integração web](docs/integracao-web.md)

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
├── scripts/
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

O frontend fica em `frontend/`. O build gera `frontend/dist/`, com HTML, recursos estáticos e avisos de licença. O empacotamento com o backend é uma etapa posterior.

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

O Plano A era a iniciativa do colaborador. Como não houve desenvolvimento verificável desse plano, a execução segue pelo **Plano B**, com React + TypeScript e Codex como ferramenta principal. A branch do Plano B é `feat/frontend-contingencia`. A interface aplica a identidade oficial do LEX, e a revisão do 13A verificou navegação por teclado, foco em diálogo, contexto recolhível e reflow nas quatro resoluções de referência. [Plano de integração](docs/integracao-web.md#plano-do-incremento-13)

Sincronizar a branch principal antes do trabalho e combinar alterações em contratos HTTP, DTOs, segurança e arquivos compartilhados. Manter commits focados e revisar diffs antes da integração controlada na `main`.

O frontend pode usar fixtures fictícias explicitamente marcadas enquanto integra a API. Não apresentar mocks como dados persistidos nem inventar endpoints definitivos. Consulte o [guia frontend](docs/guia-frontend.md) antes de começar.

## Entrega acadêmica

A entrega deverá incluir link funcional, manual de utilização e demonstração dos fluxos obrigatórios. Hospedagem, endereço público e licença de distribuição ainda não estão definidos nesta documentação. Não presumir que o código possui licença de software livre na ausência de arquivo de licença aprovado.
