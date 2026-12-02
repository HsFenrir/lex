# LEX — Andamento e passagem de contexto

Atualização em 29/11/2026, após a aprovação técnica do backend nos incrementos 12 e 12A. Meta interna em 30/11/2026 e prazo acadêmico em 02/12/2026.

## 1. Base verificada

- O checkpoint publicado é o 11B, `5157c6f95b11184e68e08f58df02964fd2046b8f`. As referências locais `HEAD`, `main`, `origin/main` e `origin/HEAD` coincidem nesse checkpoint. A base técnica validada inclui a correção de auditoria do 12A na árvore de trabalho e a correção editorial do aviso de licenciamento.
- O 6E foi concluído e publicado em `d2ca25a`, com a estratégia de contingência frontend e os atributos para arquivos binários. O 7A foi concluído e publicado em `23ed409`, com a estrutura de estoque PEPS e a V8. Na revisão do 7B, `HEAD` e a referência local `origin/main` apontavam para `23ed409`. O 7B foi concluído e validado na árvore de trabalho.
- O 7B foi publicado em `a98a22e`, checkpoint de `HEAD` e da referência local `origin/main` na revisão do 8A. O 8A foi concluído e validado na árvore de trabalho, com aquisição patrimonial integrada e schema V9.
- O 8A foi publicado em `b7684c4` (`feat: implement asset management and acquisition accounting`), checkpoint da revisão do 8B.
- Incremento 4C publicado em `677d725`. Incremento 5A publicado em `d82f341` (`feat: implement trial balance and hierarchical account aggregation`), com seis arquivos, 512 inserções e nove exclusões. Incremento 5B publicado em `37d2da4`. Incremento 4D publicado em `bba714b`. Os incrementos 6A a 6C foram publicados em `597f34e`. O 6D entregou o planejamento da integração web.
- As metas de 25/11 foram integralmente concluídas. Os serviços de Livro Diário e Livro Razão foram antecipados em relação às atividades previstas para 26/11.
- AGENTS.md e documentação inicial publicados em 9d41a94. Incremento 1 publicado em 54a4b39, script de testes em 9fbd7d1, escopo acadêmico confirmado em 1bf3fbc e incremento 2 publicado em 47cf2a8.
- Java 21.0.10, Maven Wrapper (Maven 3.10.1 relatado pelo Codex), Spring Boot 4.1.2, Hibernate ORM 7.4.13.Final, PostgreSQL 18.4, conforme relatórios/logs locais. Conferir pom.xml antes de mudanças.
- No incremento 6, foram compiladas 50 fontes principais e 15 fontes de teste. Flyway V1–V7 validado, schema `public` na V7 e Hibernate em `ddl-auto: validate`.

## 2. Evidência de regressão

A execução integral do 12A pelo desenvolvedor terminou em 29/11/2026 às 02:53:07 (UTC−03:00), em 06:11 min, com `BUILD SUCCESS`. Os 21 relatórios Surefire somam **253 testes aprovados, zero falhas, erros ou ignorados**. Foram compiladas 112 fontes principais e 22 de teste. O alvo foi PostgreSQL 18.4 em `lex_test`, schema V15. Os quatro novos testes MVC cobrem exclusões, histórico empresarial e pessoal, abertura, confirmação, estorno, catálogo, isolamento e rollback. [Validação do backend](validacao-backend.md)

A execução integral do 11B pelo desenvolvedor terminou em 29/11/2026 às 01:44:01 (UTC−03:00), em 05:56 min, com `BUILD SUCCESS`. Os **21 relatórios Surefire** confirmam **249 testes aprovados**, com zero falhas, erros ou ignorados. São 246 testes anteriores e três novos testes MVC de PDF. `ApiContabilWebTest` passou em 12/12, `AutenticacaoWebTest` em 16/16 e `LimiteAutenticacaoTest` em 3/3. As 112 fontes principais e 22 fontes de teste correspondem às classes compiladas antes dos relatórios. A execução usou PostgreSQL 18.4 em `lex_test`, com schema V15 e classpath sem Brotli4j. O registro `DataIntegrityViolationException` e o aviso `uk_empresa_cnpj` correspondem, respectivamente, à falha de auditoria induzida e à duplicidade cadastral dos testes existentes.


A execução integral do 11A, feita pelo desenvolvedor, terminou em 29/11/2026 às 00:57:15 (UTC−03:00), em 07:42 min, com `BUILD SUCCESS`. Os **21 relatórios Surefire** confirmam **246 testes aprovados**, com zero falhas, erros ou ignorados. São 237 testes anteriores e nove novos testes MVC. `ApiContabilWebTest` passou em 9/9, `AutenticacaoWebTest` em 16/16 e `LimiteAutenticacaoTest` em 3/3. Foram conferidas 107 fontes principais e 22 fontes de teste. Cada classe é contemporânea ou posterior à fonte correspondente, e cada relatório é posterior à classe de teste. A execução usou PostgreSQL 18.4 em `lex_test`, com schema V15 e migrations V1–V15 preservadas. O registro `DataIntegrityViolationException` do teste MVC corresponde à falha de auditoria induzida para testar o rollback. O aviso `uk_empresa_cnpj` corresponde aos cenários de duplicidade esperados.


No 10C, a execução integral do desenvolvedor terminou em 28/11/2026 às 22:35:20 (UTC−03:00), em 05:16 min, com `BUILD SUCCESS`. Os 20 relatórios Surefire confirmam **237 testes aprovados, zero falhas, erros ou ignorados**, com os 231 anteriores e seis novos. `GerenciamentoContabilServiceTest` passou em 10 casos, `LivroRazaoServiceTest` em seis e `FechamentoContabilServiceTest` em 20. As 89 fontes principais e 21 fontes de teste precedem as classes compiladas de 22:30:12 a 22:30:22. Os relatórios foram gravados de 22:30:57 a 22:35:20. A execução usou PostgreSQL 18.4 no banco `lex_test` e schema V15.

No 10B, a execução de `.\scripts\test.ps1` pelo desenvolvedor terminou em 28/11/2026 às 21:40:51 (UTC−03:00), em 05:21 min, com `BUILD SUCCESS`. Os 20 relatórios Surefire confirmam **231 testes aprovados, zero falhas, erros ou ignorados**. São 212 testes anteriores e 19 do 10B, com 16 em `AutenticacaoWebTest` e três em `LimiteAutenticacaoTest`. Os nomes dos casos coincidem com as fontes. As 86 fontes principais e as 21 fontes de teste precedem as classes compiladas entre 21:35:39 e 21:35:50. Os relatórios foram gerados entre 21:36:31 e 21:40:51. A execução usou PostgreSQL 18.4 no banco `lex_test`, com schema V15. A revisão reaproveitou a execução integral.

No 10A, a execução de `.\scripts\test.ps1` pelo desenvolvedor terminou em 28/11/2026 às 01:56:13 (UTC−03:00), em 03:13 min, com `BUILD SUCCESS`. Os 18 relatórios Surefire confirmam **212 testes aprovados, zero falhas, erros ou ignorados**. As 17 classes anteriores somam 204 testes e `GerenciamentoContabilServiceTest` passou nos oito casos declarados na fonte. As 76 fontes principais e as 19 fontes de teste precedem as classes compiladas entre 01:53:13 e 01:53:32. Os relatórios foram gerados entre 01:54:12 e 01:56:13. A execução usou PostgreSQL 18.4 no banco `lex_test`, com 15 migrations validadas e schema público na V15. A revisão manteve a execução original como evidência.

No 5A, a execução de 26/11/2026 terminou às 20:10:57 (UTC−03:00), em 01:03 min, com `BUILD SUCCESS`. Foram aprovados **110 testes**, incluindo os cinco de `BalanceteServiceTest`, com zero falhas, erros ou ignorados.

No 5B, o desenvolvedor executou `.\scripts\test.ps1` em 26/11/2026, com término às 22:32:20 (UTC−03:00), duração de 01:03 min e `BUILD SUCCESS`. Os 14 relatórios Surefire confirmam **116 testes, zero falhas, zero erros e zero ignorados**, incluindo seis casos de `DemonstracoesContabeisServiceTest` e os 110 anteriores. As classes dos nove arquivos do incremento foram compiladas após as últimas alterações nas fontes e antes da geração dos relatórios. Os seis métodos de teste das demonstrações coincidem com os casos do Surefire.

No 4D, o desenvolvedor executou `.\scripts\test.ps1` em 26/11/2026, com término às 22:49:19 (UTC−03:00), duração de 01:19 min e `BUILD SUCCESS`. Os 14 relatórios Surefire confirmam **121 testes, zero falhas, zero erros e zero ignorados**. `AberturaContabilServiceTest` teve 13 casos aprovados, incluindo os cinco novos. Os 116 anteriores também passaram. As três classes alteradas foram compiladas após as últimas alterações nas fontes e antes da geração dos relatórios.

Após a correção da fixture de abertura, o desenvolvedor executou `.\scripts\test.ps1` em 26/11/2026. A execução terminou às 23:44:27 (UTC−03:00), em 01:31 min, com `BUILD SUCCESS`. Os 15 relatórios Surefire correspondem às fontes atuais e confirmam **133 testes, zero falhas, zero erros e zero ignorados**. `FechamentoContabilServiceTest` aprovou 12 de 12 casos e `AberturaContabilServiceTest`, 13 de 13. Os 121 casos anteriores foram preservados. As classes e a cópia da V7 no diretório de compilação são posteriores às fontes e anteriores aos relatórios.

Nova regressão do checkpoint `597f34e`, executada pelo desenvolvedor com `.\scripts\test.ps1`, terminou em 27/11/2026 às 00:07:27 (UTC−03:00), em 01:13 min, com `BUILD SUCCESS`. A conferência dos 15 relatórios Surefire confirmou **133 testes, zero falhas, zero erros e zero ignorados**. Essa execução usou PostgreSQL 18.4 e schema de testes V7.

A execução do desenvolvedor após a correção do teste do 7A terminou em 27/11/2026 às 01:23:37 (UTC−03:00), em 01:14 min, com `BUILD SUCCESS`. Os 16 relatórios Surefire confirmam **141 testes, zero falhas, zero erros e zero ignorados**, incluindo os oito de `EstoqueServiceTest` e os 133 anteriores. Foram compiladas 54 fontes principais e 16 fontes de teste. A execução usou PostgreSQL 18.4 e schema V8. O Surefire registra a instalação desde V1 e o upgrade de V7 para V8 em schemas descartáveis. A V8 local tem o mesmo SHA-256 da cópia em `target/classes`, e as migrations V1–V7 coincidem com as do checkpoint `597f34e`.

No 7B, o desenvolvedor executou `.\scripts\test.ps1`. A execução terminou em 27/11/2026 às 01:41:24 (UTC−03:00), em 01:21 min, com `BUILD SUCCESS`, PostgreSQL 18.4 e schema V8. Foram compiladas 56 fontes principais e 16 fontes de teste. Os 16 relatórios Surefire confirmam **148 testes aprovados, zero falhas, zero erros e zero ignorados**. `EstoqueServiceTest` aprovou 15 casos, incluindo os sete novos e os oito do 7A. Os 141 testes anteriores foram preservados. Os 15 nomes de casos no Surefire coincidem com os métodos atuais. As classes dos seis arquivos do 7B foram compiladas entre 01:40:13 e 01:40:19, depois das últimas alterações nas fontes e antes da geração dos relatórios, entre 01:40:52 e 01:41:24. V1–V8 coincidem com o checkpoint `23ed409` e com as cópias em `target/classes`.

No 8A, a execução do desenvolvedor terminou em 27/11/2026 às 02:06:50 (UTC−03:00), em 01:32 min, com `BUILD SUCCESS`, PostgreSQL 18.4 e schema V9. Foram compiladas 61 fontes principais e 17 fontes de teste. Os 17 relatórios Surefire confirmam **154 testes aprovados, zero falhas, zero erros e zero ignorados**, incluindo os seis de `AtivoPatrimonialServiceTest` e os 148 anteriores. Os seis casos coincidem com os métodos atuais. As classes do 8A foram compiladas entre 02:05:28 e 02:05:33, após as últimas alterações nas fontes e antes dos relatórios, gravados de 02:06:10 a 02:06:50. Os relatórios registram instalação desde V1 e upgrade de V8 para V9. V1–V8 coincidem com o checkpoint `a98a22e` e a V9 tem o mesmo SHA-256 da cópia em `target/classes`.

