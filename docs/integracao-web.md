# LEX — Preparação da integração web

Contratos consolidados após a aprovação técnica do backend em 29/11/2026. A meta interna é 30/11/2026 e o prazo acadêmico é 02/12/2026.

## Estrutura atual

| Área | Verificado no repositório e no terminal |
| --- | --- |
| Backend | Java 21 e Spring Boot 4.1.2 no `pom.xml`, com starters MVC, Thymeleaf, Validation, JPA e Flyway, driver PostgreSQL e Maven Wrapper. |
| Camada web | 64 rotas implementadas. São 52 rotas contábeis JSON, seis de autenticação e seis de download PDF. O perfil `prod` também serve a SPA e os estáticos do JAR. |
| Identidade e empresa | Spring Security 7.1.2 autentica por e-mail e senha e mantém a sessão no servidor. Os serviços do 10A gerenciam empresas, calendário e consulta ao plano. A titularidade é validada no serviço pela identidade autenticada. |
| Contabilidade | Serviços de plano, lançamentos, estorno, abertura, cinco relatórios e fechamento estão disponíveis. `ConsultaContabil` valida o contexto para consultas. Há records de abertura, relatórios e fechamento. A API converte os retornos de entidades em DTOs de saída. |
| Auditoria | Os serviços do 10C consultam os eventos persistidos por empresa ou por usuário. Os endpoints HTTP entregam uma projeção selecionada dos eventos. |
| Perfis | `application.yaml` usa `DB_URL`, `DB_USERNAME` e `DB_PASSWORD`. O perfil de teste exige `TEST_DB_URL`, `TEST_DB_USERNAME` e `TEST_DB_PASSWORD`. O perfil `local` permite cookie de sessão em HTTP para desenvolvimento. Flyway ativo, Hibernate em `validate` e `open-in-view: false`. Schema validado na V15. |
| Ferramentas | Java 21.0.10, Node 24.22.1 e npm 11.19.1 acessíveis, com Node e npm fornecidos pelo ambiente da IDE. Clientes Docker e Compose encontrados. Não foi verificada a disponibilidade do daemon nem de um ambiente externo. |
| Implantação | JAR executável único validado no 14A. O 14B prevê PostgreSQL local dedicado e disponibilização HTTPS pelo Tailscale Funnel. A publicação segue pendente. |

A suíte integral do 14A aprovou 259 testes em PostgreSQL 18.4, base `lex_test` e schema V15. [Validação do backend](validacao-backend.md)

## Arquitetura do Plano B

O Plano B tornou-se necessário pela ausência de desenvolvimento verificável no Plano A. A interface será construída em **React + TypeScript**, com **Codex** como ferramenta principal. Antigravity fica fora do fluxo atual. A interface consome a API REST com sessão no servidor e CSRF. A mesma origem HTTPS é a preferência. O 13A detalhará a entrega dos estáticos, o roteamento e o fallback das páginas.

## Contratos HTTP implementados

Os 58 endpoints do 11A usam o prefixo `/api/v1`. Na matriz, `E` representa `/empresas/{empresaId}`, `X` representa `E/exercicios/{exercicioId}`, `L` representa `E/lancamentos/{lancamentoId}`, `S` representa `E/estoque` e `B` representa `E/patrimonio`. Os parâmetros no caminho são UUIDs. Os campos marcados com `?` são opcionais. Em GET, os filtros são parâmetros de consulta. Nos demais métodos, os campos indicados formam um corpo `application/json`. O símbolo — indica que a operação dispensa corpo ou parâmetros adicionais.

