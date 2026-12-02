# LEX — Validação técnica do backend

**14B APTO PARA COMMIT.** O 14A aprovou a suíte Java integral e o JAR. O 14B validou a implantação local, o acesso público por 4G, cinco jornadas autenticadas por HTTPS e o primeiro backup de produção com SHA-256 conferido. A demonstração permanece pendente. [Resultados do 14A](#empacotamento-e-preparação-da-implantação) · [Evidências operacionais do 14B](producao.md#operação-do-14b)

## Base e evidências históricas do 12A

- Checkpoint publicado do 11B: `5157c6f95b11184e68e08f58df02964fd2046b8f`, presente nas referências locais `HEAD`, `main`, `origin/main` e `origin/HEAD`. O código validado inclui as alterações do 12A na árvore de trabalho.
- Execução integral do desenvolvedor em 29/11/2026 às 02:53:07 (UTC−03:00), em 06:11 min, com `BUILD SUCCESS`. Os 21 XMLs Surefire somam 253 testes, zero falhas, zero erros e zero ignorados. São 249 cenários anteriores e quatro novos MVC.
- Entre as classes executadas, `ApiContabilWebTest` obteve 16/16, `EstoqueServiceTest` 29/29, `GerenciamentoContabilServiceTest` 10/10, `FechamentoContabilServiceTest` 20/20, `AutenticacaoWebTest` 16/16 e `LimiteAutenticacaoTest` 3/3.
- Antes do empacotamento, as fontes Java mais recentes eram de 02:40:17 e as de teste de 02:39:50. As classes e recursos de saída eram de 02:47:01 a 02:47:21. Os relatórios foram gravados entre 02:48:31 e 02:53:07. A revisão do diff e dos timestamps não identificou alteração funcional posterior à suíte. Os relatórios não embutem uma identificação Git da árvore de trabalho.
- Os XMLs registram PostgreSQL 18.4 e schema V15. As 118 ocorrências de URLs JDBC identificadas nesses arquivos apontam para `lex_test`. O script da suíte valida previamente o banco, a role específica de testes e a falta de privilégio de conexão em `lex_dev`. A validação final reutilizou a suíte existente.
- As cinco ocorrências de `DataIntegrityViolationException` em `ErrosApi` estão associadas aos testes de falha intencional da auditoria. Uma ocorre no cancelamento de rascunho manual. As outras quatro ocorrem na remoção de partida, no cancelamento de estorno, na alteração de atividade do produto e na confirmação manual. O aviso `uk_empresa_cnpj` ocorre no teste de duplicidade cadastral, que verifica a resposta esperada.
- Os dois testes de fechamento alterados comparam a contagem de eventos antes e depois de uma tentativa rejeitada. Assim detectam gravações indevidas mesmo com os novos eventos anteriores já na base. Ambos continuam exigindo exatamente um `ENCERRAR_PERIODO` da operação mensal bem-sucedida da preparação. As verificações de estados, lançamentos, partidas quando aplicável, sequência e continuidade permanecem.

## Matriz acadêmica

[Requisitos acadêmicos](requisitos-academicos.md) registra o enunciado e as orientações originais em texto corrido. F01–F16 são identificadores do planejamento técnico no documento. RA01–RA29 são referências de trabalho dos incrementos 12 e 12A, usadas aqui para rastreabilidade. Os rótulos resumem a exigência e não alteram sua redação original.

**A** atendido no backend · **B** dependente de validação integrada · **C** parcial ou dependente de verificação acadêmica externa · **D** pendente de frontend, implantação ou manual · **E** impedimento material do backend · **N/A** não aplicável por alteração da diretriz.

Caminhos relativos a `/api/v1`. `E` é `/empresas/{empresaId}`, `X` é `E/exercicios/{exercicioId}`, `L` é `E/lancamentos/{lancamentoId}`, `S` é `E/estoque` e `P` é `E/patrimonio`. MVC indica `ApiContabilWebTest`. [Contratos integrais](integracao-web.md)

| ID e requisito | Serviço e contrato | Evidência e garantia | Situação |
|---|---|---|---|
| RA01 Livro Diário | `LivroDiarioService`, GET `X/relatorios/diario` | `LivroDiarioServiceTest` e MVC. Ordem, corte, escrituração efetiva e estornos em suas datas. | **A**. Jornada real no frontend. |
| RA02 Livro Razão | `LivroRazaoService`, GET `X/relatorios/razao` | `LivroRazaoServiceTest` concilia emissão integral, por conta e Balancete. | **A**. Jornada real no frontend. |
| RA03 Balance / Balancete | `BalanceteService`, GET `X/relatorios/balancete` | `BalanceteServiceTest` cruza abertura, Diário e Razão sem duplicar hierarquia. | **A**. Jornada real no frontend. |
| RA04 Balanço Patrimonial | `BalancoPatrimonialService`, GET `X/relatorios/bp` | `DemonstracoesContabeisServiceTest` cobre abertura, redutoras e corte por data-base. | **A**. Jornada real no frontend. |
| RA05 DRE | `DreService`, GET `X/relatorios/dre` | Testes de demonstrações cobrem classificação, sinais, subtotais, abertura e corte. | **A** para a estrutura implementada. |
| RA06 Modelo acadêmico de DRE | `DreService`, DRE em JSON e PDF | O desenvolvedor confirmou que a nova diretriz dispensa o modelo específico do professor. O identificador preserva a rastreabilidade do requisito original. A estrutura vertical atual, a consulta e a exportação em PDF seguem no escopo. | **N/A** pela alteração da diretriz. |
| RA07 Saldos iniciais, inclusive via balancete | `LancamentoContabilService`, POST `X/saldos-iniciais` | `AberturaContabilServiceTest` e MVC verificam equilíbrio, saldos por conta, importações vinculadas e auditoria. | **A**. A jornada real testou a digitação dos saldos por conta, que permite transcrevê-los de um balancete anterior. |
| RA08 Registro ou referência individual | `LancamentoConsultaService`, GET `L` e `E/lancamentos` | MVC verifica UUID, `Location`, número de confirmação e vínculo do estorno. | **A**. Preservar inteiros longos na interface. |
| RA09 Histórico de modificações | Serviços de escrita e `AuditoriaConsultaService`, GET `E/auditoria` | MVC verifica exclusões recuperáveis, abertura, estornos, catálogo, privacidade, isolamento e rollback. | **A** após 12A. Operações antigas sem evento não são recuperáveis. |
| RA10 Controle de estoque | `EstoqueService`, GET/POST `S/produtos`, GET/PATCH `S/produtos/{produtoId}` | `EstoqueServiceTest` e MVC cobrem ficha, lotes, saldo, atividade e auditoria de catálogo. | **A**. Listagens operacionais sem paginação. |
| RA11 Contabilização do estoque | `EstoqueService`, POST `S/compras` e `S/vendas` | Serviço e MVC verificam PEPS, CMV, rollback e conciliação com os relatórios. | **A**. |
| RA12 Entradas e saídas | `EstoqueService`, compras, vendas e POST `S/movimentos/{movimentoId}/estornos` | Testes verificam vínculo contábil, baixa de lotes e reversão. | **A**. |
| RA13 Controle de ativos | `AtivoPatrimonialService`, GET/POST `P/ativos`, ficha e disponibilidade | `AtivoPatrimonialServiceTest` cobre ficha, disponibilidade, aquisição e reversão. | **A**. Custo das consultas depende do volume. |
| RA14 Contabilização patrimonial | `AtivoPatrimonialService`, aquisição, abertura operacional e estorno em `P` | Testes patrimoniais conciliam os valores da operação com contas e demonstrações. | **A**. |
| RA15 Controle de depreciação | `DepreciacaoService`, apropriação individual, processamento e estorno em `P` | Testes patrimoniais e MVC cobrem depreciação linear mensal, competência, reversão e fechamento. | **A**. |
| RA16 Valor, vida útil e residual | `AtivoPatrimonialService`, aquisição, importação e ficha em `P` | Testes patrimoniais verificam base depreciável, residual e vida útil. | **A**. |
| RA17 Sistema acessível | Interface do Plano B | Avaliação dirigida com axe, navegação por teclado, reflow e inspeção visual em telas representativas. | **C**. Avaliação integral em relação a WCAG 2.2 AA e com tecnologias assistivas pendente. |
| RA18 Login | `AutenticacaoController` e `SegurancaWeb`, `/auth/*` | `AutenticacaoWebTest` cobre CSRF, sessão, revogação, usuário inativo e logout. | **A**. Jornada real verificou cadastro, sessão, senha e logout. |
| RA19 Persistência empresarial | `EmpresaService`, GET/POST `/empresas`, GET/PATCH `E` | Testes de gerenciamento cobrem persistência, isolamento, provisionamento e rollback. | **A**. Verificar persistência do ambiente público. |
| RA20 Persistência dos valores | PostgreSQL e serviços de escrituração e consulta | Testes de repositório e serviço verificam leitura, FKs, `NUMERIC`, integridade e tipos decimais. | **A**. Ambiente público pendente. |
| RA21 Histórico do usuário | `AuditoriaConsultaService`, GET `/auditoria/pessoal` | Gerenciamento e MVC verificam filtro por responsável, titularidade e permanência do histórico após exclusão. | **A** após 12A. Mesma limitação histórica de RA09. |
| RA22 PDF do Histórico | `LancamentoConsultaService`, GET `X/relatorios/historico/pdf` | MVC verifica recorte, rascunho persistido, original estornado e estorno. | **A** por exercício. Cancelamentos são consultáveis na auditoria. |
| RA23 PDF do Diário | `LivroDiarioService`, GET `X/relatorios/diario/pdf` | MVC verifica totais, paginação, estorno e encerramento. | **A**. |
| RA24 PDF do Razão | `LivroRazaoService`, GET `X/relatorios/razao/pdf` | MVC verifica integral, conta individual, saldos e continuação. | **A**. |
| RA25 PDF do Balancete | `BalanceteService`, GET `X/relatorios/balancete/pdf` | MVC verifica os totais oficiais do recorte. | **A**. |
| RA26 PDF do BP | `BalancoPatrimonialService`, GET `X/relatorios/bp/pdf` | MVC confere valor por data-base e patrimônio líquido. | **A**. |
| RA27 PDF da DRE | `DreService`, GET `X/relatorios/dre/pdf` | MVC verifica resultado líquido, sinal e centavos em valor elevado. | **A**. A exportação permanece obrigatória. |
| RA28 Link público | Hospedagem e origem HTTPS | `https://lex.tailb867df.ts.net/` validado por 4G em janelas de produção e homologação. Cinco jornadas autenticadas passaram pela origem HTTPS de homologação. A disponibilidade durante a apresentação depende dos serviços locais e do Funnel ativos. | **C**. |
| RA29 Manual de utilização | Documentação de entrega | Manual produzido, validado na prática e aprovado pelo desenvolvedor em 02/12/2026. PDF e DOCX presentes no repositório local, com SHA-256 conferidos. | **C**. |

O 13D cruzou a matriz com as rotas do frontend e as jornadas reais e simuladas. As evidências integradas abrangem os relatórios e seus PDFs, abertura e escrituração, cadastro e contexto empresarial, estoque com PEPS, patrimônio, depreciação, conciliação, fechamento, continuidade e auditoria. RA06 é não aplicável, RA17 tem avaliação dirigida, e RA28 e RA29 dependem da entrega. [Cobertura do frontend](../frontend/README.md#13d--validação-final)

## Suficiência da auditoria

O 12A registra dez novos eventos de escrita nas operações públicas de escrituração manual, abertura, estorno manual e catálogo de produtos. `CANCELAR_RASCUNHO_MANUAL` e `ATUALIZAR_EMPRESA` já existiam e tiveram a projeção ajustada. Os eventos internos de estoque, patrimônio, depreciação, fechamento, continuidade e autenticação conservaram a semântica anterior. Comandos técnicos integrados continuam auditados no módulo de origem.

Remoções são recuperáveis por referência e preservam estado anterior, autor e instante. Para partidas, a API devolve lançamento, conta, débito ou crédito e valor exato. Para estornos cancelados, devolve original, rascunho, contexto e partidas excluídas. O teste recria o estorno após cancelamento e confirma o vínculo e a numeração. O catálogo preserva o cadastro e os estados de atividade anteriores e posteriores. Comandos sem transição efetiva não geram alteração fictícia.

O histórico empresarial requer usuário ativo e titularidade. O pessoal restringe-se aos próprios eventos em escopo autorizado. Ambos preservam filtros, página padrão de 50 e máxima de 100, ordenação determinística e acesso histórico do titular a empresas arquivadas. O campo opcional `partidas` contém UUIDs, tipo e decimal como string. A seleção de chaves e tipos impede exposição do JSON bruto. A lista de partidas por evento não tem limite próprio e retorna integralmente os itens válidos. Eventos com muitas partidas podem produzir respostas maiores. O efeito deve ser observado com volumes de implantação.

A exigência de histórico de modificações e operações é atendida pela recuperação do fato, do responsável e dos dados contábeis pertinentes. A trilha não reconstrói versões integrais das entidades. Históricos livres não são copiados nos novos eventos. Os valores de cadastro empresarial permanecem no evento persistido e a API expõe quais atributos mudaram. Senhas, hashes, tokens e identificadores de sessão ficam fora da projeção e dos eventos de autenticação. Essas restrições preservam a informação necessária à auditabilidade sem expor detalhes privados.

A operação e o evento usam a mesma transação. A captura dos dados anteriores respeita os bloqueios existentes. Falhas induzidas comprovaram rollback de exclusões, preservação da reserva de estorno, atividade do produto e próxima numeração. As garantias anteriores de confirmação, imutabilidade, encerramento e isolamento foram mantidas.

Eventos já persistidos foram preservados. Operações antigas sem trilha seguem irrecuperáveis. O provisionamento deve registrar se usará base nova ou existente. Se houver reaproveitamento, documentar o início da cobertura e manter o histórico existente. A correção não gera registros retroativos.

## Demais garantias e limitações

- A comparação de código preserva os **64 pares de método e caminho**, sendo seis de autenticação, 52 contábeis e seis PDF. V1–V15 permanecem intactas. Flyway está habilitado e o Hibernate usa `ddl-auto: validate`.
- Os fluxos de constituição, escrituração, saldos iniciais, estoque, patrimônio, relatórios e fechamento permanecem cobertos pelos cenários anteriores. A apuração, a estrutura da DRE e a separação entre bancos de teste e desenvolvimento foram preservadas.
- Os PDFs reutilizam cálculos contábeis, exigem sessão e titularidade e retornam anexo privado. O Histórico abrange todos os lançamentos persistidos no recorte de um exercício, inclusive rascunhos, originais estornados e lançamentos técnicos. O Diário usa a escrituração efetiva. O requisito documentado pede o histórico de lançamentos. A revisão não identificou exigência de consolidar múltiplos exercícios em um arquivo.
- Nas amostras, “Descrição de conferência.” vem de uma fixture de `ApiContabilWebTest`. A repetição de 95 linhas no último de 55 lançamentos exercita paginação e preservação do fim do histórico. A revisão visual anterior de dez amostras e 78 páginas foi reaproveitada.
- A composição PDF usa memória proporcional ao recorte. Caracteres fora da fonte incorporada geram 422, com os dados originais preservados. Páginas finais podem conter só totais. O ajuste de cabeçalhos e ocupação de página é opcional.
- Listas operacionais sem paginação, custo de consultas patrimoniais, diagnóstico reduzido de alguns erros e restrições às consultas operacionais de empresas arquivadas permanecem como limitações documentadas. A interface deve preservar decimais e números contábeis acima da faixa segura do JavaScript.
- O teste funcional demonstrou 30 cadastros e 30 logins válidos no mesmo IP em janela controlada. Há quatro vagas simultâneas de operações criptográficas por instância. Vazão da hospedagem, simultaneidade da turma e respostas a picos ainda precisam de teste no destino.

## Empacotamento e preparação da implantação

O 14A adicionou a distribuição da SPA e o perfil de produção após o merge em `789f1fe`. O desenvolvedor executou `.\scripts\test.ps1` em PostgreSQL 18.4, base `lex_test` e schema V15. O Maven terminou com `BUILD SUCCESS` em 7 min 41 s, às 23h45min37s de 29/11/2026 (UTC−03:00).

Foram 259 testes, com zero falhas, erros ou ignorados, em 22 classes. Foram compiladas 114 fontes Java principais e 23 de teste. Os seis testes de `DistribuicaoSpaTest` passaram.

O JAR único foi inspecionado e executado em ambiente descartável. O frontend passou em 29 testes Vitest e quatro jornadas Playwright reais contra o JAR. As seis jornadas simuladas do 13D foram reaproveitadas. O desenvolvedor conferiu o SHA-256 do artefato antes da suíte. O `clean` removeu o JAR de `target`, e a implantação requer um novo empacotamento. [Empacotamento e validação](producao.md)

## Próxima etapa

**Incremento 14C — Restauração e capacidade.** A etapa prevê restauração em base independente com dados contábeis representativos, cópia independente criptografada e avaliação de capacidade para 30 alunos no equipamento da apresentação. [Encerramento do 14B](andamento.md#encerramento-do-14b)

A meta interna é 30/11/2026 e o prazo acadêmico é 02/12/2026. Conformidade integral de acessibilidade, capacidade, implantação, link, manual e demonstração requerem evidência própria.