A suíte do incremento 6 usou o perfil `test` no PostgreSQL 18.4 em `jdbc:postgresql://127.0.0.1:5432/lex_test`. Foram validadas sete migrations, com o schema `public` na V7 e 28 schemas descartáveis. A execução anterior aplicou a V7 sobre o `public` que estava na V6. A suíte cobre também o upgrade com exercício legado em schema descartável e a instalação desde a V1. Os testes aguardam o encerramento das threads com timeout e removem os schemas em `finally`. O script exige a role `lex_test_runner` e a ausência de privilégio `CONNECT` em `lex_dev` antes de iniciar o Maven.

No 8B, a execução de `.\scripts\test.ps1` pelo desenvolvedor terminou em 27/11/2026 às 02:34:54 (UTC−03:00), em 02:11 min, com `BUILD SUCCESS`. O ambiente foi PostgreSQL 18.4, banco `lex_test` e schema V10. Foram compiladas 65 fontes principais e 17 classes de teste. O Spring identificou 12 repositórios JPA. Os 17 relatórios Surefire confirmam **166 testes aprovados, zero falhas, zero erros e zero ignorados**, com os 154 anteriores e 12 novos. Os 18 casos de `AtivoPatrimonialServiceTest` coincidem com os métodos atuais. As classes alteradas foram compiladas entre 02:32:53 e 02:33:03, depois das fontes e antes dos relatórios, gravados de 02:33:50 a 02:34:54. Os relatórios registram a instalação desde V1 e o upgrade de V9 para V10. V1–V9 coincidem com `b7684c4`. A V10 local e a cópia em `target/classes` têm SHA-256 `e360c838fff0ce27d41f03de722a7bb5ec8ec2ab48cf284ff3c6188d3fd4d66c`.

Após a correção temporal, `.\scripts\test.ps1` terminou em 27/11/2026 às 02:55:34 (UTC−03:00), em 02:00 min, com `BUILD SUCCESS`, PostgreSQL 18.4, banco `lex_test` e schema V11. Os 17 relatórios Surefire confirmam **174 testes aprovados, zero falhas, zero erros e zero ignorados**. Foram compiladas 65 fontes principais e 18 fontes de teste. Os 26 casos de `AtivoPatrimonialServiceTest` coincidem com os métodos atuais. As classes alteradas foram compiladas entre 02:53:41 e 02:53:49, após as fontes e antes dos relatórios, de 02:54:24 a 02:55:34. O Flyway registrou instalação desde V1 e upgrades de V6, V7, V8, V9 e V10 até V11. V1–V9 coincidem com `b7684c4`. V10 e V11 coincidem com as cópias compiladas. A V10 também mantém o SHA-256 da validação anterior.

Após a correção da continuidade anual, `.\scripts\test.ps1` terminou em 27/11/2026 às 03:17:01 (UTC−03:00), em 02:04 min, com `BUILD SUCCESS`, PostgreSQL 18.4, banco `lex_test` e schema V12. Foram compiladas 65 fontes principais e 18 fontes de teste. O Spring identificou 12 repositórios JPA. Os 17 relatórios Surefire confirmam **179 testes aprovados, zero falhas, zero erros e zero ignorados**, com 174 anteriores e cinco novos de continuidade anual. Os 17 casos de `FechamentoContabilServiceTest` e os 26 de `AtivoPatrimonialServiceTest` coincidem com os métodos atuais. As classes alteradas foram compiladas entre 03:15:08 e 03:15:17, após as fontes e antes dos relatórios, gravados entre 03:15:52 e 03:17:01. O Flyway registrou instalação desde V1 e upgrade de V11 para V12. V1–V9 coincidem com `b7684c4`, V10 e V11 mantêm os hashes das validações anteriores e V10–V12 coincidem com as cópias compiladas.

| Classe | Testes aprovados no 8B |
|---|---:|
| AberturaContabilServiceTest | 13 |
| AtivoPatrimonialServiceTest | 26 |
| BalanceteServiceTest | 5 |
| EstornoLancamentoContabilServiceTest | 19 |
| FechamentoContabilServiceTest | 17 |
| ConfirmacaoLancamentoContabilServiceTest | 18 |
| DemonstracoesContabeisServiceTest | 6 |
| EstoqueServiceTest | 15 |
| LancamentoContabilServiceTest | 25 |
| LivroDiarioServiceTest | 5 |
| LivroRazaoServiceTest | 5 |
| PlanoContasServiceTest | 8 |
| ContaContabilRepositoryTest | 4 |
| LancamentoContabilRepositoryTest | 6 |
| PartidaContabilRepositoryTest | 5 |
| PlanoContasRepositoryTest | 1 |
| LexApplicationTests | 1 |
| Total | 179 |

No 9A, a execução do desenvolvedor com `.\scripts\test.ps1` terminou em 28/11/2026 às 00:34:42 (UTC−03:00), em 03:41 min, com **BUILD SUCCESS**. Os 17 relatórios Surefire confirmam **196 testes aprovados, zero falhas, erros ou ignorados**, com 179 casos anteriores e 17 novos. Estoque teve 24/24, patrimônio 34/34, fechamento 17/17 e estorno 19/19. As 69 fontes principais e 18 de teste correspondem às classes compiladas de 00:31:13 a 00:31:33. A última fonte é de 00:29:46, e os relatórios foram gravados de 00:32:21 a 00:34:41.

A suíte usou PostgreSQL 18.4, banco `lex_test` e schema V14. O Flyway registrou instalações desde V1 e upgrades até V14, incluindo o cenário com a lacuna de 2027 criada na V11 e verificada após o upgrade. V1–V12 coincidem com `c01c9cc`. V13 e V14 mantêm os hashes das validações anteriores e coincidem com as cópias compiladas. A contagem de 15 em schemas descartáveis inclui o marcador de criação do schema. O `public` valida 14 migrations e a versão final é V14.

No 9B, `.\scripts\test.ps1` terminou em 28/11/2026 às 01:21:47 (UTC−03:00), em 03:32 min, com **BUILD SUCCESS**, PostgreSQL 18.4, banco `lex_test` e schema V15. Os 17 relatórios Surefire confirmam **204 testes aprovados**, com zero falhas, erros ou ignorados. Foram identificados os 196 casos do 9A e oito novos. Estoque teve 29/29, patrimônio 37/37, estorno contábil 19/19 e fechamento 17/17. A última fonte é de 01:10:16. As classes das 70 fontes principais e 18 de teste foram compiladas de 01:18:29 a 01:18:46, antes dos relatórios gravados de 01:19:34 a 01:21:46. O Flyway registrou instalação desde V1 e upgrade V14→V15. V1–V14 coincidem com `bc0ef2d` e a V15 coincide com a cópia compilada.

Os cenários negativos incluem violações esperadas das chaves estrangeiras `fk_conta_pai` e `fk_conta_reduzida` e das regras de unicidade `uq_lancamento_estorno_unico` e `uq_lancamento_numero_empresa_exercicio`. Os testes respectivos passaram. A colisão de número foi provocada após a alocação para verificar que o lançamento permanece em rascunho e a atualização do contador é revertida.

O teste de rollback do estorno provocou uma falha na transição do original após o `flush` da confirmação do estorno, por meio da constraint `teste_bloquear_estornado` em schema descartável. A verificação em outra transação confirmou que o original permaneceu `CONFIRMADO`, o estorno voltou a `RASCUNHO` sem número, a reserva foi mantida e a sequência foi revertida.

Na validação do incremento 1, em 25/11 às 01:46:32 (UTC−03:00), `.\mvnw.cmd -o clean test` concluiu com 50 testes aprovados. As falhas de renderização do PSReadLine na inserção manual do bloco não afetaram esse resultado.

## 3. Implementação disponível e pontos de inspeção

| Área | Estado |
|---|---|
| Usuário, empresa, auditoria | Autenticação por sessão, cadastro, troca de senha e auditoria de segurança validados. Os serviços verificam a titularidade empresarial. A consulta de auditoria permanece pendente. |
| Plano de contas | Modelo, contas, serviço e repositórios existentes; testes aprovados. |
| Exercício/período | Entidades, repositórios e constraints existentes. |
| Lançamento/partida | Entidades e repositórios, mapeamentos compostos e testes de persistência aprovados. |
| Sequência | Alocação atômica validada, com contador independente por empresa e exercício. |
| Serviços de lançamento | Incrementos 1 a 3 validados. Criação de rascunho, inclusão e remoção de partidas manuais, confirmação com numeração atômica e estorno completo disponíveis. |
| Livro Diário | Incremento 4A validado. Serviço de emissão e consulta compartilhada de partidas escrituradas disponíveis. |
| Livro Razão | Incremento 4B validado. Emissão por conta analítica e apuração compartilhada de saldos disponíveis. |
| Saldos iniciais | Abertura manual no primeiro exercício da empresa. O 4D valida o limite temporal da migração em cada confirmação. |
| Balancete de Verificação | Incremento 5A publicado. Apuração por conta e agregação pela hierarquia do plano. |
| Balanço Patrimonial e DRE | Incremento 5B validado. Emissão por data-base e intervalo, respectivamente. |
| Fechamento e continuidade | Fechamentos mensal e anual verificam depreciação, conciliação operacional e integralização da abertura. A continuidade transporta os saldos e mantém os vínculos operacionais originais. |
| Estoque PEPS | Cadastro, consultas, importação inicial, compras, vendas e estorno da última movimentação efetiva. Compras e vendas aguardam a integralização da abertura. |
| Controle patrimonial | Aquisição, disponibilidade, importação, depreciação individual e coletiva e histórico auditável. Aquisições regulares e a última apropriação efetiva podem ser estornadas conforme as regras do 9B. |
| API/frontend | Spring MVC e Thymeleaf como dependências. Seis rotas de autenticação implementadas. Controllers contábeis e telas permanecem planejados. |

### Arquivos e contratos do incremento 1

- `LancamentoContabilService.java` implementa as três operações transacionais.
- `PartidaContabil.java` valida conta analítica ativa e valor compatível com `NUMERIC(19,2)`, sem arredondamento.
- `ContaContabilRepository.java` consulta a conta por ID e plano. `PartidaContabilRepository.java` consulta a partida por ID e lançamento.
- `LancamentoContabilServiceTest.java` cobre os 25 casos de integração do incremento.

| Assinatura | Regra |
|---|---|
| `LancamentoContabil criarRascunho(UUID empresaId, UUID usuarioId, UUID exercicioId, UUID periodoId, LocalDate data, String historico)` | Valida usuário ativo, titularidade e empresa ativa e não arquivada, exercício e período vinculados e abertos, data no intervalo, plano da empresa e histórico. Persiste com origem manual, sem número nem dados de confirmação. |
| `PartidaContabil adicionarPartida(UUID empresaId, UUID usuarioId, UUID lancamentoId, UUID contaId, TipoPartida tipo, BigDecimal valor, String historico)` | Valida autorização, bloqueia o lançamento no escopo da empresa, exige estado rascunho e valida conta do plano, tipo, histórico, positividade, escala e precisão do valor. |
| `void removerPartida(UUID empresaId, UUID usuarioId, UUID lancamentoId, UUID partidaId)` | Valida autorização, bloqueia o rascunho no escopo da empresa e exclui somente a partida vinculada ao lançamento. |

O chamador fornece a identidade do usuário autenticado. As mutações usam `buscarParaAlteracao(id, empresaId)` com `PESSIMISTIC_WRITE`. O rascunho pode ficar vazio ou desequilibrado. Após o fechamento do exercício ou período, o serviço ainda permite editar as partidas de um lançamento que permanece em rascunho, em conformidade com a regra de mutação da V5.

### Contratos do incremento 2

- `LancamentoContabil confirmarLancamento(UUID empresaId, UUID usuarioId, UUID lancamentoId)` confirma um rascunho autorizado e registra número, responsável e horário. Exige usuário ativo, empresa ativa e não arquivada, exercício e período abertos, data dentro do período e ao menos duas partidas válidas e equilibradas em contas analíticas ativas do plano. A confirmação genérica rejeita rascunhos de estorno.
- `Optional<Long> alocarNumero(UUID empresaId, UUID exercicioId)`, em `SequenciaLancamentoRepository`, exige transação ativa. Usa `INSERT … ON CONFLICT … DO UPDATE … RETURNING` para iniciar em 1 ou incrementar atomicamente `ultimo_numero`. Ao atingir `Long.MAX_VALUE`, o SQL retorna zero linhas e o repositório devolve `Optional.empty()`. O serviço lança `IllegalStateException` antes de alterar o lançamento. Erros de persistência são propagados.

Os bloqueios são adquiridos na ordem **lançamento → período → exercício → empresa → usuário → contas ordenadas por ID → sequência**. O bloqueio pessimista do lançamento serializa confirmações e mutações de partidas do mesmo rascunho. Os bloqueios compartilhados protegem os estados consultados até o fim da transação. A linha da sequência serializa alocações para a mesma empresa e exercício. O contador e a confirmação são gravados na mesma transação, com `flush` antes do retorno. Os testes em transações independentes comprovaram uma única confirmação para o mesmo lançamento, números distintos para lançamentos do mesmo exercício e rollback do contador em caso de rejeição pelo banco.