| Método e caminho | Entrada | Resposta de sucesso |
| --- | --- | --- |
| `GET /auth/csrf` | — | 200, token e headerName |
| `POST /auth/cadastro` | nome, email, senha | 201, Identidade |
| `POST /auth/login` | email, senha | 200, Identidade e sessão |
| `GET /auth/me` | — | 200, Identidade |
| `POST /auth/logout` | — | 204 |
| `POST /auth/senha` | senhaAtual, novaSenha | 204, encerra sessão |
| `GET /empresas` | pagina?, tamanho? | 200, página de Empresa |
| `POST /empresas` | razaoSocial, nomeFantasia?, cnpj?, inicioEscrituracao | 201, Empresa e Location |
| `GET E` | — | 200, Empresa |
| `PATCH E` | razaoSocial?, nomeFantasia?, cnpj? | 200, Empresa |
| `POST E/arquivamento` | motivo | 200, Empresa |
| `POST E/reativacao` | — | 200, Empresa |
| `GET E/plano-contas` | — | 200, plano e contas |
| `GET E/exercicios` | pagina?, tamanho? | 200, página de Exercicio |
| `GET X` | — | 200, Exercicio |
| `POST E/exercicios/inicial` | inicioEscrituracao | 201, Exercicio e Location |
| `POST E/exercicios` | ano | 201, exercício sucessor e Location |
| `GET X/periodos` | — | 200, lista de Competencia |
| `GET X/periodos/{periodoId}` | — | 200, Competencia |
| `POST X/periodos` | inicioEscrituracao | 200, lista de Competencia |
| `GET E/lancamentos` | exercicioId, periodoId?, status?, inicio?, fim?, pagina?, tamanho? | 200, página de Lancamento |
| `POST E/lancamentos` | exercicioId, periodoId, data, historico | 201, Lancamento e Location |
| `GET L` | — | 200, lancamento e partidas |
| `DELETE L` | — | 204, cancela rascunho manual e registra auditoria |
| `POST L/partidas` | contaId, tipo, valor, historico? | 201, Partida |
| `DELETE L/partidas/{partidaId}` | — | 204 |
| `POST L/confirmacao` | — | 200, Lancamento confirmado |
| `POST L/estornos` | exercicioDestinoId, periodoDestinoId, data, historico | 201, Lancamento e Location |
| `POST E/estornos/{estornoId}/confirmacao` | — | 200, Lancamento de estorno confirmado |
| `DELETE E/estornos/{estornoId}` | — | 204, cancela rascunho de estorno |
| `POST X/saldos-iniciais` | periodoId, data, historico, saldos[] | 201, AberturaConfirmada e Location |
| `GET X/relatorios/diario` | inicio, fim | 200, LivroDiario |
| `GET X/relatorios/razao` | inicio, fim, contaId? | 200, LivroRazao por conta ou LivroRazaoIntegral |
| `GET X/relatorios/balancete` | inicio, fim | 200, Balancete |
| `GET X/relatorios/bp` | dataBase | 200, BalancoPatrimonial |
| `GET X/relatorios/dre` | inicio, fim | 200, Dre |
| `GET X/conciliacao` | dataBase | 200, ConciliacaoOperacional |
| `POST X/periodos/{periodoId}/encerramento` | — | 200, PeriodoEncerrado |
| `POST X/encerramento` | — | 200, ExercicioEncerrado |
| `GET E/auditoria` | inicio?, fim?, acao?, entidade?, entidadeId?, pagina?, tamanho? | 200, página de auditoria |
| `GET /auditoria/pessoal` | Mesmos filtros e empresaId? | 200, página de auditoria |
| `GET S/produtos` | — | 200, lista de Produto |
| `POST S/produtos` | codigo, descricao, unidade | 201, Produto e Location |
| `GET S/produtos/{produtoId}` | — | 200, produto, saldo, movimentos e reversoes |
| `PATCH S/produtos/{produtoId}` | ativo | 200, Produto |
| `POST S/compras` | OperacaoEstoque | 201, OperacaoEstoqueConfirmada |
| `POST S/vendas` | OperacaoEstoque | 201, OperacaoEstoqueConfirmada |
| `POST S/saldos-iniciais` | aberturaId, lotes[] | 201, lista de movimentos da abertura |
| `POST S/movimentos/{movimentoId}/estornos` | periodoDestinoId, data, historico | 201, ReversaoOperacional |
| `GET B/ativos` | — | 200, lista de FichaAtivo |
| `GET B/ativos/{ativoId}` | — | 200, FichaAtivo |
| `POST B/ativos` | Aquisicao | 201, FichaAtivo e Location |
| `POST B/ativos/{ativoId}/disponibilidade` | exercicioId, periodoId, data | 200, FichaAtivo |
| `POST B/saldos-iniciais` | aberturaId, bens[] | 201, lista de FichaAtivo |
| `POST B/ativos/{ativoId}/estornos` | periodoDestinoId, data, historico | 201, ReversaoOperacional |
| `POST B/ativos/{ativoId}/apropriacoes` | exercicioId, periodoId | 201, ApropriacaoDepreciacao |
| `POST B/depreciacao/processamentos` | exercicioId, periodoId | 200, ProcessamentoDepreciacao |
| `POST B/depreciacao/apropriacoes/{apropriacaoId}/estornos` | historico | 201, ReversaoOperacional |

### Tipos, autorização e paginação

