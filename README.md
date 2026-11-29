# LEX — Sistema Contábil

<img src="docs/assets/lex-logo-principal.png" alt="LEX — Sistema Contábil" width="360">

Sistema web de contabilidade educacional, desenvolvido para apoiar os alunos do curso técnico em Administração nas atividades de abertura empresarial, escrituração e interpretação das demonstrações contábeis.

**Backend funcional concluído · Meta interna 30/11/2026 · Prazo acadêmico 02/12/2026**

O LEX busca transformar operações empresariais em registros contábeis rastreáveis, mantendo a integridade dos dados e uma interface compreensível para usuários em formação. Não se apresenta como produto fiscal certificado ou substituto de assessoria contábil profissional.

## Comece por aqui

| Documento | Finalidade |
|---|---|
| [Requisitos acadêmicos](docs/requisitos-academicos.md) | Escopo da entrega |
| [Decisões e cronograma](docs/decisoes-e-cronograma.md) | Diretrizes e prioridades |
| [Andamento](docs/andamento.md) | Estado atualizado, checkpoints e pendências |
| [Integração web](docs/integracao-web.md) | Contratos HTTP, downloads PDF e arquitetura de integração |
| [Guia frontend](docs/guia-frontend.md) | Divisão de trabalho, telas e critérios de integração |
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
| Auditoria | Histórico consultável por empresa e pelo próprio usuário, com seleção segura dos campos |
| API HTTP | 64 endpoints, sendo seis de autenticação e 58 contábeis e de exportação |
| PDFs | Histórico integral dos lançamentos, Diário, Razão integral, Balancete, Balanço Patrimonial e DRE. O Razão aceita emissão individual pela mesma rota |
| Interface, implantação e manual | A integração do frontend segue o plano de colaboração. Validação da entrega pública, implantação e manual estão pendentes |

O último checkpoint publicado anterior à revisão é `91d6a2e`. O incremento **11B** está tecnicamente concluído e aprovado para commit na árvore de trabalho. Em 29/11/2026 às 01:44:01 (UTC−03:00), a suíte terminou em 05:56 min com `BUILD SUCCESS` e **249 testes aprovados**, com zero falhas, erros ou ignorados. Foram compiladas **112 fontes principais Java e 22 fontes de teste**, com **21 classes de teste executadas**, em PostgreSQL 18.4 com schema V15. [Andamento](docs/andamento.md)

A implementação funcional do backend está concluída. A próxima etapa é o **incremento 12 — validação integral do backend**. A entrega ainda depende da integração da interface, implantação pública, manual e demonstração.


## Tecnologias e arquitetura

- Java 21, Spring Boot 4.1.2, Spring Security 7.1.2, Spring MVC e Spring Data JPA/Hibernate.
- PostgreSQL (18.4 no ambiente validado), Flyway e Maven Wrapper.
- OpenPDF 3.0.6 e fonte incorporada Liberation Sans para geração dos documentos.
- JUnit e testes de integração em PostgreSQL isolado.
- Thymeleaf já consta no `pom.xml`. Thymeleaf, HTML5, CSS3 e JavaScript são a preferência do Plano B, com Spring MVC, API REST e sessão no servidor na mesma origem HTTPS, em um único JAR. A tecnologia do Plano A será alinhada com o colaborador. [Integração web](docs/integracao-web.md).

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

Os diretórios locais `src/main/resources/templates/` e `src/main/resources/static/` estão vazios e não têm arquivos versionados. O 6D propõe usá-los para templates e recursos da interface.

## Identidade visual

A marca LEX remete ao latim *lex* (lei). A identidade aprovada combina azul-marinho `#1C2842`, creme `#FAF4EA` e dourado `#B58A4A`, com Inter como fonte funcional preferencial e DM Serif Display ou Libre Baskerville para destaques editoriais. A imagem acima é a arte raster aprovada, extraída sem redesenho do manual; a matriz vetorial final permanece pendente. Consulte o [manual original](docs/Manual_Identidade_Visual_LEX.pdf) e as [diretrizes de implementação](docs/identidade-visual.md).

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

O Plano A é a interface do colaborador e pode avançar em paralelo ao backend. O Plano B é a contingência do desenvolvedor principal e só começa após a conclusão e validação integral do backend. As branches propostas são `feat/frontend-colaborador` e `feat/frontend-contingencia`. Ambos usam o mesmo backend, os mesmos contratos de API, as mesmas regras contábeis e a identidade oficial do LEX. A seleção ocorre antes da estabilização final, conforme o funcionamento e a cobertura demonstrados. [Guia frontend](docs/guia-frontend.md).

Sincronizar a branch principal antes do trabalho e combinar alterações em contratos HTTP, DTOs, segurança e arquivos compartilhados. Manter commits focados e revisar diffs antes da integração controlada na `main`.

O frontend pode usar fixtures fictícias explicitamente marcadas enquanto integra a API. Não apresentar mocks como dados persistidos nem inventar endpoints definitivos. Consulte o [guia frontend](docs/guia-frontend.md) antes de começar.

## Entrega acadêmica

A entrega deverá incluir link funcional, manual de utilização e demonstração dos fluxos obrigatórios. Hospedagem, endereço público e licença de distribuição ainda não estão definidos nesta documentação. Não presumir que o código possui licença de software livre na ausência de arquivo de licença aprovado.