A V6 amplia apenas os acumuladores de débito e crédito do trigger para `NUMERIC` sem precisão fixa. As partidas permanecem em `NUMERIC(19,2)`. Um teste confirma um lançamento equilibrado cujos totais agregados superam o limite de uma partida individual.

### Contratos do incremento 3

| Assinatura | Regra |
|---|---|
| `LancamentoContabil criarRascunhoEstorno(UUID empresaId, UUID usuarioId, UUID lancamentoOriginalId, UUID exercicioDestinoId, UUID periodoDestinoId, LocalDate data, String historico)` | Valida autorização, original confirmado e livre de reserva, destino aberto e data igual ou posterior à do original. Copia cada partida com a mesma conta, valor e histórico, invertendo débito e crédito. O rascunho fica sem número e reserva o original, que permanece confirmado. |
| `LancamentoContabil confirmarEstorno(UUID empresaId, UUID usuarioId, UUID estornoId)` | Revalida o vínculo e a equivalência por conta, tipo, valor e multiplicidade. Aloca o número no exercício de destino e grava a confirmação antes de marcar o original como `ESTORNADO`. Preserva os demais dados e partidas do original. |
| `void cancelarRascunhoEstorno(UUID empresaId, UUID usuarioId, UUID estornoId)` | Exclui as partidas do estorno em rascunho e depois o cabeçalho, liberando a reserva. O original permanece confirmado. |

As operações genéricas de adição e remoção de partidas e de confirmação rejeitam estornos em rascunho. A criação aceita origens `MANUAL` e `ABERTURA`. Um estorno não pode ser estornado. Contas inativas impedem a criação e a confirmação, mesmo quando estavam ativas na contabilização original. O cancelamento continua disponível para liberar a reserva.

O bloqueio do original precede o do estorno existente. Os demais recursos seguem a ordem definida no incremento 2. O índice único protege a reserva, e a confirmação do estorno, a alocação do número e a transição do original ocorrem em uma única transação. Os testes com transações independentes cobrem criação e confirmação concorrentes, confirmação contra cancelamento, cancelamento contra nova criação e estorno concorrente com confirmação manual no mesmo exercício.

As reversões de lançamentos de origem operacional dependem da integração com estoque, ativos e depreciação. O fluxo genérico rejeita estorno do encerramento técnico e da abertura automatizada. A auditoria geral dos estornos permanece pendente.

### Contrato do incremento 4A

`LivroDiarioService.emitir(UUID empresaId, UUID usuarioId, UUID exercicioId, LocalDate inicio, LocalDate fim)` retorna um `LivroDiario` para um intervalo inclusivo contido no exercício. A emissão exige usuário ativo e titular de uma empresa ativa e não arquivada. O serviço valida o exercício no escopo da empresa. As chaves estrangeiras compostas garantem o vínculo dos períodos dos lançamentos com o exercício e a empresa.

`PartidaContabilRepository.buscarMovimentosEscriturados(UUID empresaId, UUID exercicioId, LocalDate inicio, LocalDate fim)` é a consulta compartilhada. Retorna uma projeção escalar `MovimentoEscriturado` por partida em um único SQL, com os dados do lançamento, da conta e a referência do original quando houver estorno. Filtra por empresa, exercício e data contábil, com ordenação por data, número, UUID do lançamento e UUID da partida. Inclui lançamentos `CONFIRMADOS` e originais `ESTORNADOS`, preservando original e estorno em suas respectivas datas. Exclui `RASCUNHOS` e permite consultar exercícios e períodos encerrados e contas posteriormente inativadas. A descrição da conta vem do cadastro atual no momento da consulta.

O serviço agrupa as linhas em DTOs imutáveis, com listas copiadas e sem expor entidades JPA. O retorno identifica empresa, exercício e intervalo, preserva lançamentos e partidas individuais e inclui referências, históricos, origem e status. Os totais de débito e crédito por lançamento e por intervalo são calculados em `BigDecimal` a partir das mesmas linhas retornadas. A consulta única de movimentos evita N+1.

A emissão abre uma transação de leitura com `REPEATABLE_READ` quando executada sem transação externa, mantendo autorização, exercício e movimentos no mesmo snapshot. Se a chamada participar de uma transação externa com isolamento inferior, prevalece o isolamento externo e as validações e a consulta podem usar snapshots diferentes. Cabeçalhos, partidas e referências ainda compartilham o snapshot da instrução SQL de movimentos.

### Contrato do incremento 4B

`LivroRazaoService.emitir(UUID empresaId, UUID usuarioId, UUID exercicioId, UUID contaId, LocalDate inicio, LocalDate fim)` retorna um `LivroRazao` para uma conta analítica do plano da empresa e um intervalo inclusivo contido no exercício. A seleção de uma conta é obrigatória. O serviço rejeita explicitamente contas sintéticas, evitando agregação com seus descendentes. Os DTOs são imutáveis, com cópia da lista de movimentos, e apresentam a identificação e a natureza cadastrada da conta, os saldos e as partidas individuais com referências, históricos e saldo acumulado.

`ConsultaContabil` centraliza a validação de usuário ativo, titularidade, empresa ativa e não arquivada, exercício e intervalo. A extração preservou a ordem, as condições e as mensagens de erro da validação do Diário. A consulta original manteve os mesmos filtros e ordenação, e os cinco testes do Diário passaram após a mudança.

A sobrecarga de `buscarMovimentosEscriturados` filtra por conta diretamente no banco e lê as partidas desde o início do exercício até o fim do recorte em um único SQL. Preserva movimentos históricos de contas inativas e de exercícios e períodos encerrados. Inclui confirmados, originais estornados e estornos confirmados nas respectivas datas, excluindo rascunhos. A reconciliação automatizada com o Diário compara as partidas da conta na mesma ordem, com seus identificadores, valores e históricos.

`ApuracaoSaldos` concentra a lógica reutilizável no Balancete. Os movimentos anteriores ao início do intervalo, incluindo lançamentos `ABERTURA` escriturados no exercício, compõem o saldo anterior. Os movimentos do intervalo geram os totais de débito e crédito e o saldo acumulado após cada partida. O saldo final é o saldo anterior mais os débitos menos os créditos. Os débitos têm efeito positivo e os créditos, negativo. O sinal determina a natureza efetiva do saldo, devedor, credor ou zerado, independentemente da natureza cadastrada. A apuração usa `BigDecimal` sem arredondar nem restringir o total à precisão de uma partida.

O Razão segue a estratégia de leitura `REPEATABLE_READ` do Diário. Em uma transação externa com isolamento inferior, prevalece o isolamento externo e as validações e a consulta podem observar snapshots diferentes. Saldo anterior, movimentos e saldo final continuam derivados das linhas da mesma instrução SQL.

### Contrato do incremento 4C

`LancamentoContabilService.registrarSaldosIniciais(AberturaContabil abertura)` recebe um DTO imutável com empresa, usuário autenticado, exercício, período, data, histórico e uma lista copiada de `SaldoPorConta`, com conta, débito ou crédito e valor. Retorna `AberturaConfirmada`, com identificador, empresa, exercício, período, número, data, origem e responsável e instante da confirmação.

A operação cria o cabeçalho de origem `ABERTURA`, inclui as partidas e confirma na mesma transação. Reutiliza a autorização, a validação de calendário, contas analíticas e ativas do plano, valores e equilíbrio do núcleo. Exige ao menos duas contas distintas com valores positivos e aceita saldos de natureza contrária à cadastrada. A empresa sem saldos anteriores pode iniciar a escrituração sem abertura. Na migração, a abertura manual é permitida apenas no primeiro exercício cadastrado, em data válida de período aberto, inclusive durante o ano e com contas de resultado, desde que ainda não haja movimentos escriturados. Rascunhos podem existir.

A confirmação de uma abertura deve obter o número 1 na sequência atômica por empresa e exercício. A confirmação manual usa a mesma sequência. O 4C testou duas aberturas concorrentes em transações independentes e comprovou o rollback de cabeçalho, partidas e sequência após falha na confirmação. O 4D acrescentou testes diretos da disputa entre abertura e confirmação manual.

O estorno preserva a abertura no histórico e a abertura original, mesmo estornada, impede outra abertura manual. O Diário mostra os lançamentos nas respectivas datas contábeis, e o Razão incorpora as partidas aos movimentos e saldos de acordo com o recorte. Ambos os efeitos da abertura foram verificados na suíte.

A integração futura com `auditoria_evento` deve registrar empresa, usuário, operação e referência do lançamento, com os dados aplicáveis na mesma transação. Os valores de abertura de estoque e ativos deverão ser conciliados com os cadastros operacionais para evitar contabilização duplicada quando esses módulos entrarem em uso.

### Contrato do incremento 5A

`BalanceteService.emitir(UUID empresaId, UUID usuarioId, UUID exercicioId, LocalDate inicio, LocalDate fim)` retorna um `Balancete` imutável com empresa, exercício, intervalo inclusivo, linhas do plano completo, seis totais monetários e indicadores de equilíbrio do saldo anterior, dos movimentos e do saldo final. Reutiliza `ConsultaContabil` para autorização, isolamento e validação das datas.

A projeção escalar do plano inclui contas zeradas e inativas. Uma consulta de movimentos agrupados no banco por conta e tipo de partida separa o saldo anterior dos movimentos do intervalo, limitado ao exercício e às datas contábeis. Aplica o filtro compartilhado de escrituração, incluindo aberturas, originais estornados e estornos confirmados. `ApuracaoSaldos` usa `BigDecimal`, sem arredondamento nem limite de precisão de uma partida. O saldo final é o saldo anterior mais débitos menos créditos. Seu sinal determina a natureza efetiva.

As sintéticas recebem os saldos líquidos de seus descendentes pelo vínculo persistido `conta_pai_id`, de baixo para cima. Os totais gerais somam apenas analíticas e separam os saldos devedores e credores. Diferenças monetárias aparecem nos indicadores sem ajuste artificial. Hierarquia cíclica ou com pai inválido interrompe a emissão. Os testes reconciliam os totais dos movimentos com o Diário e os saldos analíticos com o Razão.

### Contratos do incremento 5B

- `BalancoPatrimonialService.emitir(UUID empresaId, UUID usuarioId, UUID exercicioId, LocalDate dataBase)` retorna `BalancoPatrimonial` com seções, contas analíticas, subtotais hierárquicos, saldo contábil assinado, valores de apresentação, diferença patrimonial e indicador de equilíbrio. Reutiliza o saldo final do Balancete na data-base, incluindo abertura e preservando a escrituração histórica. Totais partem das contas analíticas. Ativos usam o sinal contábil e passivos e PL usam o sinal invertido para apresentação. Contas redutoras permanecem na classificação correspondente, com o vínculo à conta reduzida, sem reclassificação por sinal.
- `DreService.emitir(UUID empresaId, UUID usuarioId, UUID exercicioId, LocalDate inicio, LocalDate fim)` retorna `Dre` com rubricas e subtotais verticais, contas de resultado e valores por origem em intervalo inclusivo. Usa créditos menos débitos, preservando os efeitos econômicos. Outras receitas e despesas são exibidas em rubricas próprias, pois o modelo reúne itens operacionais e ganhos ou perdas de alienação nessas classificações. Ambos os DTOs usam records e listas copiadas.

O BP usa `ATIVO_CIRCULANTE`, `ATIVO_NAO_CIRCULANTE`, `PASSIVO_CIRCULANTE`, `PASSIVO_NAO_CIRCULANTE` e `PATRIMONIO_LIQUIDO`. A DRE usa `RECEITA_BRUTA`, `DEDUCOES_RECEITA`, `CUSTOS`, `DESPESAS_OPERACIONAIS`, `RESULTADO_FINANCEIRO`, `OUTRAS_RECEITAS`, `OUTRAS_DESPESAS` e `TRIBUTOS_SOBRE_RESULTADO`. Os grupos patrimoniais são `ATIVO`, `PASSIVO` e `PATRIMONIO_LIQUIDO`. Os de resultado são `RECEITA`, `CUSTO` e `DESPESA`. As raízes sintéticas do modelo têm classificação nula.

Na falta de classificação explícita, a resolução usa ancestrais sintéticos do mesmo grupo. O BP também pode usar o vínculo com a conta reduzida e a correspondência inequívoca do grupo PL. Uma conta relevante sem classificação suficiente interrompe a emissão com código e UUID no diagnóstico.