- UUIDs são strings. Datas contábeis usam `AAAA-MM-DD`, competências e início da escrituração usam `AAAA-MM`, e instantes de auditoria usam ISO 8601 com offset. `ano`, `pagina`, `tamanho` e contagens de meses são inteiros. Campos como `ativo` e `depreciavel` são booleanos. `tipo` de partida aceita `DEBITO` ou `CREDITO`, e `status` do lançamento aceita `RASCUNHO`, `CONFIRMADO` ou `ESTORNADO`.
- Envie valores decimais como strings, por exemplo `"10.25"`. O servidor também aceita números JSON compatíveis com `BigDecimal`, mas o cliente JavaScript deve preservar a precisão antes do envio. As respostas monetárias e de quantidade em `BigDecimal` são strings decimais sem notação científica. Os números contábeis `numero`, `numeroContabil` e `numeroLancamento` são inteiros JSON. Acima de `Number.MAX_SAFE_INTEGER`, a leitura padrão do JavaScript pode perder precisão. Use os UUIDs para navegar e uma leitura que preserve inteiros para exibir esses números integralmente.
- Empresas, exercícios e lançamentos retornam `{pagina, tamanho, temProxima, itens}`. A auditoria usa `eventos` no lugar de `itens` e ordena de forma decrescente por instante e UUID. A página inicial é zero, o tamanho padrão é 50 e o máximo é 100. Siga `temProxima` para carregar outra página. Os intervalos de auditoria são inclusivos. Para lançamentos, as datas omitidas usam os limites do exercício. A consulta de livros e demonstrações retorna o recorte completo. Produtos e ativos usam listas.
- `GET /auth/csrf`, cadastro e login são públicos. Cadastro e login exigem CSRF. As demais rotas exigem sessão ativa e todas as escritas exigem CSRF. O servidor obtém `usuarioId` de `IdentidadeAutenticada.atual()` e os serviços validam a titularidade e os vínculos empresariais. Os corpos contábeis rejeitam propriedades desconhecidas. A cadeia autoriza pares explícitos de método e caminho e aplica negação padrão.
- Empresas arquivadas continuam acessíveis ao titular para cadastro em modo de consulta, plano, calendário, lançamentos, livros, demonstrações e auditoria. A reativação é um comando próprio. Escrituração, estoque, patrimônio, conciliação operacional e fechamento seguem as restrições de empresa ativa dos serviços.

### Corpos compostos

| Corpo | Campos e tipos |
| --- | --- |
| `OperacaoEstoque` | UUIDs `exercicioId`, `periodoId`, `produtoId` e `contrapartidaId`. Data `data`. Decimais positivos `quantidade` e `valorUnitario`. Texto `historico`. |
| `lotes[]` | Em cada item, UUID `produtoId` e decimais positivos `quantidade` e `custoUnitario`. O corpo inclui o UUID `aberturaId`. |
| `Aquisicao` | UUIDs `exercicioId`, `periodoId`, `contaPatrimonialId` e `contrapartidaId`. Textos `codigo`, `descricao` e `historico`. Datas `dataAquisicao` e `dataDisponibilidade?`. Decimal positivo `custoAquisicao`, decimal não negativo `valorResidual` e booleano `depreciavel`. Inteiro positivo `vidaUtilMeses?` e UUID `contaDespesaId?`, sujeitos à regra de ativo depreciável. |
| `bens[]` | Em cada item, textos `codigo` e `descricao`, UUID `contaPatrimonialId`, UUID `contaDespesaId?`, datas `dataAquisicao` e `dataDisponibilidade?`, decimal positivo `custoHistorico`, booleano `depreciavel`, decimais não negativos `valorResidual` e `depreciacaoAcumulada`, inteiro positivo `vidaUtilMeses?`, inteiro não negativo `mesesConsumidos` e booleano `mesAberturaJaApropriado`. O corpo inclui o UUID `aberturaId`. |
| `saldos[]` | Em cada item, UUID `contaId`, enum `tipo` e decimal positivo `valor`. O lançamento de abertura exige ao menos duas partidas e saldo equilibrado. |
| Disponibilidade e depreciação | Disponibilidade recebe os UUIDs `exercicioId` e `periodoId` e a data `data`. Apropriação individual e processamento da competência recebem os dois UUIDs. Reversão de apropriação recebe o texto `historico`. Em reversões de compra, venda e aquisição, `periodoDestinoId` é UUID, `data` é uma data contábil e `historico` é texto. |

No `PATCH E`, omitir um campo conserva o valor anterior. Envie `null` para limpar `nomeFantasia` ou `cnpj`. `razaoSocial` precisa ser preenchida quando informada. O cadastro de empresa exige `inicioEscrituracao` e provisiona o plano e o calendário na mesma operação.

### Campos de resposta e encadeamento

