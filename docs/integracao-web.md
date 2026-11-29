# LEX — Preparação da integração web

Planejamento iniciado no 6D, com as rotas de autenticação do 10B e os serviços de consulta do 10C. A entrega acadêmica continua prevista para 30/11/2026.

## Estrutura atual

| Área | Verificado no repositório e no terminal |
| --- | --- |
| Backend | Java 21 e Spring Boot 4.1.2 no `pom.xml`, com starters MVC, Thymeleaf, Validation, JPA e Flyway, driver PostgreSQL e Maven Wrapper. |
| Camada web | Seis rotas de autenticação implementadas. Páginas, recursos estáticos e controllers contábeis permanecem planejados. |
| Identidade e empresa | Spring Security 7.1.2 autentica por e-mail e senha e mantém a sessão no servidor. Os serviços do 10A gerenciam empresas, calendário e consulta ao plano. A titularidade é validada no serviço pela identidade autenticada. |
| Contabilidade | Serviços de plano, lançamentos, estorno, abertura, cinco relatórios e fechamento estão disponíveis. `ConsultaContabil` valida o contexto para consultas. Há records de abertura, relatórios e fechamento. Alguns comandos retornam entidades e precisarão de DTOs de saída na camada web. |
| Auditoria | Os serviços do 10C consultam os eventos persistidos por empresa ou por usuário. Os endpoints estão planejados para a integração HTTP. |
| Perfis | `application.yaml` usa `DB_URL`, `DB_USERNAME` e `DB_PASSWORD`. O perfil de teste exige `TEST_DB_URL`, `TEST_DB_USERNAME` e `TEST_DB_PASSWORD`. O perfil `local` permite cookie de sessão em HTTP para desenvolvimento. Flyway ativo, Hibernate em `validate` e `open-in-view: false`. Schema validado na V15. |
| Ferramentas | Java 21.0.10, Node 24.22.1 e npm 11.19.1 acessíveis, com Node e npm fornecidos pelo ambiente da IDE. Clientes Docker e Compose encontrados. Não foi verificada a disponibilidade do daemon nem de um ambiente externo. |
| Implantação | Nenhum Dockerfile, Compose, pipeline ou manifesto de hospedagem versionado foi encontrado. O JAR executável do Spring Boot e o PostgreSQL são a base reaproveitável. |

A suíte integral do 10C aprovou 237 testes em PostgreSQL 18.4, com schema V15. O próximo incremento é o 11A, API HTTP. [Andamento](andamento.md).

## Arquitetura preferencial do Plano B