O PL apresentado soma o PL escriturado e o resultado líquido ainda remanescente nas contas de resultado na data-base. Lucro aumenta o PL e prejuízo o reduz. Uma futura transferência escriturada reduz o remanescente e evita duplicidade. A diferença é calculada por ativo menos passivo menos PL. A suíte cruza os saldos do BP com o Razão e os movimentos da DRE com o Balancete, além de conferir a correspondência do resultado remanescente com o BP.

A DRE agrupa movimentos por conta, tipo e origem, preservando também a origem do original estornado. Separa movimentos econômicos, saldos importados na abertura, estornos de abertura e acumulado do exercício até o fim do recorte. O saldo importado entra no resultado demonstrado quando o recorte começa no início do exercício e alcança a abertura. Nos recortes parciais que atingem esse histórico, o relatório sinaliza a falta de detalhamento e expõe a abertura separadamente quando ela está no intervalo. Os estornos afetam as respectivas datas contábeis. A DRE usa modelo próprio aprovado pelo desenvolvedor. A revisão do 13C registra a alteração da diretriz acadêmica que dispensou o modelo específico.

A V7 acrescentou `ENCERRAMENTO`. A consulta da DRE exclui os movimentos técnicos identificados por essa origem, inclusive eventuais reversões identificadas pela origem do original. Os movimentos econômicos, os estornos ordinários e o tratamento da abertura de migração são preservados.

As três emissões reutilizam as regras de autorização e escrituração e usam agregação em `BigDecimal`, sem arredondamento e sem consultas N+1. Em chamadas independentes, a transação de leitura `REPEATABLE_READ` mantém o snapshot entre consultas. Quando há transação externa com isolamento inferior, prevalece o isolamento externo.

### Proteção temporal do incremento 4D

`LancamentoContabilService.registrarConfirmacao` valida a data contábil após a alocação provisória do número e antes da confirmação. O repositório consulta a data da abertura persistida na mesma empresa e no mesmo exercício, incluindo aberturas `CONFIRMADAS` e `ESTORNADAS`. Rascunhos preexistentes passam pela mesma validação. São permitidas operações na data da abertura e retroativos legítimos em períodos abertos a partir desse marco. A abertura tem o número 1 e precede as operações confirmadas na mesma data. Sem abertura, a confirmação segue o fluxo anterior.

A sequência da empresa e do exercício serializa as operações sem acrescentar bloqueios nem mudar sua ordem. Em `READ COMMITTED`, a consulta executada após o UPSERT obtém um novo snapshot e vê a abertura que foi confirmada enquanto a operação aguardava a sequência. Com snapshot fixo, uma alteração concorrente da sequência fora do snapshot pode causar falha de serialização.

Três testes em transações independentes observaram o bloqueio real na sequência antes de liberar o commit da primeira operação. Quando a abertura obteve precedência, a confirmação anterior ao marco foi rejeitada e a confirmação na mesma data recebeu o número 2. Quando a confirmação manual obteve precedência, a abertura foi rejeitada. As verificações persistentes confirmaram que o rollback devolve o número provisório, preserva o rascunho manual rejeitado sem dados de confirmação e evita resíduos da abertura rejeitada. Os demais testes cobriram o marco após estorno, o isolamento por empresa e exercício e a aceitação de retroativos válidos.

A proteção fica na camada de aplicação. Escritas diretas que ignorem o serviço podem contorná-la. Os futuros módulos operacionais devem reutilizar o núcleo de confirmação. O transporte patrimonial deve distinguir a abertura automatizada da abertura manual de migração, que estabelece o limite temporal.

### Contratos dos incrementos 6A, 6B e 6C

- `FechamentoContabilService.encerrarPeriodo(UUID empresaId, UUID usuarioId, UUID exercicioId, UUID periodoId)` retorna `PeriodoEncerrado` com exercício, período e data final. Exige exercício e período abertos, meses anteriores cadastrados encerrados, ausência de rascunhos e escrituração equilibrada. Preserva os saldos de resultado. Dezembro fica reservado ao fechamento anual.
- `FechamentoContabilService.encerrarExercicio(UUID empresaId, UUID usuarioId, UUID exercicioId)` retorna `ExercicioEncerrado` com os exercícios de origem e destino, o resultado líquido e os IDs dos lançamentos técnicos quando gerados. Exige dezembro aberto, meses anteriores cadastrados encerrados, ausência de rascunhos, equilíbrio e classificação suficiente.

O anual apura pelo Balancete os saldos analíticos até o fim do exercício e inverte as partidas para zerar as contas de resultado. A contrapartida usa **Lucros Acumulados (3.3.001)** ou **Prejuízos Acumulados (3.3.002)** pelo vínculo com a conta do modelo padrão versão 1. Resultado líquido zero dispensa a contrapartida de PL. Contas de resultado já zeradas dispensam o lançamento técnico. Saldos agregados superiores ao limite de `NUMERIC(19,2)` são divididos em partidas representáveis, sem arredondamento.

A migration `V7__registrar_encerramento_e_continuidade.sql` admite a origem `ENCERRAMENTO` e garante sua unicidade por empresa e exercício. Adiciona `exercicio_origem_id` com unicidade e chave estrangeira no escopo da empresa. As migrations V1–V6 e os triggers de confirmação e imutabilidade foram preservados. O lançamento técnico é confirmado antes de encerrar dezembro e o exercício. A suíte confirma que a DRE permanece equivalente antes e depois do fechamento, que o BP mantém o equilíbrio com o resultado já escriturado no PL e que Diário, Razão e Balancete incluem os movimentos técnicos.

A continuidade cria ou completa os 12 períodos do sucessor imediato e rejeita um destino incompatível ou com escrituração. Transporta apenas saldos analíticos de Ativo, Passivo e PL, inclusive redutoras e saldos invertidos. Contas inativas com saldo a escriturar bloqueiam a operação. Quando há saldo a transportar, a abertura usa a origem `ABERTURA`, o primeiro dia do exercício e o número 1. O vínculo distingue a abertura automatizada da abertura manual de migração e registra a continuidade mesmo quando o saldo zero dispensa um lançamento. Um exercício posterior com predecessor cadastrado exige esse vínculo antes de confirmar operações. A abertura manual segue restrita ao primeiro exercício.

O fechamento usa `READ COMMITTED` e bloqueia os períodos em ordem cronológica, da origem para o destino, antes dos exercícios. Em seguida, valida autorização, contas e sequência no fluxo de confirmação. A verificação de rascunhos consulta a escrituração sem bloquear lançamentos de terceiros. Os testes em transações independentes observaram o bloqueio em disputas com confirmação manual, criação de rascunho, estorno, outro fechamento anual e confirmação no sucessor durante o transporte.

O fechamento anual e o transporte gravam lançamentos, partidas, sequências, vínculo, estados e eventos em uma transação. O teste de falha forçada na confirmação da abertura verificou o rollback do conjunto. A auditoria localizada em `auditoria_evento` registra `ENCERRAR_PERIODO`, `ENCERRAR_EXERCICIO` e `TRANSPORTAR_SALDOS`, com empresa, usuário, data contábil e referências aplicáveis.

A primeira execução do incremento teve 132 aprovações e um erro. O teste de abertura preservava corretamente o rascunho manual de 14/05/2026, rejeitado por ser anterior ao marco de migração de 15/05/2026, mesmo após o estorno da abertura. O rascunho passou a bloquear o fechamento de maio na preparação da continuidade. Depois das assertions de preservação, a fixture remove as partidas pelo serviço e exclui somente o cabeçalho via JPA, na ordem exigida pelas constraints e com os triggers ativos. A correção preservou as assertions e as regras de produção.

### Contratos do incremento 7A

- `EstoqueService.cadastrarProduto(empresaId, usuarioId, codigo, descricao, unidade)` e `alterarAtividade(empresaId, usuarioId, produtoId, ativo)` retornam `Produto`. `listarProdutos(empresaId, usuarioId)` retorna o catálogo em ordem de código.
- `consultar(empresaId, usuarioId, produtoId)` retorna `Ficha` com produto, saldo em quantidade e valor, lotes e histórico. A consulta própria usa `REPEATABLE_READ`. `consultarAlocacoes(empresaId, usuarioId, produtoId, saidaId)` retorna a quantidade e o valor apropriado por lote.
- `registrarEntrada(Contexto, quantidade, custoUnitario)` retorna `Movimento` e cria o lote. `registrarSaida(Contexto, quantidade)` retorna `Saida` com o movimento e suas alocações. `vincularLancamento(Movimento, lancamentoId)` registra o vínculo. São métodos internos ao pacote e exigem transação ativa. O contexto identifica empresa, usuário, exercício, período, produto e data contábil. O serviço público expõe cadastro, alteração de atividade e consultas.

A V8 cria `produto_estoque`, `movimento_estoque`, `lote_estoque` e `alocacao_estoque`, com chaves compostas para vincular os dados à mesma empresa e ao mesmo produto onde aplicável. O saldo é a soma dos remanescentes dos lotes. O PEPS usa data contábil e ordem persistida para desempate. A saída pode consumir vários lotes e é rejeitada antes de gravar o consumo se faltar quantidade.

Quantidades usam `NUMERIC(19,6)` e custos unitários, `NUMERIC(19,8)`. A entrada arredonda o produto da quantidade pelo custo unitário para centavos com `HALF_UP` e exige total positivo. Para consumos parciais, o custo da saída corresponde à diferença entre o novo custo proporcional acumulado arredondado e o valor já apropriado. O consumo integral do remanescente absorve os centavos restantes. Assim, a soma das alocações e do valor remanescente corresponde ao custo original do lote.

As movimentações exigem `READ COMMITTED`, reusam a autorização e as validações contábeis de calendário, continuidade e marco de migração, e bloqueiam período e exercício antes do produto. Com o bloqueio de escrita do produto, validam a situação ativa e rejeitam datas anteriores à última movimentação. Em duas saídas concorrentes, o teste observou a segunda transação aguardar o bloqueio do produto e ser rejeitada por insuficiência após o commit da primeira. A verificação em transação independente confirmou uma única alocação e os remanescentes esperados.

O trigger diferido `trg_exigir_contabilizacao_estoque` verifica, ao gravar o movimento, a existência de lançamento `ESTOQUE` confirmado na mesma empresa, exercício, período e data. A verificação pode ocorrer no commit para permitir que movimento e contabilização sejam gravados na mesma transação. O teste da rejeição confere `DataIntegrityViolationException` com causa `PSQLException`, SQLState `23514` e `ServerErrorMessage.getConstraint()` igual a `ck_movimento_estoque_contabilizado`. As verificações de rollback confirmam histórico vazio após a rejeição do vínculo ausente e, após falha simulada no consumo, ficha idêntica à anterior e zero alocações persistidas.

Os testes do 7A usam partidas de fixture para satisfazer o vínculo obrigatório. Os contratos públicos de compra e venda do 7B geram suas próprias partidas e confirmam o lançamento.

### Contratos e garantias do incremento 7B

- `EstoqueService.registrarCompra(OperacaoEstoque)` e `registrarVenda(OperacaoEstoque)` recebem empresa, usuário, exercício, período, produto, data contábil, quantidade, valor unitário, histórico e UUID da contrapartida. O valor unitário representa o custo na compra e o preço na venda. `OperacaoEstoqueConfirmada` retorna os IDs da movimentação e do lançamento, número contábil, quantidade, valor comercial e custo de estoque. O serviço calcula o CMV pelas alocações PEPS.
- A compra debita Mercadorias para Revenda (`1.1.03.001`) e credita Caixa Geral (`1.1.01.001`), Bancos Conta Movimento (`1.1.01.002`), Fornecedores Nacionais (`2.1.01.001`) ou Fornecedores de Longo Prazo (`2.2.02.001`). A venda debita Caixa Geral, Bancos Conta Movimento ou Clientes (`1.1.02.001`) e credita Receita de Venda de Mercadorias (`4.1.001`). A baixa debita CMV (`5.1.001`) e credita Mercadorias para Revenda pelo mesmo custo. As referências vêm do modelo padrão V1 da V3 e resolvem as contas pelo vínculo com o modelo no plano da empresa. O núcleo valida que as contas são analíticas e ativas.
- A quantidade usa seis casas decimais e o custo ou preço unitário usa até oito. O serviço calcula o total comercial com `BigDecimal` e arredonda para centavos com `HALF_UP`. O total precisa ser positivo e caber em uma partida `NUMERIC(19,2)`, até 99.999.999.999.999.999,99. O CMV preserva o rateio cumulativo do 7A. Se exceder o máximo de uma partida, a rotina compartilhada com o fechamento o fraciona por lado dentro do mesmo lançamento. Se for zero, a venda escritura a receita sem partidas de CMV e estoque. O consumo preserva o custo original do lote e destina o saldo de centavos aos consumos seguintes.
- Compra e venda usam uma única transação `READ COMMITTED`, com bloqueios de período, exercício, empresa, usuário, produto, lançamento novo, contas por ID e sequência. O produto serializa as movimentações PEPS, e o lançamento novo pertence à própria transação. O núcleo de confirmação valida as partidas e aloca o número por empresa e exercício. O calendário segue a ordem compartilhada com a confirmação e o fechamento. O serviço valida a continuidade patrimonial e revalida o limite da migração após a alocação do número.
- O serviço gera e vincula um único lançamento confirmado com origem `ESTOQUE`. A auditoria grava `COMPRA` ou `VENDA` com usuário, empresa, movimentação, produto, data contábil, lançamento, número, quantidade e valores. Os testes verificaram rollback de movimentação, lotes, alocações, lançamento, partidas, numeração contábil e auditoria após falha. O fluxo genérico de estorno exige reversão pelo módulo de origem.
- Os testes validaram compras e vendas à vista e a prazo, consumo de múltiplos lotes, receita e CMV, saldo de estoque no Diário, Razão, Balancete e BP, resultado na DRE e transporte do saldo contábil com consumo do mesmo lote no exercício seguinte. A reconciliação foi demonstrada em cenários sem estoque externo ou importado. As vendas concorrentes disputam o bloqueio do produto, e a venda sem saldo após a confirmação da primeira é rejeitada.
- Na escrita direta, o trigger diferido da V8 verifica empresa, exercício, período, data, origem e estado do lançamento ao inserir ou atualizar o movimento. A composição das partidas, a equivalência monetária com os lotes e a prevenção do uso do mesmo lançamento por vários movimentos ficam fora dessa garantia. O contrato público vincula apenas o lançamento que ele próprio criou. V1–V8 foram preservadas.