| Recurso | Campos para a integração |
| --- | --- |
| Identidade e empresa | Identidade traz `usuarioId`, `nome` e `email`. Empresa traz `id`, `razaoSocial`, `nomeFantasia`, `cnpj`, `ativa`, `arquivadaEm`, `arquivadaPor` e `motivoArquivamento`. |
| Plano e calendário | Plano traz `id`, `empresaId`, `modeloVersao` e `contas`. Cada conta traz `id`, `codigo`, `descricao`, `tipo`, `natureza`, `grupo`, `classificacaoBP`, `classificacaoDRE`, `contaPaiId`, `redutora`, `contaReduzidaId`, `ativa` e `modeloContaId`. Exercício traz `id`, `empresaId`, `ano`, `inicio`, `fim`, `status` e `exercicioOrigemId`. Competência traz `id`, `exercicioId`, `ano`, `mes`, `inicio`, `fim` e `status`. |
| Lançamento, partida e abertura | O resumo traz `id`, `empresaId`, `exercicioId`, `periodoId`, `data`, `numero`, `origem`, `status`, `historico` e `estornoDeId`. `GET L` retorna `{lancamento, partidas}`. Partida traz `id`, `contaId`, `tipo`, `valor` e `historico`. `AberturaConfirmada` traz `lancamentoId`, `empresaId`, `exercicioId`, `periodoId`, `numero`, `data`, `origem`, `confirmadoPor` e `confirmadoEm`. Use o `lancamentoId` como `aberturaId` nas importações operacionais. |
| Estoque | Produto traz `id`, `empresaId`, `codigo`, `descricao`, `unidade` e `ativo`. A ficha contém `produto`, `saldo` com `quantidade` e `valor`, `movimentos` e `reversoes`. Cada movimento traz `id`, `produtoId`, `empresaId`, `exercicioId`, `periodoId`, `usuarioId`, `data`, `tipo`, `quantidade`, `valorTotal` e `lancamentoId`. Compra e venda retornam `movimentoId`, `lancamentoId`, `numeroContabil`, `quantidade`, `valorComercial` e `custoEstoque`. |
| Patrimônio e depreciação | A ficha identifica o ativo por `id` e inclui `situacao`, `origem`, `lancamentoId`, `lancamentoAberturaId`, `custoAquisicao`, `valorResidual`, `vidaUtilMeses`, `baseDepreciavel`, `depreciacaoAcumulada`, `valorContabilLiquido`, `apropriacoes` e `estornoAquisicao`. Cada apropriação traz `id`, `ativoId`, `exercicioId`, `periodoId`, `competencia`, `valor`, `lancamentoId`, `numeroContabil` e `reversao`. O processamento coletivo devolve `competencia`, `processados`, `naoElegiveis`, `jaProcessados` e `valorTotal`. |
| Reversões | `ReversaoOperacional` traz `operacaoOriginalId`, `lancamentoOriginalId`, `lancamentoEstornoId`, `numeroContabil`, `data` e `usuarioId`. Use a referência contábil, quando presente, em `GET L`. |
| Fechamento e auditoria | Fechamento mensal dá `exercicioId`, `periodoId` e `dataFinal`. Fechamento anual dá `exercicioOrigemId`, `exercicioDestinoId`, `lancamentoEncerramentoId`, `lancamentoAberturaId` e `resultado`. Cada evento de auditoria traz `id`, `ocorridoEm`, `acao`, `entidade`, `entidadeId`, `usuarioId`, `empresaId`, `anteriores` e `novos`. Estes dois últimos, quando presentes, contêm `campos` e `competencias` com valores selecionados em strings. |
| Relatórios | Use os valores já apurados pelo servidor. O Diário traz `lancamentos`, `totalDebitos` e `totalCreditos`. O Razão individual traz `conta`, `movimentos` e `saldos`, e o integral reúne os livros em `contas`. O Balancete traz `linhas`, `totais` e `equilibrio`. O BP traz `secoes` e totais patrimoniais. A DRE traz `linhas`, `contas` e indicadores do efeito da migração. A conciliação traz `empresaId`, `exercicioId`, `dataBase` e `itens` com conta, saldos e diagnóstico. |

### Erros e cancelamento de rascunhos manuais

A API contábil retorna `application/problem+json` com `status`, `title`, `code` e `detail`. Validação de campos no MVC pode acrescentar `fieldErrors[]`, com `field` e `message`. Interprete `400` para requisição inválida, `401` para sessão ausente, `403` para acesso proibido ou CSRF inválido, `404` para recurso inexistente ou indisponível ao usuário, `409` para conflito e `422` para violação de regra contábil. Um `500` inesperado inclui `correlationId` para localizar a ocorrência no log. As rotas de autenticação mantêm seus contratos de erro, inclusive `429` com `Retry-After`.

