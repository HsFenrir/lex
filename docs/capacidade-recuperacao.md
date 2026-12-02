# 14C — Capacidade, recuperação e persistência

O ensaio usa o JAR aprovado no 14A, PostgreSQL 18 e uma JVM. A carga principal fica na homologação local `http://127.0.0.1:18082` com PostgreSQL em `127.0.0.1:55482`. Produção e Funnel ficam desligados durante a carga. O ensaio HTTPS opcional se limita a um usuário. O gerador e a aplicação compartilham o computador quando executados pelo procedimento abaixo. Separe os resultados locais dos resultados HTTPS.

## Execução e critérios

1. Confira `git rev-parse HEAD`, hashes, portas, RAM, disco e `tailscale funnel status`. Inicie somente a homologação com `./scripts/setup-homolog.ps1 -Start` e `./scripts/start-homolog.ps1`. Preserve as configurações de JVM, pool, segurança e limites.
2. Em outro PowerShell, execute `./scripts/preflight-homolog.ps1 -Atestar`. Digite a senha de `lex_homolog_app` no prompt protegido. A verificação cruza os listeners, o PID e início dos processos, o hash do JAR, as conexões TCP da JVM, o usuário e banco de suas conexões em `pg_stat_activity` e a V15 no Flyway. O arquivo ignorado em `target` registra somente a identidade dos processos. Repita a atestação após reinício.
3. Execute `node scripts/capacidade-14c.mjs`. O gerador usa Node 24, sessões HTTP independentes com os cookies emitidos pelo servidor e o CSRF renovado após login. Os cookies Secure são enviados manualmente somente ao loopback fixo no ensaio HTTP. O comportamento do navegador com Secure é evidência da validação HTTPS do 14B.
4. Para um baseline HTTPS, obtenha autorização para publicar somente 18082, execute `./scripts/preflight-homolog.ps1 -Atestar -Https` e rode `node scripts/capacidade-14c.mjs --https`. A verificação exige uma única rota publicada para 18082 e é repetida antes das mutações. Encerre a publicação de teste antes da carga local.

O gerador cria contas e empresas fictícias com marca `LEX-14C-...`. Roda baseline, cadastro e login independentes de 30 usuários, consultas em níveis 5, 10, 20 e 30, dez escrituras concorrentes, duas na mesma empresa, cinco PDFs e cinco minutos de uso misto. Confirma os UUIDs, a numeração, os valores de cada partida e a concordância entre Diário, Razão, Balancete, BP e auditoria. O ensaio não cria operações auxiliares de estoque ou patrimônio. Esses módulos têm a evidência funcional do 14B, separada da medição de capacidade.

Metas propostas para uso acadêmico: p95 de 1 s para consultas, 2 s para a operação completa de escrituração e 5 s para PDF. Para a chegada simultânea, avaliar se todos os 30 usuários cadastram e autenticam em até 120 s em cada fase. São metas de experiência, sujeitas à análise das medições. O gerador registra cada 429, valida `Retry-After` e espaça novas tentativas de cadastro/login somente após essa rejeição explícita. Uma escrita com resultado incerto exige revisão dos registros.

Consulte `target/LEX-14C-*.json` localmente. O relatório registra picos de requisições em voo por fase, latências HTTP p50/p95/p99, média, máximo, throughput, códigos, erros, operações concluídas e recuperação após 429. A escrituração inclui p95 da operação completa. A amostragem a cada 20 s coleta CPU, RAM, memória da JVM, uso de memória virtual e do arquivo de paginação, processos e conexões PostgreSQL, e disco. Os contadores de desempenho WMI estavam indisponíveis no host, portanto o arquivo de paginação é observado por ocupação, sem taxa de páginas por segundo. A CPU dos processos é calculada pela diferença entre amostras e não inclui trabalho de processos PostgreSQL que não existiam em ambas. Contagem de sockets indica uso do pool, sem medir seu tempo de espera. O gerador para novas chamadas sob RAM livre menor que 256 MiB, uso virtual de 95%, falha da coleta ou HTTP 5xx. Guarde o JSON fora do staging.

## Restauração isolada