### Contratos e garantias do incremento 8A

- `AtivoPatrimonialService.registrarAquisicao(AquisicaoAtivo)` registra o bem e confirma a aquisição. `consultar(empresaId, usuarioId, ativoId)` e `listar(empresaId, usuarioId)` exigem titularidade e retornam fichas imutáveis. `FichaAtivo` reúne identificação, valores, contas, situação da disponibilidade e referência do lançamento original com exercício e número contábil.
- A aquisição debita uma conta analítica devedora do Imobilizado e credita Caixa Geral, Bancos Conta Movimento, Fornecedores Nacionais ou Fornecedores de Longo Prazo. O serviço usa as referências do modelo padrão no plano da empresa e valida as contas ativas e analíticas. Para ativo depreciável, exige uma única redutora credora vinculada à conta patrimonial e a escolha explícita entre despesa comercial (`6.1.005`) e administrativa (`6.2.006`). Terrenos são tratados como não depreciáveis, com vida útil e contas de depreciação ausentes.
- Custo e residual usam `BigDecimal` com centavos exatos. O custo é positivo e o residual pode variar de zero ao custo. O cadastro mantém a base depreciável como custo menos residual, a vida útil positiva em meses e a data de disponibilidade igual ou posterior à aquisição. A data pode ficar ausente. A situação da ficha indica se a disponibilidade foi registrada, sem inferir que o bem já está em uso. O 8B acrescenta a apropriação mensal e o registro posterior da disponibilidade.
- A V9 cria `ativo_patrimonial`, garante unicidade do código por empresa e impede que dois ativos compartilhem o mesmo lançamento de aquisição. As chaves compostas mantêm plano, contas e lançamento no escopo da empresa. As restrições verificam valores, datas e campos de depreciação. Ao inserir ou atualizar o ativo, um trigger diferido exige no commit um lançamento `ATIVO` confirmado com empresa, plano, data e usuário compatíveis. A autorização do titular, a classificação das contas e a correspondência das partidas ao custo são garantias do serviço. Alterações diretas apenas no lançamento ficam fora da verificação desse trigger.
- A aquisição usa uma transação `READ COMMITTED`, com bloqueios de período, exercício, empresa e usuário, reserva do código patrimonial, bloqueio das contas por ID, lançamento novo e sequência. O núcleo contábil valida o calendário, a abertura de migração e a continuidade. A auditoria `AQUISICAO` registra usuário, empresa, ativo, lançamento, datas e valores na mesma transação. Os testes verificaram rollback após confirmação e auditoria, disputa concorrente pelo código patrimonial e bloqueio do estorno genérico.
- Os testes reconciliaram as aquisições com Diário, Razão, Balancete e BP. Na continuidade patrimonial, o saldo passa ao exercício seguinte por abertura contábil e o ativo conserva o cadastro e o lançamento de aquisição originais. A conciliação de saldos patrimoniais importados segue pendente.
- Após a primeira execução, as asserções de constraints passaram a validar a `PSQLException`, o SQLState e `ServerErrorMessage.getConstraint()`. O vínculo obrigatório usa `23514` e `ck_ativo_patrimonial_contabilizado`. A duplicidade simples e concorrente usa `23505` e `uq_ativo_patrimonial_codigo`. Esse padrão deve ser usado no 8B para identificar constraints específicas.

### Contratos e garantias do incremento 8B

- `AtivoPatrimonialService.registrarDisponibilidade(empresaId, usuarioId, exercicioId, periodoId, ativoId, data)` registra uma única vez a data de uso em período aberto, a partir da aquisição. A operação bloqueia o ativo, rejeita alterações quando há apropriações e audita o estado anterior e posterior. Custo, residual, vida útil, contas e lançamento originais são preservados pelo serviço. A aquisição rejeita uma data de disponibilidade que pertença a um mês já encerrado.
- `DepreciacaoService.apropriar(empresaId, usuarioId, exercicioId, periodoId, ativoId)` processa um ativo. `processarCompetencia(empresaId, usuarioId, exercicioId, periodoId)` processa os ativos elegíveis em lote e retorna competência, novas apropriações, apropriações já existentes, ativos inelegíveis com motivos e total novo. Cada apropriação inclui valor e referência contábil, quando existir. Na competência aberta, repetir o lote reaproveita os registros. Uma competência anterior pendente interrompe o lote com diagnóstico por ativo.
- O mês da disponibilidade recebe a parcela mensal integral, inclusive para disponibilidades no decorrer do mês. A parcela é a diferença entre o acumulado linear arredondado com `HALF_UP` e o já apropriado. A base é custo menos residual. A sequência termina ao esgotar a base ou a vida útil. Uma competência com valor zero é persistida e auditada sem lançamento ou número. A ficha acumula apenas apropriações efetivas, traz valor líquido, base e vida útil remanescentes, competências, histórico e referências contábeis.
- Valores positivos debitam a despesa comercial ou administrativa e creditam a redutora associada na aquisição. As contas são revalidadas e o núcleo confirma o lançamento `DEPRECIACAO` no último dia do mês. O estorno genérico é bloqueado. A suíte cobre conciliação com Diário, Razão, Balancete, BP e DRE, preservação da despesa na DRE após o encerramento e continuidade da depreciação no exercício seguinte.
- A apropriação individual e o lote usam `READ COMMITTED`. O lote bloqueia o calendário, os ativos por ID e as contas por ID antes de usar a sequência. A auditoria, as apropriações, os lançamentos, as partidas e a numeração são revertidos juntos em caso de falha. A suíte cobre a disputa entre apropriações individuais e coletivas e a espera do fechamento pelo commit da apropriação.
- O lote considera os ativos encontrados na seleção inicial. Aquisições que entram depois podem ser processadas em outra execução. O fechamento mensal e anual verifica a primeira competência pendente por ativo até a data de corte sob bloqueio exclusivo do calendário. Aquisições e registros de disponibilidade que disputam o mesmo exercício são serializados pelo calendário. Se a operação patrimonial confirmar primeiro, o fechamento vê a pendência, inclusive quando a parcela esperada é zero. Se o fechamento confirmar primeiro, o serviço rejeita operações cujo mês de disponibilidade já esteja encerrado. Ativos indisponíveis, não depreciáveis ou com base esgotada ficam fora da cobrança.
- A V10 garante unicidade por ativo e competência, exclusividade do lançamento, isolamento por chaves compostas, valor não negativo e vínculo obrigatório para valor positivo. Na gravação da apropriação, o trigger verifica a elegibilidade básica, a competência e a compatibilidade do lançamento confirmado. A ordem das competências, a base acumulada, a correspondência das partidas às contas e a proteção do fechamento dependem dos serviços.
- A V11 bloqueia o cadastro retroativo de mês anterior a uma competência encerrada, a inclusão em exercício fechado, a exclusão de competências alcançadas por encerramento e a alteração das chaves e datas do calendário de períodos. Para encerrar, o calendário deve estar completo desde o mês da abertura de migração, janeiro na continuidade ou o primeiro mês cadastrado no exercício inicial. Aquisição e disponibilidade verificam a faixa de meses efetivamente devidos, incluindo parcelas de valor zero, exercícios posteriores e lacunas legadas anteriores a um mês fechado. As fixtures anuais completam os meses sem movimento. O caso histórico de mês fechado é preparado na V10 para validar a proteção após o upgrade.
- A V12 corrige o salto de exercício da V11. O primeiro exercício de cada empresa pode começar em qualquer ano válido. Cada cadastro seguinte deve usar o maior ano mais um, até 9999. A identidade temporal e empresarial é imutável. A exclusão exige que o exercício seja o último, esteja aberto e esteja sem períodos e sem vínculo de continuidade, preservadas as chaves estrangeiras. Em calendários legados com salto, cadastro, exclusão e fechamento anual informam os anos ausentes e exigem regularização administrativa. A migração conserva o legado.
- Cadastro e fechamento anual compartilham o bloqueio transacional por empresa em `READ COMMITTED`. O maior ano é lido depois de adquirir o bloqueio. O fechamento o adquire antes de consultar o sucessor e bloquear os períodos e exercícios de origem e destino. A criação de períodos usa o bloqueio do exercício. Operações patrimoniais bloqueiam o calendário e consultam exercícios futuros em ordem cronológica antes de bloquear ativo, contas e sequência. A exclusão já detém o bloqueio da linha e, pela V12, falha com `55P03` se o bloqueio da empresa estiver ocupado. Essa proteção foi conferida no código. Os testes demonstraram as duas ordens entre cadastro e fechamento, com criação ou reutilização de sucessor único e transporte sem duplicação, e as duas ordens entre pedidos de anos consecutivos e não consecutivos.
- O PostgreSQL protege a sequência anual, o calendário estrutural e o vínculo das apropriações positivas. Os serviços verificam meses anteriores abertos, depreciação pendente e continuidade patrimonial da V7. Escritas SQL diretas com permissões suficientes ainda podem reabrir status ou alterar vínculos de continuidade. Transações externas que agrupem operações devem conservar a ordem dos bloqueios, adquirindo o bloqueio anual antes de bloquear linhas do calendário quando forem encerrar um exercício. A regularização administrativa de calendários legados segue pendente.

### Contratos e garantias do incremento 9A