`DELETE L` cancela somente rascunho `MANUAL` sem número e sem dados de confirmação, com ou sem partidas. Recurso indisponível retorna `404` e estado ou origem incompatível retorna `409`. A exclusão das partidas, do cabeçalho e a auditoria formam uma transação. O comando não consome numeração nem altera saldos. Depois de cancelar o último rascunho da competência, o fechamento pode prosseguir se as outras condições forem atendidas. Para desistir de um rascunho de estorno, use `DELETE E/estornos/{estornoId}`.

### Histórico empresarial e pessoal

Use `GET E/auditoria` para eventos da empresa e `GET /api/v1/auditoria/pessoal` para eventos do próprio usuário. A segunda rota aceita `empresaId` opcional. Ambas aceitam `inicio` e `fim` inclusivos em ISO 8601 com offset, `acao`, `entidade`, `entidadeId`, `pagina` e `tamanho`. A página começa em zero, com tamanho padrão 50 e máximo 100. Siga `temProxima`. A ordenação é decrescente por instante e UUID. O titular ativo mantém acesso ao histórico de empresas arquivadas.

| Entidade | Ações e referência de filtro |
|---|---|
| `LANCAMENTO_CONTABIL` | `CRIAR_RASCUNHO_MANUAL`, `CONFIRMAR_LANCAMENTO_MANUAL`, `REGISTRAR_SALDOS_INICIAIS`, `CRIAR_RASCUNHO_ESTORNO`, `CONFIRMAR_ESTORNO_MANUAL`, `CANCELAR_RASCUNHO_ESTORNO` e `CANCELAR_RASCUNHO_MANUAL`. Use o UUID do lançamento ou estorno em `entidadeId`. |
| `PARTIDA_CONTABIL` | `INCLUIR_PARTIDA` e `REMOVER_PARTIDA`. Use o UUID da partida em `entidadeId`. `campos.lancamentoId` identifica o vínculo. |
| `produto_estoque` | `CADASTRAR_PRODUTO` e `ALTERAR_ATIVIDADE_PRODUTO`. O cadastro expõe código, descrição, unidade e atividade. A atividade só gera evento quando muda. |
| `EMPRESA` | `ATUALIZAR_EMPRESA` inclui em `novos.campos` os indicadores `razaoSocialAlterado`, `nomeFantasiaAlterado` e `cnpjAlterado` quando pertinentes. Os valores cadastrais ficam protegidos. |

Os eventos anteriores de cadastro, calendário, estoque, patrimônio, depreciação, fechamento, continuidade e autenticação continuam consultáveis conforme o escopo de cada evento. Cada item contém UUID, ação, entidade, referência, instante com offset, usuário e empresa quando aplicável. `anteriores` e `novos` são nulos ou objetos com `campos` (mapa de strings) e `competencias` (lista de mapas de strings). `partidas` é uma lista opcional dentro desses objetos. Cada item contém `id` e `contaId` como strings UUID, `tipo` igual a `DEBITO` ou `CREDITO` e `valor` como string decimal. A lista aparece somente se houver itens projetáveis, nos cancelamentos de rascunho e no registro de saldos iniciais. A paginação é de eventos. As partidas de cada evento retornam juntas.

Para recuperar uma partida removida, use `GET E/auditoria?acao=REMOVER_PARTIDA&entidadeId={partidaId}` e leia `anteriores.campos` para recuperar `lancamentoId`, `contaId`, `tipo` e `valor`. Para um estorno cancelado, use `GET /api/v1/auditoria/pessoal?empresaId={empresaId}&acao=CANCELAR_RASCUNHO_ESTORNO&entidadeId={estornoId}` e leia `anteriores.campos.lancamentoOriginalId` e `anteriores.partidas`. A referência continua válida como evidência histórica quando a consulta à entidade retorna `404`.

A API seleciona chaves e tipos explícitos e protege históricos livres, valores cadastrais, senhas, hashes, tokens e identificadores de sessão. Preserve a precisão monetária até a formatação no navegador. Operações anteriores ao 12A aparecem quando já possuíam evento.

### Rotas dispensadas e limitações

- O provisionamento separado do plano é dispensável no fluxo normal. A criação da empresa provisiona o plano e `GET E/plano-contas` o recupera.
- A consulta independente de continuidade anual é dispensável. Para restaurar a navegação após recarregar, localize o sucessor pelo `exercicioOrigemId` e consulte as ações `ENCERRAR_EXERCICIO` e `TRANSPORTAR_SALDOS` na auditoria. Os eventos preservam os vínculos e, quando existir, o `lancamentoId` correspondente.
- Listagens operacionais em listas, custo preexistente das consultas patrimoniais, representação de inteiros longos em JavaScript e diagnóstico limitado de erros inesperados permanecem como limitações.


### Downloads PDF do 11B