Para a rodada de 01/12/2026, a autorização cobre unicamente o cluster e as duas bases de recuperação descritos abaixo. Antes de parar a homologação, execute a pré-verificação local e capture seu dump com o `pg_dump` indicado abaixo e senha protegida pelo prompt. Preserve o relatório local `target/LEX-14C-38fd4038-f22.json` como referência de valores. Depois de encerrar a homologação e conferir as portas, pode executar o provisionamento e as duas restaurações com:

```powershell
.\scripts\recuperar-14c.ps1 -DumpRepresentativo (Join-Path $env:LOCALAPPDATA 'LEX/backups-prod/lex_homolog_representativa_14c.dump')
```

O script recusa diretórios e bases existentes, aplica ACL restrita, confirma a identidade antes de cada restauração e usa as opções de recuperação abaixo. Confere V15, FKs, os 64 lançamentos, partidas e valores de 11 empresas contra a referência do ensaio e 64 eventos de confirmação. A prova funcional é uma consulta SQL com `lex_restore_app`, um papel com leitura da base representativa e sem acesso à base inicial ou privilégio de inserir lançamentos. A autenticação web da cópia restaurada é uma verificação separada. O resumo sem credenciais fica em `target/recuperacao-14c.json` após sucesso. Se houver falha, preserve o destino para diagnóstico.

Mediante autorização, use PowerShell no host local. Os comandos abaixo pressupõem uma pasta nova com ACL restrita ao operador, administradores e sistema. Pare diante de erro nativo ou identidade divergente. O binário deve ser da versão 18. Nunca use o serviço da porta 5432, nem os clusters de produção ou homologação como destino. Use um cluster novo na porta 55484:

```powershell
$pg = Join-Path $env:ProgramFiles 'PostgreSQL\18\bin'
$rest = Join-Path $env:LOCALAPPDATA 'LEX\postgres-restore-14c'
if ((Test-Path -LiteralPath $rest) -or
    (Get-NetTCPConnection -State Listen | Where-Object LocalPort -EQ 55484)) {
    throw 'Inspecione o destino existente antes de prosseguir.'
}
& "$pg/initdb.exe" -D $rest -U lex_restore_admin -A scram-sha-256 -W -E UTF8
if ($LASTEXITCODE) { throw 'initdb falhou' }
# Confira a ACL do diretorio criado antes de iniciar.
& "$pg/pg_ctl.exe" -D $rest -l "$rest/server.log" -o '-h 127.0.0.1 -p 55484 -c cluster_name=lex_restore_14c' -w start
if ($LASTEXITCODE) { throw 'pg_ctl falhou' }
& "$pg/psql.exe" -X -W -h 127.0.0.1 -p 55484 -U lex_restore_admin -d postgres -v ON_ERROR_STOP=1
```

No `psql`, confira `current_database()`, `session_user`, `inet_server_addr()`, `inet_server_port()`, `current_setting('cluster_name')` e `current_setting('data_directory')`. Exija `postgres`, `lex_restore_admin`, loopback, 55484, `lex_restore_14c` e o diretório esperado. Confirme a ausência das bases de destino e dos nomes `lex_prod`, `lex_homolog`, `lex_dev`, `lex_test`. Crie as bases com `CREATE DATABASE lex_restore_inicial_14c TEMPLATE template0;` e `CREATE DATABASE lex_restore_representativa_14c TEMPLATE template0;`. Antes de restaurar, reconecte à base escolhida, confirme a identidade e o schema `public` vazio. Para o dump inicial, confira SHA-256 `19DD7E90136EBA87D1EA917B6B6FB01A910B10A5F1BF62F7CFBEB008A35E971F` e execute:

```powershell
$dump = Join-Path $env:LOCALAPPDATA 'LEX\backups-prod\lex_prod_20261201_003336_1aad0fad3059441b9cbe0c48c9389685.dump'
if ((Get-FileHash -LiteralPath $dump).Hash -cne '19DD7E90136EBA87D1EA917B6B6FB01A910B10A5F1BF62F7CFBEB008A35E971F') {
    throw 'Hash do backup inicial divergente.'
}
$marco = Get-Date
& "$pg/pg_restore.exe" -h 127.0.0.1 -p 55484 -U lex_restore_admin -W -d lex_restore_inicial_14c --exit-on-error --no-owner --no-privileges $dump
if ($LASTEXITCODE) { throw 'Restauracao incompleta. Preserve o destino para diagnostico.' }
(Get-Date) - $marco
```