- `ConciliacaoOperacionalService.conciliar(empresaId, usuarioId, exercicioId, dataBase)` retorna `ConciliacaoOperacional` com conta, saldos contábil e auxiliar, diferença, saldo de abertura pendente, saldo manual líquido e diagnóstico. Reutiliza o Balancete em um snapshot consistente e reconstrói o PEPS com entradas e alocações até o fim da data-base. Inclui custos, saldos históricos e apropriações efetivas do LEX. As redutoras usam sinal credor. Saldos importados integram a posição histórica pela data contábil da abertura, ainda que cadastrados depois.
- `EstoqueService.importarSaldoInicial(SaldoInicialEstoque)` vincula o inventário integral ao débito de Mercadorias da abertura de migração do primeiro exercício. A competência deve estar aberta e os produtos ainda devem estar sem movimentação. A ordem informada para os lotes do mesmo produto é preservada no PEPS.
- `AtivoPatrimonialService.importarSaldoInicial(SaldoInicialPatrimonial)` completa, por lote atômico, as contas patrimoniais selecionadas e suas redutoras. Contas distintas podem ser importadas em etapas. A ficha distingue aquisição de importação e separa o acumulado importado das apropriações efetivas. As duas importações reutilizam a abertura confirmada, preservam a numeração, registram auditoria individual e rejeitam duplicidades e valores incompatíveis.
- A depreciação individual e coletiva usa a base e a vida útil remanescentes, respeitando o residual e o arredondamento acumulado. Quando o mês da abertura já foi apropriado na origem, o marco do LEX é deslocado para o mês seguinte. A disponibilidade pode postergar o início. Competências obrigatórias de valor zero são registradas sem número contábil.
- Fechamentos mensal e anual bloqueiam diferenças operacionais, diferenças líquidas de lançamentos manuais e saldos de abertura pendentes de importação. A pendência compara a abertura com o valor já importado, de modo que um ajuste manual não a elimina. Empresas sem saldos sujeitos a controle seguem as demais regras do fechamento.
- Compras e vendas em `READ COMMITTED` verificam a pendência pela empresa e conta de Mercadorias, independentemente do produto. A primeira leitura ocorre com o produto bloqueado, antes de gravar ou consumir lotes. A segunda ocorre após obter a sequência e escriturar na mesma transação, antes do vínculo e da auditoria. Ela enxerga uma abertura confirmada durante a espera pela sequência. A confirmação contábil genérica permanece independente da conta de Mercadorias.
- A importação bloqueia abertura, período, exercício, empresa e usuário antes dos produtos por ID ou das contas. A movimentação bloqueia período, exercício, empresa e usuário, produto, contas e sequência, com lançamento novo privativo da transação. A importação patrimonial usa bloqueio exclusivo do exercício para serializar com depreciação e fechamento. A revalidação de estoque faz leituras e a rejeição reverte movimentos, lotes, alocações, escrituração e sequência em conjunto. A auditoria de sucesso é gravada após validar e vincular a operação.
- Os cinco casos da proteção de estoque cobrem o bloqueio para outro produto e após ajuste manual, a liberação com PEPS após importar, empresa sem saldo inicial, compra e venda esperando a importação e as duas ordens da disputa entre abertura e primeira compra. No caso em que a abertura confirma primeiro, o teste confere o rollback de lançamento, partidas, movimentos, lotes, alocações e sequência, além da ausência de auditoria operacional de sucesso. O teste de estorno genérico preserva a fixture de plano mínimo e suas asserções.
- A V13 vincula os lotes à abertura e protege esse vínculo contra estorno genérico. A V14 persiste o vínculo e os valores históricos das fichas, preserva a exclusividade da aquisição regular e impede apropriação antes do marco de importação. A proteção de integralização inicial ficou nos serviços e o schema permanece na V14.
- A regularização de competências já encerradas e de estoques legados movimentados antes da importação exige tratamento próprio. As reversões operacionais e a baixa patrimonial permanecem fora do 9A.

### Contratos e garantias do incremento 9B

- `EstoqueService.estornarMovimento(empresaId, usuarioId, movimentoId, periodoDestinoId, data, historico)` estorna a última movimentação efetiva por produto. A compra exige lote íntegro e neutraliza os remanescentes, preservando o original. A venda repõe as quantidades e os custos das alocações originais, inclusive com CMV zero. O lote importado permanece protegido. Compras, vendas e estornos respeitam a maior data entre movimentos e estornos já efetivados.
- `AtivoPatrimonialService.estornarAquisicao(empresaId, usuarioId, ativoId, periodoDestinoId, data, historico)` estorna uma aquisição regular sem dependências incompatíveis. Preserva a ficha e retira seus efeitos a partir da data do estorno. Bloqueia fichas importadas, apropriações efetivas e datas que deixariam depreciação obrigatória em competência anterior.
- `DepreciacaoService.estornarApropriacao(empresaId, usuarioId, apropriacaoId, historico)` estorna a última apropriação efetiva no último dia da própria competência aberta. Parcela positiva gera inversão contábil. Parcela zero registra a reversão e a auditoria sem número. O histórico permanece disponível, e a competência pode ser apropriada novamente pelo cálculo individual ou coletivo. A base, o residual e o acumulado importado são preservados. O fechamento volta a exigir a competência até sua nova apropriação.
- Os contratos retornam `ReversaoOperacional` com operação original, data, usuário e referências contábeis quando aplicáveis. As competências de origem e destino precisam estar abertas no mesmo exercício. O núcleo existente inverte exatamente as partidas e mantém o bloqueio do estorno genérico das origens operacionais. A conciliação aplica cada estorno a partir da sua data contábil e preserva a posição anterior. Os testes conferem Diário, Razão, Balancete, BP e DRE.
- Os serviços aplicam, em `READ COMMITTED`, a ordem de bloqueio lançamento original, períodos por ordem cronológica, exercício, empresa e usuário, produto ou ativo, contas e sequência. Na depreciação de valor zero, a ordem começa no calendário. O lançamento original serializa estornos contábeis simultâneos, e o bloqueio do controle auxiliar permite revalidar a última operação e suas dependências. A escrituração e a auditoria participam da mesma transação do controle auxiliar.
- Os oito casos novos incluem dois cenários concorrentes de estoque, com venda ou segundo estorno aguardando os bloqueios, e uma falha forçada na auditoria que reverte a restauração do lote, o lançamento, as partidas e a sequência. As verificações de patrimônio cobrem upgrade de ficha da V14, bloqueio de dependências, reapropriação de competência positiva e zero e a retomada da obrigação no fechamento. A atomicidade entre os registros de reversão patrimonial, escrituração e auditoria também foi conferida no código.
- A V15 reutiliza o estorno contábil único e a integridade referencial da V5. Expõe seus efeitos operacionais por data e registra os dados de reversão da depreciação. O índice parcial substitui a unicidade anterior por uma única apropriação efetiva por ativo e competência, preservando as já revertidas. As regras de última operação, dependências e calendário de origem são verificadas nos serviços.
- Estorno entre exercícios, reversão da reversão, baixa por alienação, reabertura e reprocessamento histórico ficam fora do 9B.

### Contratos e garantias do incremento 10A

| Serviço | Contrato público | DTOs |
|---|---|---|
| `EmpresaService` | `cadastrar(usuarioId, dados, inicioEscrituracao)`, `listar(usuarioId)`, `consultar(empresaId, usuarioId)`, `atualizar(empresaId, usuarioId, dados)`, `arquivar(empresaId, usuarioId, motivo)` e `reativar(empresaId, usuarioId)` | `EmpresaCadastrada` e `EmpresaCadastrada.Dados` |
| `PlanoContasService` | `consultar(empresaId, usuarioId)`. O provisionamento legado é reutilizado pelo cadastro | `PlanoContabil` e `PlanoContabil.Conta` |
| `CalendarioContabilService` | `criarInicial(empresaId, usuarioId, inicioEscrituracao)`, `criarSucessor(empresaId, usuarioId, ano)`, `provisionarCompetencias(empresaId, usuarioId, exercicioId, inicioEscrituracao)`, `listarExercicios`, `consultarExercicio`, `listarCompetencias` e `consultarCompetencia` | `CalendarioContabil.Exercicio` e `CalendarioContabil.Competencia` |

- O cadastro exige usuário ativo e razão social. Nome fantasia e CNPJ são opcionais. Quando informado, o CNPJ segue o formato de 14 dígitos e a unicidade global do banco. A atualização se restringe a esses três campos. Identidade e titularidade são preservadas. Os contratos recebem o identificador do usuário autorizado, que a futura camada HTTP deverá obter da sessão autenticada. Os DTOs imutáveis contêm apenas dados necessários ao contrato.
- O cadastro grava em uma transação a empresa, a cópia do modelo padrão ativo, o exercício inicial, as competências e os eventos de sucesso. A cópia mantém a hierarquia, a natureza e as classificações das contas e remapeia os vínculos das redutoras, preservando as referências ao modelo. Uma falha no evento final reverteu todas as gravações no teste de integração. A auditoria registra referências à empresa, ao responsável e à entidade e, quando aplicável, os dados anteriores e novos. O fluxo de cadastro audita a cópia do plano.
- O exercício inicial segue o ano civil de 1900 a 9999. As competências vão do mês informado até dezembro, e a abertura por migração continua disponível no serviço específico. A complementação respeita o início aplicável, preserva as competências existentes e exige exercício aberto. O sucessor preparado é consecutivo e recebe janeiro a dezembro. A confirmação e o fechamento exigem continuidade. O fechamento anual pode criar o sucessor automaticamente e é responsável pelo transporte patrimonial.
- O calendário usa o bloqueio transacional por empresa da V12. A complementação e o fechamento anual adquirem esse bloqueio antes das competências em ordem cronológica e dos exercícios. A cópia concorrente do plano é serializada na empresa e protegida pela unicidade do plano. Os testes concorrentes confirmaram uma única criação inicial e uma única complementação efetiva. As migrations V1–V15 são idênticas às do checkpoint.
- O arquivamento registra motivo, responsável e data. A reativação exige o titular ativo e uma empresa arquivada. O titular mantém acesso ao cadastro, ao plano e ao calendário, com o histórico preservado. A edição cadastral e os fluxos de escrita contábil exigem empresa ativa. O 10C liberou os relatórios históricos e corrigiu a disputa entre arquivamento e alterações de partidas em rascunho ou do catálogo de estoque.

### Contratos e garantias do incremento 10B

- O Spring Security 7.1.2 fornece autenticação por sessão nas seis rotas sob `/api/v1/auth`. Login rotaciona o identificador e renova o CSRF. Logout invalida sessão e cookie. A troca de senha exige a senha atual, encerra a sessão corrente e invalida as demais no próximo uso. O cookie `LEXSESSION` usa `HttpOnly`, `Secure` por padrão, `SameSite=Lax` e expira após 30 minutos de inatividade.
- `IdentidadeAutenticada.atual()` obtém a identidade do contexto de segurança. Os serviços continuam verificando a titularidade da empresa. O login compara a senha pelo Spring Security e revalida a atividade do usuário e a versão da credencial nas requisições autenticadas. Senhas novas usam PBKDF2-HMAC-SHA256 com 600 mil iterações e salt de 16 bytes. O bcrypt legado aceita custos de 4 a 14 e entradas até 72 bytes.
- A auditoria registra cadastro, login aceito ou rejeitado, logout e troca de senha sem credenciais, tokens ou IDs de sessão. Cadastro e troca de senha gravam os eventos na transação da alteração. A revisão confirmou que V1–V15 coincidem com `0e0fabe`.
- As correções separam volume bruto, cotas por IP e rota e falhas individuais por e-mail normalizado e IP. O teste funcional confirmou 30 cadastros e 30 logins com o mesmo IP na mesma janela. Os três fluxos com hashing compartilham quatro vagas por instância, e a leitura do corpo dos POSTs de autenticação é limitada a 16 KiB. A capacidade real da hospedagem ainda precisa ser aferida. [Contratos HTTP, parâmetros e implantação](integracao-web.md).

### Contratos e garantias do incremento 10C

- `AuditoriaConsultaService.consultarEmpresa` e `consultarHistoricoPessoal` retornam `EventoAuditoria.Pagina`, com eventos e indicador de próxima página. A consulta usa usuário ativo e titularidade. O histórico pessoal retorna eventos do próprio usuário, sem empresa ou associados a empresas de sua titularidade, e aceita filtro opcional de empresa. Tentativas anônimas de login ficam fora da consulta. Os filtros são intervalo inclusivo com offset, ação, entidade e referência. A paginação no banco começa em zero, com tamanho padrão 50 e máximo 100, ordenada por instante e UUID decrescentes.
- A auditoria expõe metadados e detalhes selecionados por chave e tipo, como referências, valores, datas, estados e competências. Textos livres, motivos de arquivamento e dados cadastrais sensíveis permanecem no evento persistido quando já gravados. Uma alteração cadastral pode ser identificada pelo evento e pela empresa mesmo quando os valores alterados ficam fora da projeção.
- `LivroRazaoService.emitirIntegral` retorna `LivroRazaoIntegral`, com livros por conta analítica e os mesmos movimentos e saldos imutáveis do contrato individual. Inclui contas inativas com histórico e contas com saldo anterior ou movimento no intervalo, inclusive quando o saldo final é zero. Usa `ApuracaoSaldos`, os totais anteriores agrupados, os movimentos do intervalo e a estrutura do plano no mesmo snapshot de leitura em `REPEATABLE READ`. A consulta evita N+1 e materializa os movimentos do recorte em memória.
- O titular ativo pode consultar Diário, Razão individual e integral, Balancete, BP, DRE e auditoria de empresa arquivada. A autorização de escrita exige empresa ativa. As consultas operacionais de estoque e patrimônio mantêm a política anterior.
- A inclusão e a remoção de partidas bloqueiam primeiro o lançamento e depois revalidam empresa e usuário sob bloqueio. No catálogo de estoque, empresa e usuário são bloqueados antes de alterar o produto. Os testes de disputa confirmaram a rejeição da inclusão de partida e da alteração de produto quando o arquivamento prevalece, e a conclusão da remoção e do cadastro quando a escrita precede o arquivamento.
- V1–V15 coincidem com `8a90cfb`. Os serviços estão disponíveis para a futura camada HTTP. [Contratos para a integração](integracao-web.md).

### Contratos e garantias do incremento 11A