Use `GET` nos caminhos abaixo com a sessão da API. `X` é `/api/v1/empresas/{empresaId}/exercicios/{exercicioId}`. A resposta de sucesso é `200 application/pdf`, com `Content-Disposition: attachment` e `Cache-Control: no-store`. Os nomes de arquivo têm o padrão `lex-{relatorio}-{exercicioId}.pdf`. Os identificadores de relatório são `historico`, `diario`, `razao-integral`, `razao-{contaId}`, `balancete`, `bp` e `dre`. Em caso de falha, a API mantém o formato de erro dos endpoints contábeis. O PDF é composto por inteiro antes do envio.

| Documento | Caminho | Parâmetros |
| --- | --- | --- |
| Histórico integral | `X/relatorios/historico/pdf` | `inicio?`, `fim?` |
| Livro Diário | `X/relatorios/diario/pdf` | `inicio`, `fim` |
| Livro Razão | `X/relatorios/razao/pdf` | `inicio`, `fim`, `contaId?` |
| Balancete de verificação | `X/relatorios/balancete/pdf` | `inicio`, `fim` |
| Balanço Patrimonial | `X/relatorios/bp/pdf` | `dataBase` |
| DRE | `X/relatorios/dre/pdf` | `inicio`, `fim` |

As datas usam `AAAA-MM-DD`. No Histórico, omitir um limite usa a data correspondente do exercício. O PDF cobre um único exercício e inclui **todos os lançamentos persistidos no recorte**, inclusive rascunhos, originais estornados, estornos e lançamentos técnicos. Rascunhos aparecem identificados como não escriturados. Rascunhos excluídos ficam representados apenas por seus eventos consultáveis de auditoria. Para localizar cancelamentos, filtre a auditoria por `CANCELAR_RASCUNHO_MANUAL` e compare `exercicioId` e `dataContabil` dos detalhes autorizados com o recorte pretendido. O intervalo da auditoria filtra pelo instante do evento.

O Diário conserva a escrituração efetiva. O Razão usa o mecanismo integral quando `contaId` é omitido e a emissão por conta quando o parâmetro é fornecido. Os relatórios usam os valores dos serviços contábeis e podem ser baixados pelo titular de empresa arquivada. As consultas fecham a transação de leitura antes da composição do documento.

A composição mantém os DTOs do recorte e o PDF completo em memória. Relatórios grandes consomem memória proporcional ao volume, sem limite de registros ou truncamento aplicado pelo endpoint. A fonte incorporada Liberation Sans cobre a acentuação em português. Se o texto contiver um caractere fora da cobertura da fonte, a emissão retorna `422` e conserva os dados originais. O logo usa a imagem oficial incluída no JAR. Os avisos do OpenPDF e da fonte estão em `META-INF/lex-third-party-notices.txt`.


#### Exemplo de download na mesma origem

Com a sessão já autenticada, prepare as datas no formato da API. Quando `contaId` estiver definido, o mesmo caminho baixa o Razão da conta. O nome de arquivo vem do cabeçalho do servidor.

```javascript
async function baixarRazao(empresaId, exercicioId, inicio, fim, contaId) {
  const consulta = new URLSearchParams({ inicio, fim });
  if (contaId) consulta.set("contaId", contaId);
  const base = "/api/v1/empresas/" + encodeURIComponent(empresaId)
    + "/exercicios/" + encodeURIComponent(exercicioId);
  const resposta = await fetch(base + "/relatorios/razao/pdf?" + consulta, {
    credentials: "same-origin",
    headers: { Accept: "application/pdf" }
  });

  if (!resposta.ok) {
    const problema = await resposta.json().catch(() => null);
    throw new Error(problema?.detail ?? ("Falha no download (" + resposta.status + ")"));
  }

  const anexo = resposta.headers.get("Content-Disposition") ?? "";
  const nome = anexo.match(/filename="([^"]+)"/i)?.[1] ?? "lex-razao.pdf";
  const arquivo = URL.createObjectURL(await resposta.blob());
  const link = document.createElement("a");
  link.href = arquivo;
  link.download = nome;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(arquivo), 1000);
}
```


## Autenticação, sessão e autorização