Para a segunda restauração, confirme primeiro a identidade da homologação e espere terminar a carga. Capture os UUIDs e os valores esperados do relatório do ensaio. Use `pg_dump -h 127.0.0.1 -p 55482 -U lex_homolog_app -W -d lex_homolog -Fc --file <arquivo-novo-fora-do-repositório>`, com destino restrito e exclusivo. Confirme o hash e o índice com `pg_restore --list`. Use o mesmo comando de restauração de 55484 com a base `lex_restore_representativa_14c` e o novo dump. Registre duração de cada recuperação, erros, versões Flyway, FKs, contagens, identificação e valores dos lançamentos do ensaio. Compare os valores e identificadores do Diário, Razão e auditoria com o relatório anterior. Se for necessária a prova funcional por JVM, encerre a homologação antes e use o perfil `prod` com porta web separada, credenciais próprias autorizadas e destino restaurado verificado. O dump lógico não contém credenciais de conexão, papéis globais nem configuração do host.

O uso de `--no-owner` e `--no-privileges` faz com que os objetos restaurados pertençam ao usuário de restauração e que os grants da origem sejam reaplicados apenas por decisão explícita. Para recuperar a aplicação inteira, recrie papéis, autenticação SCRAM, regras de conexão, ACL do diretório e configuração externa do JAR. O dump não reconstitui esses componentes.

O operador define um meio físico independente já criptografado e com acesso restrito. Copie o dump e o verificador para esse meio sem sobrescrever arquivos, confira novamente SHA-256 e proteja separadamente a chave de recuperação. Até essa verificação há apenas a cópia local. A consulta ao índice do dump inicial confirma formato e origem, sem provar recuperação.

## Persistência e preparação para a avaliação

Após a carga, guarde localmente os identificadores e os valores contábeis do relatório. Encerre na ordem Funnel, JVM e PostgreSQL, cada qual pelo procedimento dedicado no README. Se o cluster de recuperação ainda estiver ativo, pare somente esse cluster antes de reiniciar a homologação.

```powershell
$ctl = Join-Path $env:ProgramFiles 'PostgreSQL/18/bin/pg_ctl.exe'
& $ctl -D (Join-Path $env:LOCALAPPDATA 'LEX/postgres-restore-14c') -m fast -w stop
.\scripts\setup-homolog.ps1 -Start
.\scripts\start-homolog.ps1
# Em outro terminal, com o Funnel desligado:
.\scripts\verificar-persistencia-14c.ps1
```

O verificador usa transação SQL somente leitura e compara os 64 registros do ensaio pelos UUIDs das empresas e dos lançamentos, numeração, status, histórico, quantidade e totais das partidas, eventos de confirmação e schema V15. O resumo fica em `target/persistencia-14c.json`. Se houver uma conta fictícia anterior disponível, autentique nesse ambiente e consulte empresas, relatórios e auditoria. A renovação de sessão após reiniciar é independente da persistência dos lançamentos. Preserve o PID e os logs diante de avisos do PostgreSQL.

O relatório local de 01/12/2026 às 02h33min36s aprovou a persistência em `lex_homolog` após o reinício. Conferiram V15, 11 empresas, 64 lançamentos, R$ 643,35 por lado e 64 eventos de confirmação, com comparação somente leitura. A autenticação e as navegações no navegador após esse reinício permanecem verificações separadas.

Antes da avaliação, confira espaço, RAM, JAR, cluster alvo, backup recuperável e cópia protegida. Inicie uma única JVM, valide a rota publicada e o acesso em rede externa. Se a recuperação de 429 comprometer a chegada simultânea, organize a entrada em grupos e mantenha o intervalo retornado pelo servidor. A recomendação final para 30 alunos depende dos resultados medidos.

## Evidências da preparação