- O 11A está tecnicamente concluído e apto para commit na árvore de trabalho, sobre o checkpoint publicado do 10C `a9acb7a05b48c9cff2a4eb9714bb943451734b3c`. A API tem 52 endpoints contábeis em oito controllers e seis de autenticação. A matriz de 58 endpoints, os corpos compostos, o formato de resposta, a autorização e as limitações estão na integração web. [Integração web](integracao-web.md).
- A API usa sessão, CSRF nas escritas e autorização explícita por método e caminho. Os controllers usam `IdentidadeAutenticada.atual()` e delegam a titularidade e as regras ao serviço. Os complementos incluem consulta paginada de lançamentos com detalhe de partidas, paginação de empresas e exercícios, edição empresarial parcial transacional e respostas de erro tipadas. Empresas arquivadas conservam as consultas históricas autorizadas.
- A revisão inicial identificou que um rascunho manual abandonado impedia o fechamento. A correção expõe `DELETE /api/v1/empresas/{empresaId}/lancamentos/{lancamentoId}`. Só cancela rascunho manual sem numeração nem confirmação, em empresa ativa do titular. A operação bloqueia o lançamento, a empresa e o usuário nessa ordem. Exclui partidas e cabeçalho e grava a ação `CANCELAR_RASCUNHO_MANUAL` na mesma transação. A falha da auditoria reverte a exclusão. O fluxo próprio de estorno foi preservado.
- A auditoria conserva a referência original e o contexto do cancelamento. A consulta pública expõe a quantidade de partidas, exercício, competência e data contábil. O registro persistido conserva IDs, contas, tipos e valores das partidas. Históricos livres não são copiados, e detalhes individuais não são retornados pela consulta pública.
- Os quatro testes da correção verificam liberação do fechamento da mesma competência, saldo e numeração, auditoria, CSRF, titularidade, rejeição de lançamentos confirmados, preservação do cancelamento de estorno, rollback e concorrência com a confirmação. A comparação dos cenários concorrentes admite um vencedor em cada execução.
- A próxima etapa é o **11B — Exportação PDF**. A meta interna permanece em 30/11/2026 e o prazo acadêmico passou a 02/12/2026. O Plano A continua em paralelo, e o Plano B segue condicionado à validação integral do backend.


### Contratos e garantias do incremento 11B