- Antes do primeiro POST de autenticação, obtenha o token em `GET /api/v1/auth/csrf`. Envie-o no cabeçalho indicado por `headerName`, com o cookie da mesma sessão. Após o cadastro, faça login em uma chamada separada. Após login, logout ou troca de senha, obtenha um novo token antes do próximo POST. Logout e troca de senha encerram a sessão corrente. Trate `401` de `/auth/me` como ausência de sessão válida. [Referência de CSRF do Spring Security](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html).
- O cookie `LEXSESSION` é `HttpOnly`, `Secure` por padrão e `SameSite=Lax`. A sessão expira após 30 minutos de inatividade e é rastreada somente por cookie. O login rotaciona o identificador. Requisições autenticadas revalidam atividade e versão da credencial. Após troca de senha, outras sessões são rejeitadas no próximo uso.
- O e-mail é normalizado e a V1 garante unicidade. Senhas novas aceitam de 15 a 128 caracteres Unicode, preservam espaços e usam PBKDF2-HMAC-SHA256 com 600 mil iterações e salt de 16 bytes. O bcrypt legado aceita custos de 4 a 14 e até 72 bytes de entrada. Formatos incompatíveis recebem o mesmo `401` de credenciais inválidas e usuários inativos. O cadastro com e-mail duplicado retorna `409`.
- Os controllers contábeis usam a identidade da sessão e delegam a titularidade aos serviços. Use a mesma origem para frontend e API. Na etapa da interface, autorize explicitamente as páginas e os recursos estáticos necessários.
- A auditoria registra cadastro, login aceito ou rejeitado, logout e alteração de senha. Cadastro e alteração de senha compartilham a transação da gravação. A auditoria de login ocorre antes de salvar a nova identidade, e a de logout após invalidar a sessão. Os eventos excluem senhas, hashes, tokens e identificadores de sessão.
- Provisionar as contas de demonstração por procedimento autorizado, com credenciais fornecidas fora do Git. Configurar segredo de banco e demais credenciais no ambiente de execução. Excluir senhas e tokens de logs, payloads de erro e auditoria. Usar dados fictícios na demonstração.

### Limites de autenticação

Configure os parâmetros abaixo no prefixo `lex.autenticacao`. A aplicação valida valores positivos, de uma a 64 vagas de processamento e de 1.024 a 65.536 bytes para o corpo.

| Parâmetro | Padrão | Escopo |
| --- | ---: | --- |
| `cadastros-por-minuto` | 60 | Por IP de conexão |
| `logins-por-minuto` | 120 | Por IP de conexão |
| `falhas-login-por-minuto` | 5 | Por e-mail normalizado e IP. O sucesso zera as falhas consecutivas |
| `alteracoes-senha-por-minuto` | 60 | Por IP de conexão |
| `tokens-csrf-por-minuto` | 240 | Por IP de conexão |
| `posts-por-minuto` | 600 | Volume bruto dos POSTs de autenticação por IP |
| `operacoes-simultaneas` | 4 | Cadastro, login e troca de senha por instância, sem fila |
| `corpo-maximo-bytes` | 16.384 | Corpo dos quatro POSTs de autenticação |

O volume bruto e a leitura limitada do corpo são verificados antes do CSRF. A cota específica só é contabilizada após CSRF válido e reserva de uma vaga. Os mapas locais mantêm até 1.024 chaves de origem e rota e 3.072 de e-mail e IP. As janelas expiram e preservam as reservas ainda em andamento.

No frontend, bloqueie envios duplicados enquanto houver requisição pendente. Para `413`, sinalize o excesso de tamanho e permita a correção do formulário. Para `429`, respeite `Retry-After` e mantenha a ação indisponível até esse prazo. Os testes confirmaram 30 cadastros e 30 logins válidos no mesmo IP e janela controlada. A capacidade simultânea inicial é de quatro operações e deve ser calibrada na implantação. A suíte funcional não mede a vazão real da hospedagem.

## Navegação e telas

| Área | Fluxo mínimo |
| --- | --- |
| Login | E-mail e senha, feedback genérico de credenciais e retorno ao contexto após autenticação. |
| Empresas e painel | Listar, selecionar, cadastrar e editar empresas. Mostrar empresa e exercício atuais e atalhos para lançamentos, livros e fechamento. |
| Plano, calendário e abertura | Exibir hierarquia e contas analíticas, listar exercícios e competências, criar sucessor e provisionar competências quando necessário, informar saldos iniciais com débitos, créditos e confirmação explícita. |
| Lançamentos e partidas | Listar por exercício, período e status. Criar rascunho, editar partidas, conferir totais e confirmar. Exibir o cancelamento auditado de rascunho manual. |
| Estornos | Selecionar original, data e destino, revisar as partidas invertidas e confirmar ou cancelar o rascunho de estorno. |
| Livros e demonstrações | Formulários de recorte, tabelas com cabeçalhos, totais, saldos e indicadores. Mostrar ressalva de migração na DRE e oferecer PDF quando habilitado. |
| Estoque, ativos e depreciação | Oferecer cadastro e movimentos de estoque, controle patrimonial e apropriação de depreciação. |
| Fechamento e continuidade | Mostrar estados e pendências, pedir confirmação explícita do fechamento mensal ou anual e apresentar referências dos lançamentos e exercício sucessor. |
| Histórico de operações | Filtrar auditoria por período, ação e entidade. Disponibilizar o PDF do histórico de lançamentos na área de lançamentos ou relatórios. |