**Spring MVC e Thymeleaf para a contingência, com API REST e páginas sob a mesma origem HTTPS.** Renderizar navegação, formulários e tabelas no servidor. Usar JavaScript pontual para adicionar partidas, atualizar totais visíveis ou buscar dados pela API de mesma origem, mantendo cálculo e validação definitivos no servidor. Controllers de página e REST devem chamar os mesmos serviços de aplicação. A renderização de página pode chamar os serviços diretamente. O Spring Boot já oferece suporte aos templates e recursos estáticos no classpath. [Referência do Spring Boot](https://docs.spring.io/spring-boot/reference/web/servlet.html).

| Critério | MVC e Thymeleaf | React + TypeScript |
| --- | --- | --- |
| Prazo e integração | Aproveita as dependências existentes. Um build e formulários server-side simplificam o primeiro fluxo integrado. | Node está disponível, mas seria preciso criar o projeto, build, roteamento, clientes HTTP, formulários, tratamento de sessão e integração dos artefatos. |
| Manutenção | Adequado aos fluxos com formulários e relatórios. Mantém regras no Java e requer pouco código no navegador. | Tipagem e componentes favorecem interações complexas. Requer manter dependências e sincronizar tipos com o contrato HTTP. |
| Sessão | Sessão no servidor, CSRF em formulários e em requisições JavaScript. | Pode compartilhar a mesma sessão e origem se o build estático for servido pelo Spring ou por proxy. Exige tratar token CSRF, renovação de sessão e navegação no cliente. |
| Acessibilidade | HTML semântico e navegação de página oferecem uma base simples para teclado, foco e mensagens de erro. | Também suporta HTML semântico. Estados assíncronos, foco e transições de rota precisam de atenção explícita. |
| Implantação | Código Java, templates e recursos em um único JAR. | Uma origem continua possível, mas é necessário empacotar o build estático, definir o fallback de rotas e preservar a distinção entre rotas da interface e da API. |

O colaborador pode desenvolver o Plano A em paralelo ao backend. O Plano B é a contingência do desenvolvedor principal e só começa após a conclusão e validação integral do backend. Sua preferência é HTML5, CSS3 e JavaScript com Thymeleaf e Spring MVC. Ambos compartilham backend, contratos HTTP, regras contábeis e identidade oficial. A escolha ocorre antes da estabilização final por funcionamento, cobertura, acessibilidade e prontidão para implantação. [Guia frontend](guia-frontend.md).

## Contratos HTTP implementados e planejados

- Prefixo comum `/api/v1`. Na tabela, `{E}` expande para `/empresas/{e}`, `{X}` para `{E}/exercicios/{x}` e `{L}` para `{E}/lancamentos/{l}`. Os identificadores `e`, `x`, `p`, `l` e `s` são UUIDs de empresa, exercício, período ou partida conforme a rota, lançamento e estorno. `?` indica parâmetro opcional. GET sem código indicado retorna 200.
- **T** exige sessão ativa e titularidade. **A** acrescenta empresa ativa e não arquivada. Toda referência de exercício, período, plano, conta, lançamento e partida deve ser validada no escopo autorizado. A edição e o arquivamento exigem autorização no serviço. A seleção de empresa na tela só define o contexto de navegação.
- **Implementado** identifica as seis rotas HTTP do 10B. As demais estão planejadas. Nelas, **Disponível** indica que o serviço de aplicação existe, e **Pendente** indica trabalho previsto no backend além da camada HTTP.
- Erros comuns incluem 400 para JSON ou parâmetros malformados, 401 para sessão ausente, 403 para CSRF inválido ou política de acesso e 404 para recurso fora do escopo, com a mesma resposta de recurso inexistente. Usar 409 para conflito de estado e 422 para entrada bem formada que viola regra de domínio. A tabela detalha os erros de cada operação.
- Propor `application/problem+json` com `status`, `title`, `code`, `detail` seguro e `fieldErrors` quando aplicável. A camada HTTP deve classificar erros de domínio de forma estável. Exceções inesperadas retornam mensagem genérica e identificador de correlação, sem stack traces, SQL, credenciais ou dados de outra empresa.
- Usar UUID em string, datas contábeis ISO `YYYY-MM-DD`, instantes ISO com offset e valores monetários como strings decimais. Preservar `BigDecimal` no servidor e evitar cálculos monetários com `Number` no navegador. Paginar listagens com limites e ordenação estável. Criações retornam 201 e `Location` quando houver URL canônica de detalhe. Os DTOs de relatórios e abertura existentes servem como base, com adaptação explícita de tipos e campos para HTTP.

| Método | Rota | Serviço ou adaptação | Parâmetros e entrada | Saída | Autorização | Erros relevantes | Serviço |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GET | `/auth/csrf` | Token CSRF do Spring Security | — | `token`, `headerName` | Público, vinculado à sessão | 429 | Implementado |
| POST | `/auth/cadastro` | `UsuarioService.cadastrar` | JSON com `nome`, `email`, `senha` | Identidade, 201 | Público, CSRF | 400, 403, 409, 413, 422, 429 | Implementado |
| POST | `/auth/login` | Spring Security | JSON com `email`, `senha` | Identidade, 200 | Público, CSRF | 400, 401, 403, 413, 429 | Implementado |
| GET | `/auth/me` | `IdentidadeAutenticada.atual()` | — | Identidade, 200 | Sessão ativa | 401 | Implementado |
| POST | `/auth/logout` | Logout do Spring Security | — | 204 | Sessão, CSRF | 401, 403, 413, 429 | Implementado |
| POST | `/auth/senha` | `UsuarioService.alterarSenha` | JSON com `senhaAtual`, `novaSenha` | 204, exige novo login | Sessão, CSRF | 400, 401, 403, 413, 422, 429 | Implementado |
| GET | `/empresas` | `EmpresaService.listar` | página, tamanho | Página de EmpresaDto | Sessão, somente empresas do principal | 400 | Disponível |
| POST | `/empresas` | `EmpresaService.cadastrar` | corpo EmpresaEntrada e início da escrituração | EmpresaDto, 201 | Titular deriva do principal | 409 CNPJ, 422 dados | Disponível |
| GET | `/empresas/{e}` | `EmpresaService.consultar` | e | EmpresaDto | T | 404 | Disponível |
| PATCH | `/empresas/{e}` | `EmpresaService.atualizar` | e, corpo EmpresaEdicao | EmpresaDto | A | 409 CNPJ, 422 dados | Disponível |
| POST | `/empresas/{e}/arquivamento` | `EmpresaService.arquivar` | e, corpo ArquivamentoEntrada | EmpresaDto | A | 409 estado, 422 motivo | Disponível |
| GET | `{E}/plano-contas` | Consulta autorizada do plano a criar, com ContaContabilRepository | e | PlanoDto | A | 404 plano | Pendente |
| POST | `{E}/plano-contas` | PlanoContasService.provisionar | e | PlanoDto, 201 | A | 409 plano existente ou modelo indisponível | Disponível |
| GET | `{E}/exercicios` | Consulta autorizada a criar | e, página, tamanho | Página de ExercicioDto | A | 400 | Pendente |
| POST | `{E}/exercicios` | Cadastro de exercício a criar | e, corpo ExercicioEntrada | ExercicioDto, 201 | A | 409 ano duplicado, 422 calendário | Pendente |
| GET | `{X}/periodos` | Consulta autorizada a criar, com PeriodoContabilRepository | e, x | lista de PeriodoDto | A, exercício da empresa | 404 exercício | Pendente |
| POST | `{X}/periodos` | Cadastro de período a criar | e, x, corpo PeriodoEntrada | PeriodoDto, 201 | A, exercício da empresa | 409 encerrado ou mês duplicado, 422 calendário | Pendente |
| POST | `{E}/lancamentos` | LancamentoContabilService.criarRascunho | e, corpo RascunhoEntrada | LancamentoDto, 201 | A, exercício e período da empresa | 404 vínculos, 409 encerrado, 422 data ou histórico | Disponível |
| GET | `{E}/lancamentos` | Consulta paginada autorizada a criar | e, exercicioId, periodoId?, status?, inicio?, fim?, página, tamanho | Página de LancamentoResumo | A, filtros no escopo | 404 vínculos, 422 intervalo | Pendente |
| GET | `{L}` | Consulta autorizada a criar, com LancamentoContabilRepository e PartidaContabilRepository | e, l | LancamentoDto com partidas | A, lançamento da empresa | 404 lançamento | Pendente |
| POST | `{L}/partidas` | LancamentoContabilService.adicionarPartida | e, l, corpo PartidaEntrada | PartidaDto, 201 | A, rascunho e conta do plano | 404 IDs, 409 estado, 422 conta ou valor | Disponível |
| DELETE | `{L}/partidas/{p}` | LancamentoContabilService.removerPartida | e, l, p | 204 | A, partida do lançamento | 404 vínculo, 409 estado | Disponível |
| POST | `{L}/confirmacao` | LancamentoContabilService.confirmarLancamento | e, l | LancamentoDto, 200 | A, lançamento da empresa | 404 lançamento, 409 estado, calendário ou continuidade, 422 partidas ou limite temporal | Disponível |
| DELETE | `{L}` | Cancelamento de rascunho manual a criar, com auditoria na mesma transação | e, l | 204 | A, somente rascunho manual da empresa | 404 lançamento, 409 estado ou origem | Pendente |
| POST | `{L}/estornos` | LancamentoContabilService.criarRascunhoEstorno | e, l original, corpo EstornoEntrada | LancamentoDto, 201 | A, original e destino da empresa | 404 vínculos, 409 reserva ou estado, 422 data | Disponível |
| POST | `{E}/estornos/{s}/confirmacao` | LancamentoContabilService.confirmarEstorno | e, s | LancamentoDto, 200 | A, estorno e original da empresa | 404 vínculos, 409 estado ou continuidade, 422 data ou divergência das partidas | Disponível |
| DELETE | `{E}/estornos/{s}` | LancamentoContabilService.cancelarRascunhoEstorno | e, s | 204 | A, estorno da empresa | 404 estorno, 409 estado | Disponível |
| POST | `{X}/saldos-iniciais` | LancamentoContabilService.registrarSaldosIniciais | e, x, corpo AberturaEntrada | AberturaConfirmada, 201 | A, exercício e contas do plano | 404 vínculos, 409 exercício ou abertura existente, 422 valores ou equilíbrio | Disponível |
| GET | `{X}/relatorios/diario` | LivroDiarioService.emitir | e, x, inicio, fim | LivroDiario | T, exercício da empresa | 404 exercício, 422 intervalo | Disponível |
| GET | `{X}/relatorios/razao` | LivroRazaoService.emitir ou emitirIntegral | e, x, contaId?, inicio, fim | LivroRazao ou LivroRazaoIntegral | T, exercício e conta no escopo | 404 vínculos, 422 intervalo ou conta sintética | Disponível |
| GET | `{X}/relatorios/balancete` | BalanceteService.emitir | e, x, inicio, fim | Balancete | T, exercício da empresa | 404 exercício, 409 hierarquia, 422 intervalo | Disponível |
| GET | `{X}/relatorios/bp` | BalancoPatrimonialService.emitir | e, x, dataBase | BalancoPatrimonial | T, exercício da empresa | 404 exercício, 409 classificação, 422 data | Disponível |
| GET | `{X}/relatorios/dre` | DreService.emitir | e, x, inicio, fim | Dre | T, exercício da empresa | 404 exercício, 409 classificação, 422 intervalo | Disponível |
| POST | `{X}/periodos/{p}/encerramento` | FechamentoContabilService.encerrarPeriodo | e, x, p | PeriodoEncerrado, 200 | A, período do exercício | 404 vínculos, 409 ordem, rascunhos, dezembro ou estado | Disponível |
| POST | `{X}/encerramento` | FechamentoContabilService.encerrarExercicio, inclui o transporte | e, x | ExercicioEncerrado, 200 | A, origem e sucessor da empresa | 404 exercício, 409 pendências, destino ou estado, 422 classificação ou conta inativa | Disponível |
| GET | `{X}/continuidade` | Projeção de vínculo e lançamentos técnicos a criar | e, x de origem | ContinuidadeDto | A, origem e sucessor da empresa | 404 exercício ou continuidade | Pendente |
| GET | `{E}/auditoria` | AuditoriaConsultaService.consultarEmpresa | e, inicio?, fim?, acao?, entidade?, entidadeId?, pagina?, tamanho? | EventoAuditoria.Pagina | T, eventos da empresa | 400 filtros, 422 intervalo | Disponível |
| GET | `/auditoria/pessoal` | AuditoriaConsultaService.consultarHistoricoPessoal | empresaId?, inicio?, fim?, acao?, entidade?, entidadeId?, pagina?, tamanho? | EventoAuditoria.Pagina | Sessão ativa, eventos do próprio usuário no escopo autorizado | 400 filtros, 422 intervalo | Disponível |
| GET | `{X}/relatorios/{tipo}/pdf` | Exportador a criar, usando os serviços de relatórios | e, x, tipo, filtros conforme relatório | application/pdf, 200 | Mesmo escopo do relatório | 404 tipo ou recurso, 409 dados ou PDF integral indisponível, 422 filtros | Pendente |

### DTOs de entrada e saída

| Contrato | Campos preliminares |
| --- | --- |
| Identidade, cadastro e CSRF | Cadastro e login retornam `usuarioId`, `nome` e `email`. `GET /auth/me` lê os mesmos campos da sessão. A resposta de CSRF contém `token` e `headerName`. |
| `EmpresaEntrada`, `EmpresaEdicao`, `ArquivamentoEntrada`, `EmpresaDto` | Cadastro com `razaoSocial`, `nomeFantasia?`, `cnpj?`. Edição parcial dos mesmos campos. Arquivamento com `motivo`. Saída com os dados da empresa, `id`, `ativa` e `arquivadaEm?`. |
| `PlanoDto` | ID, versão do modelo e contas com ID, pai, código, nome, tipo, natureza, grupo, estado e classificações, quando aplicáveis. |
| `ExercicioEntrada`, `PeriodoEntrada` | Ano do exercício ou mês do período. O servidor deriva as datas do calendário civil adotado na V4. |
| `ExercicioDto`, `PeriodoDto` | ID, ano, mês quando aplicável, datas inicial e final, status e `exercicioOrigemId?` para exercício. O servidor define status e vínculo. |
| `RascunhoEntrada`, `PartidaEntrada` | Rascunho com `exercicioId`, `periodoId`, `data` e `historico`. Partida com `contaId`, `tipo`, `valor` e `historico?`. |
| `LancamentoResumo`, `LancamentoDto`, `PartidaDto` | Cabeçalho com ID, exercício, período, data, número quando confirmado, origem, status, histórico e ID do original se for estorno. O detalhe acrescenta as partidas com ID, conta, tipo, valor e histórico. |
| `EstornoEntrada`, `AberturaEntrada` | Estorno com `exercicioDestinoId`, `periodoDestinoId`, `data` e `historico`. Abertura com `periodoId`, `data`, `historico` e `saldos[]` com conta, tipo e valor. Adaptar para `AberturaContabil` no servidor, usando o principal e os IDs da rota. |
| `ContinuidadeDto` | Continuidade com exercícios de origem e destino, data e referências técnicas opcionais. |
| `EventoAuditoria.Pagina` | Página, tamanho, próxima página e eventos. Cada evento traz ID, ação, entidade, referência, autor quando identificado, empresa quando aplicável e instante. Os detalhes anteriores e novos contêm somente os campos permitidos da gravação original. |
| `LivroRazaoIntegral` | Empresa, exercício, intervalo e lista de livros por conta, com saldo anterior, movimentos, totais e saldo final já apurados. |
| Relatórios | Reutilizar os records contábeis como base dos DTOs HTTP. Preservar referência e ordem das partidas, saldos assinados, indicadores de equilíbrio e ressalva da migração na DRE. |

O encerramento anual inclui a continuidade na mesma operação. A rota GET é somente consulta do vínculo e referências, inclusive quando o saldo zero dispensou lançamento de abertura. A API não aceitará comandos independentes de transporte ou alteração direta de estado.

Na rota planejada do Razão, `contaId` seleciona a emissão individual. Sem esse filtro, o controller pode aproveitar `emitirIntegral`, que agrupa saldos anteriores e movimentos em `REPEATABLE READ` e inclui contas analíticas inativas com histórico. A futura exportação pode consumir os saldos já apurados. O histórico completo de lançamentos ainda depende de consulta própria, e os PDFs permanecem planejados.

Para os endpoints de auditoria, use instantes com offset e limites inclusivos. Os filtros de ação e entidade usam os valores persistidos. `pagina` começa em zero, `tamanho` tem padrão 50 e máximo 100 e `temProxima` indica continuação. A ordenação é por instante e UUID decrescentes. A projeção preserva referências e seleciona detalhes por chave e tipo. Textos livres, dados cadastrais sensíveis e eventos anônimos de autenticação ficam fora da resposta.

Diário, Razão, Balancete, BP, DRE e auditoria podem ser consultados pelo titular ativo de empresa arquivada. As escritas continuam exigindo empresa ativa. Consultas operacionais de estoque e patrimônio mantêm a autorização anterior.

Reservar espaços de navegação para estoque, ativos e depreciação. Definir as rotas e DTOs operacionais após validar as regras desses módulos e sua contabilização.

## Autenticação, sessão e autorização

- Antes do primeiro POST de autenticação, obtenha o token em `GET /api/v1/auth/csrf`. Envie-o no cabeçalho indicado por `headerName`, com o cookie da mesma sessão. Após o cadastro, faça login em uma chamada separada. Após login, logout ou troca de senha, obtenha um novo token antes do próximo POST. Logout e troca de senha encerram a sessão corrente. Trate `401` de `/auth/me` como ausência de sessão válida. [Referência de CSRF do Spring Security](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html).
- O cookie `LEXSESSION` é `HttpOnly`, `Secure` por padrão e `SameSite=Lax`. A sessão expira após 30 minutos de inatividade e é rastreada somente por cookie. O login rotaciona o identificador. Requisições autenticadas revalidam atividade e versão da credencial. Após troca de senha, outras sessões são rejeitadas no próximo uso.
- O e-mail é normalizado e a V1 garante unicidade. Senhas novas aceitam de 15 a 128 caracteres Unicode, preservam espaços e usam PBKDF2-HMAC-SHA256 com 600 mil iterações e salt de 16 bytes. O bcrypt legado aceita custos de 4 a 14 e até 72 bytes de entrada. Formatos incompatíveis recebem o mesmo `401` de credenciais inválidas e usuários inativos. O cadastro com e-mail duplicado retorna `409`.
- Controllers futuros devem obter `usuarioId` de `IdentidadeAutenticada.atual()` e delegar a validação de titularidade aos serviços. A cadeia atual nega rotas por padrão. A integração deve autorizar explicitamente as páginas públicas, os estáticos necessários e os endpoints contábeis autenticados. Use a mesma origem para frontend e API.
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
| Plano, calendário e abertura | Exibir hierarquia e contas analíticas, provisionar plano padrão, listar e cadastrar exercícios e períodos, informar saldos iniciais com débitos, créditos e confirmação explícita. |
| Lançamentos e partidas | Listar por exercício, período e status. Criar rascunho, editar partidas, conferir totais e confirmar. Exibir a ação de cancelar rascunho manual quando o serviço auditável estiver disponível. |
| Estornos | Selecionar original, data e destino, revisar as partidas invertidas e confirmar ou cancelar o rascunho de estorno. |
| Livros e demonstrações | Formulários de recorte, tabelas com cabeçalhos, totais, saldos e indicadores. Mostrar ressalva de migração na DRE e oferecer PDF quando habilitado. |
| Estoque, ativos e depreciação | Reservar as entradas para cadastro e movimentos de estoque, controle patrimonial de ativos e apropriação de depreciação. A experiência será detalhada com os módulos. |
| Fechamento e continuidade | Mostrar estados e pendências, pedir confirmação explícita do fechamento mensal ou anual e apresentar referências dos lançamentos e exercício sucessor. |
| Histórico de operações | Filtrar auditoria por período, ação e entidade. Disponibilizar o PDF do histórico de lançamentos na área de lançamentos ou relatórios. |

Usar rótulos em português brasileiro, navegação por teclado, foco visível, mensagens associadas a campos e tabelas semânticas com cabeçalhos. Identificar situação e natureza do saldo em texto, inclusive quando houver cor. Mostrar valores em formato brasileiro sem alterar o valor enviado ao servidor. Validar o fluxo com o perfil dos alunos do técnico em administração. Aplicar a identidade oficial e tratar os tokens adicionais como propostas de implementação. [Identidade visual](identidade-visual.md) · [Manual oficial](Manual_Identidade_Visual_LEX.pdf).

## Implantação e demonstração

1. Após a implementação da web, validar o mesmo conteúdo com `.\scripts\test.ps1`, que verifica o destino `lex_test`. Em seguida, empacotar com `.\mvnw.cmd -DskipTests package`, mantendo a execução da suíte no script seguro. Templates e estáticos entram no JAR. A configuração recomendada prescinde de um build Node. Se for escolhido React, gerar o build estático em etapa separada e servir o resultado pelo Spring ou pelo mesmo proxy de HTTPS.
2. Configurar banco PostgreSQL exclusivo para demonstração, persistente e separado de desenvolvimento e testes. Configurar explicitamente `DB_URL`, `DB_USERNAME` e `DB_PASSWORD`, para evitar o fallback local. Desabilitar logs SQL desnecessários no perfil de demonstração. A linha de base validada é PostgreSQL 18.4, schema V15.
3. Aplicar e validar V1–V15 no primeiro provisionamento ou atualizar a partir da versão existente. Preservar checksums das migrations aplicadas e manter backup antes do upgrade. Definir credenciais e privilégios das roles no ambiente aprovado.
4. Publicar em origem única HTTPS com banco e backend em rede privada. Usar a configuração padrão de cookie `Secure` e reservar o perfil `local` ao desenvolvimento HTTP. O padrão ignora cabeçalhos encaminhados. Se a hospedagem exigir recuperar o IP original, permitir acesso ao backend somente pelos proxies autorizados, remover no proxy os cabeçalhos encaminhados enviados pelo cliente e inserir os valores confiáveis. Configurar o Tomcat para confiar somente nos proxies efetivos da topologia. Alunos atrás de um mesmo NAT continuam compartilhando IP, mesmo com o proxy configurado corretamente. Aferir o uso simultâneo da turma no ambiente escolhido, considerando CPU, cotas, timeouts e respostas `429`. [Spring Boot — proxy](https://docs.spring.io/spring-boot/4.1/how-to/webserver.html) · [Tomcat — Remote IP Valve](https://tomcat.apache.org/tomcat-11.0-doc/config/valve.html#Remote_IP_Valve).
5. Validar também um ambiente local com Java e PostgreSQL como contingência para o ensaio. Docker e Compose são opções de empacotamento a verificar na implantação. A entrega ainda depende de link acessível e manual. [Requisitos acadêmicos](requisitos-academicos.md).

## Ordem recomendada e dependências

| Data | Sequência proposta |
| --- | --- |
| 27/11 | Iniciar pelo incremento 7A de estoque PEPS, previsto para ser antecipado na janela de trabalho até as 02h00. Ativos e depreciação seguem na etapa operacional. Assim que o fluxo básico estiver disponível, preparar autenticação, escopo por empresa, DTOs de transporte e erros. O Plano A pode preparar navegação e o fluxo de lançamento em paralelo. |
| 28/11 | Integrar login, empresa, plano, calendário, abertura, rascunhos, partidas e confirmação. Em seguida integrar estorno, relatórios, fechamento, telas operacionais, histórico e PDFs. Preparar implantação inicial e validar o fluxo ponta a ponta no ambiente de demonstração. |

Priorizar um fluxo testável do login à consulta da escrituração. Em 29/11, o cronograma reserva estabilização, implantação definitiva, manual e ensaio. [Decisões e cronograma](decisoes-e-cronograma.md).

Dependem de decisão a arquitetura do Plano A, a seleção da versão definitiva, o ambiente e a origem pública do link, a forma de provisionar usuários de demonstração e o mecanismo de geração de PDFs. A integração HTTP deve usar os serviços de consulta do 10C. O cancelamento auditável de rascunho manual e a consulta paginada de lançamentos continuam pendentes. A ressalva sobre o formato acadêmico da DRE permanece registrada. [Andamento](andamento.md).