- O 11B foi publicado em `5157c6f95b11184e68e08f58df02964fd2046b8f`. Os 58 contratos anteriores e o cancelamento auditado de rascunhos manuais foram preservados. O total é de 64 endpoints.
- As seis exportações RA22–RA27 são Histórico integral dos lançamentos, Diário, Razão integral, Balancete, Balanço Patrimonial e DRE. O Razão por conta usa a mesma rota, com `contaId`. Os downloads exigem sessão ativa e titularidade e estão disponíveis para leitura histórica em empresas arquivadas. O retorno de sucesso é `200 application/pdf`, com anexo e `Cache-Control: no-store`. [Integração web](integracao-web.md#downloads-pdf-do-11b)
- O Histórico abrange um exercício ou intervalo dentro dele, com consultas agrupadas em `REPEATABLE READ` e sem paginação. Inclui rascunhos persistidos identificados como não escriturados. Rascunhos excluídos ficam identificáveis pela auditoria. O Diário usa a escrituração efetiva. Livros e demonstrações reutilizam saldos, valores, totais e resultados dos serviços oficiais.
- OpenPDF 3.0.6 e o módulo de fontes da mesma versão usam a opção MPL 2.0 do licenciamento duplo. A Liberation Sans usa SIL OFL 1.1. O logo oficial, idêntico à arte do repositório, fica no classpath. Os avisos estão em `META-INF/lex-third-party-notices.txt`. O classpath final exclui Brotli4j e os binários nativos correspondentes.
- O PDF é composto em memória após a consulta, antes do envio. O consumo cresce com o volume. A fonte é incorporada, e caracteres fora da sua cobertura produzem `422`. A revisão conferiu a paginação e a legibilidade em páginas renderizadas das oito amostras fictícias em `target/amostras-pdf`. A última execução integral recriou essas amostras. A verificação de empacotamento pertence à execução anterior, pois o `clean test` posterior removeu o JAR.
### Validação dos incrementos 12 e 12A

- O incremento 12 considerou o backend impedido pela perda de trilha de modificações, em especial partidas removidas e rascunhos de estorno cancelados, com impacto em RA09 e RA21.
- O 12A grava eventos na mesma transação da escrituração manual, abertura, estorno manual e alterações de catálogo. As consultas empresarial e pessoal recuperam dados contábeis de exclusões sem depender da entidade removida. Os eventos antigos foram preservados e o histórico de operações anteriores sem registro continua incompleto.
- Parecer definitivo em 29/11/2026: **APTO PARA INTEGRAÇÃO E PREPARAÇÃO DA IMPLANTAÇÃO**. São 64 endpoints, V1–V15 preservadas e JAR executável empacotado offline com o código corrigido. O estado posterior da integração e da implantação está registrado na revisão do 13C. [Matriz e parecer](validacao-backend.md)


## 4. Ambiente de execução

| Perfil | JDBC | Role | Variáveis |
|---|---|---|---|
| Desenvolvimento | jdbc:postgresql://localhost:5432/lex_dev | lex | DB_URL, DB_USERNAME, DB_PASSWORD |
| Testes | jdbc:postgresql://127.0.0.1:5432/lex_test | lex_test_runner | TEST_DB_URL, TEST_DB_USERNAME, TEST_DB_PASSWORD |

application.yaml mantém URL local padrão, exige usuário/senha. application-test.yaml exige as três variáveis TEST_DB_* sem fallbacks. Flyway habilitado e sem datasource independente identificado. 13 tabelas e 3 funções de lex_test transferidas à role de testes, migrations V1–V5 preservadas. CONNECT cruzado bloqueado; conexão real da role de testes ao lex_test passou e ao lex_dev foi negada por ausência de CONNECT. Isso não prova isolamento em relação a todos os outros bancos do servidor. Não executar testes como postgres.

### Executar a suíte no PowerShell

Em uma sessão PowerShell dedicada, execute [`scripts/test.ps1`](../scripts/test.ps1). Na raiz do repositório:

```powershell
.\scripts\test.ps1
.\scripts\test.ps1 -Online
```

O padrão é `.\mvnw.cmd -o clean test`. Use `-Online` quando for necessário obter dependências. De outro diretório, invoque o script pelo caminho completo. A raiz é resolvida a partir do local do script.

O script verifica variáveis e arquivos locais que podem sobrescrever a execução, solicita a senha de `lex_test_runner` no terminal e exige a resposta `lex_test|lex_test_runner|5432|f` do `psql` antes de iniciar o Maven. `PGPASSWORD` é removida logo após a consulta e `TEST_DB_*` é limpo ao final, inclusive em caso de falha. Consulte `$LASTEXITCODE` para o resultado da execução e confira o destino nos logs do Spring e do Flyway.

O modo padrão do script foi validado nas suítes de 68, 87, 92, 97, 105, 110, 116, 121, 133, 141, 148, 154 e 166 testes. Para JUnit no IntelliJ, use `TEST_DB_*` nas configurações locais All in lex e LexApplicationTests. A atualização dessas configurações ainda não foi confirmada. Uma IDE já aberta não herda variáveis de um novo terminal.

## 5. Fundação do frontend revisada — 29/11/2026

O **13A — Fundação do frontend pelo Plano B** foi publicado na branch `feat/frontend-contingencia` no commit `b010005c56f0b51a63a8b8c8b2bf6f711f82533f`. A `main` permanece no checkpoint de backend `94175c2cd8699450f67e037410c014900d2d9511`.

A interface integra 17 endpoints de sessão, empresas e calendário. A revisão consolidou a sidebar azul com placa creme para o PNG oficial, o painel modal de navegação, o contexto recolhível e a indicação textual de empresa selecionada. Os seletores de desktop continuam visíveis.

Typecheck, lint e build passaram. O Vitest aprovou 21 testes. O Playwright aprovou um cenário com API real em PostgreSQL 18.4 isolado, schema V15, e dois cenários simulados. O npm audit reportou zero vulnerabilidades nessa execução. A revisão visual inspecionou capturas desktop e mobile. O teste automatizado não substitui a avaliação integral de acessibilidade. [Procedimento e limitações](../frontend/README.md)

### 13B — Revisão definitiva em 29/11/2026

**Publicado** na branch `feat/frontend-contingencia` em `ab1768ff8bf0268a99e98da02deee81c6d2f85fc`. O 13B adicionou 23 contratos e levou o total a 40. Estão disponíveis plano de contas, saldos iniciais, escrituração manual e estorno, Diário, Razão, Balancete, BP, DRE e seis endpoints PDF. O parser preserva números `Long` pela leitura do token JSON original, e os totais de partidas usam centavos em `BigInt`. Os saldos e resultados dos relatórios vêm do backend.

Typecheck, lint e build passaram. Os 26 testes Vitest e os seis Playwright passaram. Os dois cenários reais rodaram em PostgreSQL 18.4 isolado com schema V15. No cenário didático, abertura de R$ 1.000,00 e venda de R$ 250,50 produziram R$ 1.250,50 nos totais de débitos e créditos do Diário e Balancete, no saldo final de Caixa e no ativo e PL do BP, com diferença patrimonial zero. A DRE mostrou R$ 250,50 de resultado líquido. Foram verificados sete PDFs, contando as duas modalidades do Razão.

A revisão bloqueia a confirmação com edição local de partida e bloqueia novos envios enquanto a resposta perdida não puder ser reconciliada pela consulta. O cenário simulado verifica o bloqueio mesmo quando a primeira leitura ainda não mostra a partida. Capturas finais e comandos estão no [README do frontend](../frontend/README.md).

### 13C — Revisão definitiva dos módulos operacionais

**APTO para commit.** O 13C preserva 40 contratos e acrescenta 22, com oito de estoque, nove de patrimônio e depreciação, três de conciliação e fechamento e dois de auditoria. As consultas individuais de exercício e competência são complementares, pois as listagens retornam os dados necessários ao contexto. A regressão verificou recuperação de escrita incerta e o bloqueio de reenvio ao alternar compra e venda. A ficha de estoque valida a origem do lançamento antes de oferecer estorno, preservando o acesso à abertura dos lotes importados.

Typecheck, lint, build e 29 testes Vitest passaram. A rodada completa aprovou quatro jornadas reais e seis simuladas e a rodada final reexecutou as jornadas operacionais afetadas. Os 253 testes Java do checkpoint do backend permanecem como evidência anterior. [Testes, resultados contábeis e limites](../frontend/README.md)

O desenvolvedor confirmou que a diretriz acadêmica dispensa o modelo específico de DRE. RA06 permanece na matriz como não aplicável por alteração da diretriz. A estrutura atual, a consulta e a exportação PDF seguem obrigatórias. A versão monocromática negativa em creme já consta do M.I.V. A atualização do PDF institucional foi retirada do incremento 15. O manual de utilização continua obrigatório. [Matriz acadêmica](validacao-backend.md#matriz-acadêmica) · [Identidade visual](identidade-visual.md)

O **13C** foi publicado em `2fb9f2e5ef1ce64abcc77f7694ed2bce3888c86b`. A revisão externa aprovou a estrutura e a identidade visual nas 22 capturas operacionais do incremento.

### 13D — Validação final do frontend

**APTO para commit e posterior integração à main.** A implementação funcional e a validação integrada do frontend estão concluídas. Os 62 contratos permanecem integrados. O estoque usa um formulário por vez, preserva os bloqueios de escrita por visita e só identifica um saldo como atualizado depois de consultar a ficha e encontrar o movimento confirmado. A conciliação agrupa e filtra os diagnósticos reais. As ações de fechamento ficam junto ao estado do exercício. A ficha patrimonial destaca custo, depreciação e valor líquido. Auditoria oferece descrições associadas a códigos reais, com entrada livre de códigos. As tabelas preservam a estrutura contábil e informam quando há rolagem horizontal por toque ou teclado.

Passaram typecheck, lint, build, 29 Vitest e dez jornadas Playwright, quatro reais e seis simuladas. O npm audit retornou zero vulnerabilidades. Os 253 testes Java foram reutilizados como evidência do backend preservado. A avaliação dirigida usou WCAG 2.2 AA como referência. A validação de acessibilidade com tecnologias assistivas e usuários representativos ainda requer avaliação específica. [Regressões e capturas](../frontend/README.md#13d--validação-final) · [Cobertura acadêmica](validacao-backend.md)

RA06 segue não aplicável. O M.I.V. institucional e seus assets foram preservados. A próxima etapa é o **incremento 14**, para preparar a implantação. Link público, demonstração e manual de utilização continuam pendentes.

**Regra da escrituração efetiva.** Lançamentos `CONFIRMADOS`, inclusive os estornos confirmados, e lançamentos originais `ESTORNADOS` integram a escrituração. Cada um produz efeitos na sua própria data contábil, respeitado o corte do relatório. Lançamentos em `RASCUNHO` ficam fora dos saldos. O original e seu estorno podem produzir efeitos em períodos diferentes.

O Plano A foi atribuído ao colaborador. Sem desenvolvimento verificável, o desenvolvedor confirmou o **Plano B** em React + TypeScript, com Codex como ferramenta principal e Antigravity fora do fluxo atual. O desenvolvimento usa proxy de mesma origem. A integração do build com o JAR em origem HTTPS fica para a preparação da implantação. [Sequência e critérios do incremento 13](integracao-web.md#plano-do-incremento-13)

### Hospedagem definida para o teste acadêmico

O desenvolvedor aprovou a hospedagem no próprio computador durante o dia do teste. A Oracle Cloud apresentou impedimento de cadastro para pessoa física e a Northflank exigiu cartão para provisionar recursos gratuitos. A topologia definida usa Windows, Java 21 nativo, PostgreSQL 18 local, React compilado no JAR Spring Boot e mesma origem HTTPS. A aplicação deverá escutar em `127.0.0.1:18080`. O Tailscale Funnel será a entrada pública, com ngrok como contingência. Docker e Caddy foram dispensados. O incremento 14 deverá criar `lex_prod`, manter o PostgreSQL fora da exposição pública e validar backup independente e restauração.

O desenvolvedor informou a instalação e autenticação do Tailscale 1.104.7, a validação do PATH permanente e o nome DNS `lex`. O endereço previsto é `https://lex.tailb867df.ts.net/`. A publicação preliminar de texto por HTTPS funcionou também em celular via 4G. O teste foi encerrado com `No serve config` em `tailscale funnel status` e `tailscale serve status`. O LEX ainda aguarda implantação.

O equipamento medido tem Intel Core i7-7500U a 2,70 GHz, dois núcleos físicos, quatro processadores lógicos, 8 GB de RAM instalada, 1,21 GB disponível no momento da medição e 49,63 GB livres no SSD. O serviço `postgresql-x64-18` estava ativo com início automático e o Java instalado era 21.0.10 LTS. A medição Wi-Fi registrou 95 Mbps de download e 67,92 Mbps de upload. Para Ethernet, foram informados aproximadamente 300 Mbps e 250 Mbps.

Parâmetros preliminares para validação no 14 incluem heap inicial de 128 MB e máximo de 1.024 MB, pool JDBC de uma a cinco conexões, uma instância e as quatro operações criptográficas simultâneas existentes. A capacidade para a meta de 30 alunos simultâneos ainda precisa de teste. Autenticação, autorização, CSRF, auditoria e precisão contábil seguem como requisitos.

O PR #1 integrou o 13D à `main` em `789f1fe`. O 14A foi publicado em `9e66a18`. O desenvolvedor aprovou 259 testes Java com `scripts/test.ps1`. A validação do empacotamento reaproveitou 29 testes Vitest, quatro jornadas reais contra o JAR e seis jornadas simuladas do 13D. [Procedimento e evidências](producao.md)

### Encerramento do 14B

O 14B validou a implantação local em cluster dedicado com schema V15 e o acesso HTTPS externo por 4G em publicação temporária. O primeiro backup de `lex_prod` foi concluído em 01/12/2026 às 00h33min42s, com 116.944 bytes e SHA-256 conferido. O diagnóstico do marcador `192.0.2.14` ocorreu em loopback. O tratamento pelo Funnel permanece sem evidência externa e a aplicação continua ignorando cabeçalhos encaminhados. [Evidências operacionais](producao.md#operação-do-14b)

A homologação independente foi publicada no GitHub em `92e32f3`. Em 01/12/2026, a reexecução de cinco jornadas Playwright autenticadas no Edge passou em 1,6 minuto com o JAR validado no 14A e o Funnel apontado exclusivamente para 18082. RA28 tem endereço público validado em janela de teste e depende dos serviços locais para disponibilidade. RA29 conserva a pendência do manual acadêmico. A próxima etapa é o **14C**, com restauração integral em base separada e dados representativos, cópia independente criptografada e teste de capacidade para 30 alunos. [Roteiro e evidências de homologação](homologacao.md)

### 14C — Capacidade, recuperação e persistência

No checkpoint `a5491cb`, o 14C preparou a trava de destino para os ensaios HTTPS e um gerador de sessões HTTP independentes, com métricas e verificações contábeis. O hash do JAR e do backup inicial conferiram. A consulta ao índice do backup identificou formato customizado, PostgreSQL 18.4 e 192 entradas. [Método, comandos e estado das verificações](capacidade-recuperacao.md)

O ensaio local aprovou 30 sessões, 1.498 requisições, cinco minutos de uso misto e 64 lançamentos conciliados em 11 empresas fictícias. A persistência desses registros foi confirmada após reinício. As duas restaurações independentes confirmaram V15, chaves estrangeiras e leitura SQL restrita dos valores e eventos representativos. Pela origem HTTPS, 30 sessões autenticadas concluíram 222 requisições em 144,10 s, com entrada escalonada, consultas em grupos de dez e recuperação dos 12 casos de 429. O operador informou que realizou a cópia em pendrive criptografado, com verificação independente ainda por apresentar. [Métricas, recuperação e limites](capacidade-recuperacao.md)

### Incremento 15 — Manual e entrega

Em 02/12/2026, o desenvolvedor concluiu a validação prática e aprovou o Manual de Utilização do LEX que produziu em PDF e DOCX. Os dois arquivos aprovados estão no repositório local em `docs/manual/`, com integridade confirmada por SHA-256. [Checklist de entrega](entrega-academica.md)

## 6. Backlog e riscos

- Regularizar calendários históricos com lacunas e saldos iniciais legados fora das condições atuais de importação. [Decisões e cronograma](decisoes-e-cronograma.md).
- Modelar a baixa patrimonial por alienação conforme a necessidade dos fluxos operacionais.
- Definir a regularização de contas inativas com saldos relevantes antes de encerrar ou transportar seus valores.
- Implementar a auditoria geral dos fluxos. Os eventos do fechamento, da continuidade, das compras, das vendas e das aquisições patrimoniais já são registrados localmente.
- Concluir a interface web, a implantação e o manual e executar a validação ponta a ponta.
- A correção após estorno da abertura deve permanecer possível por meio de lançamentos contábeis apropriados e rastreáveis.
- A continuidade patrimonial deve distinguir a abertura manual de migração da abertura automatizada de exercícios subsequentes, evitando duplicidade entre o transporte e os lançamentos de abertura.
- P0: entregar link e manual de utilização. O enunciado confirma Diário, Razão, Balance (Balancete no planejamento), BP, DRE e os módulos de estoque, ativos e depreciação. [Requisitos acadêmicos originais](requisitos-academicos.md)
- A validação integral deve conferir os seis downloads PDF obrigatórios e os dois modos do Livro Razão.
- P1: integrar o frontend às rotas autenticadas e à consulta de auditoria e ampliar a cobertura de isolamento nos próximos fluxos. Avaliar proteção adicional contra destino errado antes do contexto Spring.
- P1: um contador legado defasado pode colidir com número já utilizado. A restrição de unicidade rejeita a confirmação e a transação reverte a alocação. A reconciliação de dados legados permanece pendente caso a divergência seja encontrada.
- P1 segurança: fallbacks antigos de credenciais foram removidos, mas valores anteriores podem persistir no histórico Git. Classificar e rotacionar se reais; remoção do arquivo atual não elimina exposição histórica. Não reescrever histórico sem aprovação.
- P2: avisos de repositórios Maven (timeouts/401), agente dinâmico Mockito, templates Thymeleaf ausentes; não bloqueiam checkpoint. Rever quando pertinente, sem ampliar escopo.

## 7. Registro de mudanças

- 22/11: planejamento original; 14 testes aprovados e 8 interfaces de repositório relatadas.
- 25/11: Codex integrado; AGENTS.md validado; teste de estorno alinhado à assinatura de seis argumentos; bancos e roles segregados; YAMLs sem fallback de senha; 25 testes aprovados; commit 8b8eb2d publicado.
- 25/11: documentação de contexto publicada em 9d41a94. Incremento 1 aprovado com 50 testes. Escopo acadêmico obrigatório confirmado e registrada a meta revisada de recuperação.
- 25/11: incremento 2 aprovado com 68 testes após a correção do tratamento de esgotamento. V6 e modo padrão do script de testes validados.
- 25/11: incremento 3 aprovado com 87 testes. Núcleo de lançamentos validado, incluindo estorno e cancelamento.
- 25/11: incremento 4A concluído antecipadamente, com Livro Diário e consulta compartilhada de movimentos escriturados. Suíte de 92 testes aprovada.
- 25/11: incremento 4B concluído antecipadamente, com Livro Razão por conta e apuração compartilhada de saldos. Suíte de 97 testes aprovada.
- 26/11: incremento 4C concluído, com abertura manual de saldos iniciais por lançamento contábil. Suíte de 105 testes aprovada.
- 26/11: incremento 5A publicado em `d82f341`, com Balancete de Verificação e agregação hierárquica. Suíte de 110 testes aprovada.
- 26/11: incremento 5B concluído, com Balanço Patrimonial e DRE. Suíte de 116 testes aprovada.
- 26/11: incremento 4D concluído, com proteção temporal da abertura e teste direto da concorrência com confirmação manual. Suíte de 121 testes aprovada.
- 26/11: incrementos 6A, 6B e 6C concluídos na camada contábil, com fechamento mensal, fechamento anual, continuidade patrimonial e auditoria localizada. V7 validada e suíte de 133 testes aprovada após correção da fixture de abertura.

- 27/11: regressão de 133 testes no checkpoint `597f34e` e consolidação documental do 6D, da identidade visual oficial e das orientações de colaboração frontend.
- 27/11: documentação consolidada publicada em `b702b72`. Incremento 6E concluído e publicado em `d2ca25a`, com os planos A e B, o tratamento binário de PDF e PNG e a antecipação do 7A.
- 27/11: incremento 7A concluído e publicado em `23ed409`, com estrutura de estoque e avaliação PEPS. A V8 foi validada e a suíte aprovou 141 testes.
- 27/11: incremento 7B concluído e validado com contabilização de compras e vendas PEPS, auditoria transacional e 148 testes aprovados. Encerrada a sessão da madrugada. Próxima etapa definida como 8A — Controle de ativos.
- 27/11 — Incremento 7B publicado em `a98a22e`. Incremento 8A concluído e validado com controle patrimonial, aquisição contabilizada, V9 e 154 testes aprovados. O desenvolvedor decidiu prosseguir na sessão até a validação do 8B.
- 27/11 — Incremento 8A publicado em `b7684c4`. O 8B entregou apropriação individual e coletiva, disponibilidade posterior, integração com fechamento e V10. A suíte aprovou 166 testes. A revisão final identificou uma lacuna de calendário que impede a publicação.
- 27/11 — A V11 corrigiu o cadastro retroativo de competências e a suíte aprovou 174 testes. A revisão consolidada identificou o bloqueio de continuidade quando o cadastro salta o sucessor imediato. O 8B permanece na árvore de trabalho.
- 27/11 — A V12 corrigiu a sequência anual. A suíte aprovou 179 testes e a revisão considerou o 8B tecnicamente concluído e apto para commit. Publicação pendente.

- 28/11 — 9A concluído na árvore de trabalho com conciliação operacional, importações, proteção dos fechamentos e integralização inicial de Mercadorias. Suíte integral com 196 testes aprovados e schema V14.
- 28/11 — 9A publicado em `bc0ef2d`. 9B concluído na árvore de trabalho com reversões operacionais de estoque, aquisição e depreciação, conciliação por data e auditoria. Suíte integral com 204 aprovados e schema V15.

- 28/11 — 10A publicado em `0e0fabe` e 10B em `8a90cfb`. O 10C foi validado com 237 testes e schema V15. O 10C foi publicado em `a9acb7a`.

- 29/11 — 11A validado com 246 testes, cancelamento auditado de rascunhos manuais e 58 endpoints. Revisão definitiva apta para commit. Próximo incremento: 11B, Exportação PDF.

- 29/11 — 11B revisado e apto para commit com 249 testes, 64 endpoints e seis exportações obrigatórias. Próximo incremento 12, Validação integral do backend.
- 29/11 — 12 identificou impedimento de auditoria. 12A complementou a trilha, passou na suíte integral de 253 testes e teve empacotamento offline confirmado. Próximo incremento 13A pelo Plano B.

Fontes consultadas incluem o planejamento de 22/11, os registros de desenvolvimento fornecidos pelo desenvolvedor e os relatórios Surefire locais conferidos em 28 e 29/11.