Em 01/12/2026, os hashes do JAR e do backup inicial conferiram. O índice do dump customizado identificou `lex_prod`, PostgreSQL 18.4 e 192 entradas. O smoke HTTPS retornou 200 na raiz e em `/relatorios`, 401 na API de empresas sem sessão e 404 para um asset inexistente. A configuração Playwright recusou o modo HTTPS antes de listar casos quando a atestação estava ausente.

Uma amostra sem carga planejada registrou 1.385 MiB de RAM livre, 321 MiB residentes e 659 MiB privados na JVM, dois sockets JDBC, 62,79% de uso da memória virtual, 1.746 MiB no arquivo de paginação e cerca de 50,8 GB livres em disco. A amostra verifica o coletor e serve de referência ociosa.

### Baseline autenticado pela origem HTTPS

Após a atestação no terminal, o baseline de um usuário passou na homologação. O ensaio fez 20 requisições em 19,94 s, com uma requisição em voo por vez e vazão observada de 1,00 req/s. Houve 15 respostas 200 e cinco 201, com zero erros, timeouts ou 429. A latência média foi 271,07 ms, p50 de 68,11 ms, p95 de 992,75 ms e p99/máxima de 1.485,60 ms.

O ensaio confirmou a sessão autenticada, criou uma empresa fictícia e confirmou um lançamento de R$ 10,00 em débito e em crédito. Validou o PDF e a concordância dos identificadores e valores no Diário, Razão, Balancete, BP e auditoria. A única escrituração levou 8,64 s de ponta a ponta, incluindo as pré-verificações locais executadas antes de cada escrita HTTPS. Esse tempo mede o procedimento protegido e não permite estimar isoladamente a latência da escrituração. A menor RAM livre nas amostras foi 832 MiB e foi observado um socket JDBC por amostra.

### Ensaio local de capacidade e integridade

Após a atestação local, o Node executou a carga na mesma máquina da JVM, em `lex_homolog` V15 com Funnel desativado e produção desligada. Foram 1.498 requisições no total, sem HTTP 5xx inesperado, erros ou timeouts. As fases usam usuários fictícios e empresas próprias. A planilha resume o resultado medido. O relatório local é `target/LEX-14C-38fd4038-f22.json`.

| Cenário | Sessões / pico em voo | Duração (s) | Requisições / operações | req/s | Latência HTTP média / p50 / p95 / p99 / máxima (ms) | HTTP |
| --- | --- | ---: | --- | ---: | --- | --- |
| Baseline | 1 / 1 | 2,75 | 20 / 4 | 7,26 | 137,51 / 29,57 / 644,46 / 644,53 / 644,53 | 15×200, 5×201 |
| Preparar CSRF | 30 / 30 | 0,08 | 30 / 30 | 376,94 | 47,40 / 45,76 / 70,06 / 74,18 / 74,18 | 30×200 |
| Cadastro | 30 / 30 | 13,02 | 99 / 30 | 7,61 | 428,66 / 26,34 / 1.501,23 / 1.668,81 / 1.668,81 | 30×201, 69×429 |
| Login | 30 / 30 | 13,99 | 164 / 30 | 11,72 | 253,83 / 5,15 / 1.503,30 / 1.589,78 / 1.594,49 | 90×200, 74×429 |
| Consultas 5 | 5 / 5 | 0,04 | 10 / 5 | 234,48 | 18,14 / 11,80 / 31,81 / 31,81 / 31,81 | 10×200 |
| Consultas 10 | 10 / 10 | 0,05 | 20 / 10 | 370,39 | 17,76 / 15,39 / 32,26 / 44,61 / 44,61 | 20×200 |
| Consultas 20 | 20 / 20 | 0,13 | 40 / 20 | 312,47 | 49,51 / 44,55 / 99,02 / 114,05 / 114,05 | 40×200 |
| Consultas 30 | 30 / 30 | 0,21 | 60 / 30 | 291,98 | 83,51 / 98,34 / 133,60 / 165,41 / 165,41 | 60×200 |
| Preparar empresas | 10 / 10 | 2,62 | 40 / 10 | 15,29 | 533,62 / 372,08 / 1.607,89 / 1.672,64 / 1.672,64 | 30×200, 10×201 |
| Escritas em empresas distintas | 10 / 10 | 1,17 | 40 / 10 | 34,29 | 247,13 / 180,39 / 609,68 / 816,56 / 816,56 | 10×200, 30×201 |
| Escritas na mesma empresa | 1 / 2 | 0,12 | 8 / 2 | 66,39 | 28,05 / 25,05 / 44,96 / 44,96 / 44,96 | 2×200, 6×201 |
| PDFs | 5 / 5 | 0,86 | 5 / 5 | 5,82 | 808,89 / 813,00 / 858,99 / 858,99 / 858,99 | 5×200 |
| Uso misto | 30 / 2 | 300,01 | 895 / 742 | 2,98 | 8,37 / 4,70 / 18,23 / 26,58 / 54,33 | 742×200, 153×201 |
| Integridade e isolamento | 11 / 1 | 0,82 | 67 / 11 | 81,25 | 12,24 / 11,76 / 19,19 / 31,00 / 31,00 | 66×200, 1×404 esperado |