Usar rótulos em português brasileiro, navegação por teclado, foco visível, mensagens associadas a campos e tabelas semânticas com cabeçalhos. Identificar situação e natureza do saldo em texto, inclusive quando houver cor. Mostrar valores em formato brasileiro sem alterar o valor enviado ao servidor. Validar o fluxo com o perfil dos alunos do técnico em administração. Aplicar a identidade oficial e tratar os tokens adicionais como propostas de implementação. [Identidade visual](identidade-visual.md) · [Manual oficial](Manual_Identidade_Visual_LEX.pdf).

## Implantação e demonstração

1. Após a implementação da web, validar o backend com `.\scripts\test.ps1`, que verifica o destino `lex_test`. Empacotar com `.\mvnw.cmd -DskipTests package` e integrar o build estático de React conforme a topologia definida no 13A. Validar o conjunto pela origem de demonstração.
2. Configurar banco PostgreSQL exclusivo para demonstração, persistente e separado de desenvolvimento e testes. Configurar explicitamente `DB_URL`, `DB_USERNAME` e `DB_PASSWORD`, para evitar o fallback local. Desabilitar logs SQL desnecessários no perfil de demonstração. A linha de base validada é PostgreSQL 18.4, schema V15.
3. Aplicar e validar V1–V15 no primeiro provisionamento ou atualizar a partir da versão existente. Preservar checksums das migrations aplicadas e manter backup antes do upgrade. Definir credenciais e privilégios das roles no ambiente aprovado.
4. Publicar em origem única HTTPS com banco e backend em rede privada. Usar a configuração padrão de cookie `Secure` e reservar o perfil `local` ao desenvolvimento HTTP. O padrão ignora cabeçalhos encaminhados. Se a hospedagem exigir recuperar o IP original, permitir acesso ao backend somente pelos proxies autorizados, remover no proxy os cabeçalhos encaminhados enviados pelo cliente e inserir os valores confiáveis. Configurar o Tomcat para confiar somente nos proxies efetivos da topologia. Alunos atrás de um mesmo NAT continuam compartilhando IP, mesmo com o proxy configurado corretamente. Aferir o uso simultâneo da turma no ambiente escolhido, considerando CPU, cotas, timeouts e respostas `429`. [Spring Boot — proxy](https://docs.spring.io/spring-boot/4.1/how-to/webserver.html) · [Tomcat — Remote IP Valve](https://tomcat.apache.org/tomcat-11.0-doc/config/valve.html#Remote_IP_Valve).
5. Validar também um ambiente local com Java e PostgreSQL como contingência para o ensaio. Docker e Compose são opções de empacotamento a verificar na implantação. A entrega ainda depende de link acessível e manual. [Requisitos acadêmicos](requisitos-academicos.md).

## Distribuição em origem única

O perfil `prod` serve as rotas previstas do React e os estáticos compilados no mesmo JAR da API. Os contratos HTTP e de PDF preservam as regras de sessão, autorização e CSRF. O endereço TCP do peer continua sendo usado para o rate limiting até que a origem dos cabeçalhos do Funnel seja validada. [Empacotamento e configuração](producao.md)

## Plano do incremento 13

| Etapa | Escopo |
|---|---|
| 13A | Fundação técnica, Design System, autenticação, navegação e contexto empresarial. |
| 13B | Escrituração, plano de contas, abertura, lançamentos, relatórios e PDFs. |
| 13C | Estoque, patrimônio, depreciação, operações integradas, fechamento, conciliação e auditoria. |
| 13D | Validação integrada, revisão visual, IHC, acessibilidade e responsividade. |

O 13C integra 62 dos 64 contratos. As consultas individuais de exercício e competência são complementares para a interface atual. As listagens já retornam os DTOs com identificadores, datas, estados e a origem de continuidade usada no seletor. Para estorno de estoque, a interface usa o contrato existente de consulta de lançamento e verifica sua origem, já que a ficha de produto retorna o UUID vinculado, inclusive nas entradas de abertura. [Inventário de consumo](../frontend/README.md#contratos-do-13c)

O aceite da interface exige qualidade visual profissional, identidade conforme o manual oficial do LEX, navegação intuitiva, heurísticas de usabilidade, operação por teclado, foco visível, feedback e prevenção de erros. WCAG 2.2 AA orienta a verificação de acessibilidade. A conformidade depende de avaliação da interface integrada. O produto entregue usa a API real, preserva precisão monetária e dispensa dados simulados. [Identidade visual](identidade-visual.md) · [Manual oficial](Manual_Identidade_Visual_LEX.pdf)