Os 30 usuários distintos concluíram cadastro e login. Em cada fase, 26 precisaram recuperar de ao menos um `429`. O `Retry-After` foi validado e respeitado. O maior tempo até concluir, contado desde a primeira tentativa, foi 13,01 s no cadastro e 13,98 s no login. As metas propostas de consulta e PDF foram atingidas, assim como a meta de escrituração completa, com p95 de 1,16 s para as dez escritas em empresas distintas, 120,41 ms para as duas na mesma empresa e 74,22 ms no cenário misto.

A conferência final contou 64 lançamentos distintos em 11 empresas, com R$ 643,35 em débitos e em créditos esperados no conjunto. UUIDs, numeração por empresa, histórico e valores conciliavam com Diário, Razão, Balancete, BP e auditoria. Uma conta externa à empresa recebeu `404`. O escopo foi a escrituração das empresas fictícias criadas nesta rodada.

Em 20 amostras, a menor RAM livre foi 440 MiB, a JVM chegou a aproximadamente 503 MiB residentes e 660 MiB privados, os sockets JDBC variaram de um a cinco e o uso de memória virtual chegou a 65,58%. O arquivo de paginação variou de 1.722 a 1.856 MiB. Pelos deltas de tempo de CPU, a JVM chegou a 48,0% da capacidade dos quatro processadores lógicos e o PostgreSQL a 3,3% nas janelas amostradas. A leitura de CPU total do host retornou zero em todas as amostras e ficou inconclusiva. Cinco sockets atingem a configuração do pool, cuja fila e espera não foram instrumentadas. No recorte consultado do log PostgreSQL não apareceram eventos de erro durante o ensaio.

O ensaio sustenta capacidade local para 30 sessões no perfil observado. O uso misto foi ritmado, com pico de duas requisições em voo. A rajada de 30 foi demonstrada separadamente nas consultas e na autenticação locais. Para a apresentação, mantenha uma JVM, libere memória de outros aplicativos e escalone a entrada em rede compartilhada. O ensaio HTTPS abaixo avaliou outra combinação de operações.

### Resultado das restaurações independentes

O relatório `target/recuperacao-14c.json` confirmou a aprovação das duas restaurações no cluster `lex_restore_14c`, em `127.0.0.1:55484`. Os SHA-256 dos dois dumps conferiram com seus arquivos de verificação. O representativo foi criado em 01/12/2026 às 02h03min47s, em formato customizado do PostgreSQL 18.4, com 386.972 bytes e 192 entradas. Seu SHA-256 é `DF30B3790E99EE9335938F573C40DE4E7CA0EA30AAA325D159CC05731F078D8A`.

| Base | Tempo de `pg_restore` | Flyway | FKs validadas | Lançamentos / partidas / eventos |
| --- | ---: | --- | ---: | ---: |
| `lex_restore_inicial_14c` | 0,58 s | V15 | 47 | 0 / 0 / 0 |
| `lex_restore_representativa_14c` | 0,87 s | V15 | 47 | 103 / 232 / 555 |

Na base representativa, 64 lançamentos de 11 empresas do ensaio conferiram com a referência, com R$ 643,35 em débitos, R$ 643,35 em créditos e 64 eventos de confirmação. A leitura SQL com `lex_restore_app` confirmou o acesso restrito e os registros. A evidência funcional abrange essa leitura. O RTO integral inclui provisionamento, papéis, configuração, inicialização e validação da aplicação, e ainda não foi medido. As bases originais foram preservadas.

O desenvolvedor relatou encerramento gracioso da JVM de homologação, com Hibernate e HikariPool encerrados. O `pg_ctl` informou ausência de `postmaster.pid` ao tentar parar o cluster e as portas estavam livres. A causa permanece indeterminada.

### Plano complementar pela origem HTTPS

Execute somente após aprovação do plano, atestação `-Https` e conferência de que a rota aponta exclusivamente para 18082. A produção permanece desligada. Retenha 30 sessões com credenciais fictícias independentes e autenticação em seis grupos de cinco, separados por pelo menos cinco segundos. Cada sessão faz CSRF inicial, cadastro se necessário, login, renovação do CSRF e `/auth/me`. Com as 30 sessões estabelecidas, faça duas consultas por sessão em três grupos de dez. Pule o cadastro se houver 30 contas de ensaio disponíveis. A meta é **180 requisições sem cadastros ou 210 com cadastros**, mais no máximo 60 novas tentativas por rejeição explícita `429`, com até uma para cadastro e uma para login por sessão. Limite absoluto de **270 requisições**, em até três minutos. O ensaio usa somente consultas após autenticação, sem escritas contábeis, PDFs em rajada ou uso misto de cinco minutos.

Respeite `Retry-After`, mantenha o máximo de dez requisições em voo e interrompa se a identidade ou a rota mudar, houver um 5xx inesperado, timeout, 429 sem `Retry-After` válido, tentativa adicional esgotada, RAM livre abaixo de 512 MiB ou uso de memória virtual de 95%. O comando aprovado é `node scripts/capacidade-14c.mjs --https-30`, com cadastros fictícios novos e sem escritas contábeis. Registre sessões concluídas, latência de consulta, 429, recuperação e recursos. As rajadas e a escrituração concorrente continuam evidências do ensaio local.

### Resultado complementar HTTPS

O ensaio de 01/12/2026 aprovou 30 sessões autenticadas, 30 cadastros novos e 60 consultas. Foram 222 requisições em 144,10 s, com até dez em voo, 180 respostas 200, 30 respostas 201 e 12 respostas 429. As seis recuperações de cadastro e as seis de login respeitaram `Retry-After` e concluíram com a única retentativa prevista. A maior recuperação levou 10,64 s. Houve zero erros inesperados, timeouts ou 5xx. O p95 HTTP das consultas por grupo foi 297,10, 82,48 e 85,32 ms. Não foram executadas escritas contábeis nem exportações PDF nesse cenário.

A RAM física livre amostrada ficou entre 569 e 643 MiB, acima do limite de 512 MiB. O pico normalizado de CPU observado foi 19,68% para a JVM e 0,19% para o PostgreSQL. Foram observados de dois a cinco sockets JDBC. O relatório local é `target/LEX-14C-59eaaa64-5da.json`. Os dados sustentam a utilização por 30 alunos com entrada escalonada e consultas agrupadas pela origem pública. Rajadas de 30 consultas, escritas concorrentes, exportações simultâneas de PDFs e uso misto ritmado foram demonstrados localmente. O operador informou a conclusão da cópia em pendrive criptografado. A conferência independente da mídia e dos hashes ainda não foi apresentada.

As métricas do 14C pertencem ao JAR histórico de SHA-256 `F33C3C879D489DD1C8BA01515F8F3BCAFCAB53D8B6992E566B0AF64935BD4E65`. A comparação com o JAR HOM confirmou igualdade das 251 classes e das 15 migrations. Mudaram apenas `index.html` e o bundle JavaScript. A validação dirigida do pacote HOM tem evidência própria. [Roteiro de homologação](homologacao.md#revalidação-de-hom-002-e-hom-001)
