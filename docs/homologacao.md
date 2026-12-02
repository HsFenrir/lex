# Roteiro técnico de homologação do LEX

Cada colaborador mantém o próprio cluster PostgreSQL 18, banco `lex_homolog` e aplicativo. Siga a [instalação no README](../README.md#homologação-local-no-windows). Acesse `http://127.0.0.1:18082` no Edge. A homologação usa o perfil `prod`, incluindo cookies Secure, CSRF, rate limiting e isolamento empresarial. A URL pública de produção tem operação separada. Para homologar, use dados fictícios em todos os cadastros.

O 14A validou autenticação e navegação com Secure ativo no Edge em `http://127.0.0.1:18073`, usando outro banco descartável. Para esta configuração em 18082, a pré-verificação confirmou as ferramentas PostgreSQL 18, a sintaxe dos scripts e a rejeição de um destino JDBC herdado de produção. Provisionamento, jornada no navegador e persistência após reiniciar são critérios da primeira execução em 18082.

## Verificação inicial e encerramento

- Confira no terminal o SHA-256 do JAR, a conexão a `lex_homolog` em `127.0.0.1:55482` e o schema V15. Em outro PowerShell, confira `Get-NetTCPConnection -State Listen | Where-Object LocalPort -in 18082,55482`. Os dois listeners devem estar em `127.0.0.1`.
- Abra a página inicial e uma rota válida diretamente. Faça login no Edge no endereço indicado e confira os atributos Secure, HttpOnly e SameSite=Lax do cookie `LEXSESSION` nas ferramentas do navegador. Registre a versão de qualquer outro navegador que ensaiar.
- Pare a JVM com Ctrl+C. Para parar também o cluster, confira `pg_ctl status` para o diretório de homologação e execute os comandos abaixo. Se o binário estiver no PATH, pode usar `pg_ctl.exe` diretamente.

```powershell
$lexPgCtl = Join-Path $env:ProgramFiles 'PostgreSQL\18\bin\pg_ctl.exe'
$lexHomolog = Join-Path $env:LOCALAPPDATA 'LEX\postgres-homolog'
& $lexPgCtl -D $lexHomolog status
# Somente se o status identificar o cluster de homologacao em execucao:
& $lexPgCtl -D $lexHomolog -m fast -w stop
```

Para repetir a sessão, use `./scripts/setup-homolog.ps1 -Start` se o cluster estiver parado e então `./scripts/start-homolog.ps1`. Após login, confirme que o cadastro e os lançamentos anteriores persistem.

## Jornada manual

Use uma empresa com competência inicial aberta e contas ativas do plano padrão. Faça a escrituração e as consultas antes de fechar períodos.

| Fluxo | Ação e resultado a observar |
| --- | --- |
| Autenticação | Cadastre uma conta fictícia, entre, recarregue, saia e confirme que uma rota privada retorna ao login. Use uma segunda conta fictícia para verificar que a primeira empresa permanece isolada. |
| Empresas | Cadastre uma empresa, confira razão social e competência, edite o nome fantasia e verifique se a seleção sobrevive ao recarregar. |
| Abertura | Registre saldos iniciais equilibrados, confira a data e a competência e verifique o lançamento de abertura no Diário. |
| Escrituração | Crie uma venda fictícia com débito e crédito de mesmo valor. Confirme e confira a numeração. Registre um estorno em competência aberta e compare as partidas invertidas. |
| Relatórios e PDFs | Consulte Diário, Razão, Balancete, BP e DRE. Compare os totais com os lançamentos. Baixe e abra ao menos um PDF e confira empresa, competência e valores. |
| Estoque | Cadastre um produto, faça duas entradas com custos diferentes e uma saída que consuma o lote mais antigo. Confira saldo, custo PEPS e lançamento associado. |
| Patrimônio e depreciação | Registre uma aquisição fictícia, coloque o ativo em disponibilidade, aproprie a depreciação em competência cabível e compare o lançamento com a ficha. |
| Conciliação e fechamento | Confira as divergências da competência e trate as pendências. Encerre um período de teste e verifique a rejeição de uma nova escrita nesse período. |
| Auditoria | Consulte a trilha empresarial e a pessoal. Confira autoria, datas e eventos referentes às operações fictícias da sessão. |

## Diagnóstico de instalação

- **Porta ocupada.** Examine o endereço e o PID com `Get-NetTCPConnection`. Na máquina principal, encerre primeiro o Funnel de produção, depois a JVM de produção pelo terminal e, se necessário, apenas o cluster dedicado de produção. O serviço da porta 5432 permanece separado.
- **Diretório existente.** A configuração inicial preserva o diretório. Com `PG_VERSION` igual a 18, veja `pg_ctl -D <diretório> status` e `server.log`. Se o cluster estiver completo, use `-Start`. Se a primeira execução tiver parado depois do `initdb`, inspecione o banco e o papel pelo procedimento abaixo. Uma inicialização incompleta do próprio `initdb` requer revisão do diretório antes de qualquer tentativa de recuperação.
- **Senha ou identidade rejeitada.** Abra sessão PowerShell nova sem variáveis `PG*`, `SPRING_*` ou destino JDBC predefinido. Use a senha do administrador apenas para administração e a senha do papel de aplicação apenas ao iniciar o JAR. O login no LEX usa a conta cadastrada na interface.
- **ACL recusada.** Confira o proprietário e as permissões da pasta de homologação nas propriedades do Windows. As entradas permitindo acesso devem se restringir ao operador, SYSTEM e Administradores. Execute com a conta que provisionou o cluster.
- **JAR ausente.** Rode `./scripts/package-prod.ps1` na raiz. O `clean` Maven remove artefatos anteriores.

### Inspeção após provisionamento interrompido

Com o cluster de homologação em execução, entre no `psql` 18 usando `psql -X -W -h 127.0.0.1 -p 55482 -U lex_homolog_admin -d postgres -v ON_ERROR_STOP=1`. Confira a base de administração, a identidade do cluster, o diretório e os objetos existentes:

```sql
SELECT current_database(), session_user, inet_server_addr(), inet_server_port(),
       current_setting('cluster_name'), current_setting('data_directory');
SELECT datname FROM pg_database WHERE datname IN ('lex_homolog', 'lex_prod', 'lex_test', 'lex_dev');
SELECT rolname FROM pg_roles WHERE rolname = 'lex_homolog_app';
```

Prossiga somente no cluster `lex_homolog_14b`, porta 55482 e diretório de homologação esperado, sem as bases de outros ambientes. Se o papel estiver ausente, crie-o sem privilégios globais. Se a base estiver ausente, crie-a com o papel como proprietário. Use `\password lex_homolog_app` para definir a senha de um papel recém-criado. Preserve qualquer objeto já criado e inspecione divergências de propriedade antes de continuar.

```sql
CREATE ROLE lex_homolog_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE DATABASE lex_homolog OWNER lex_homolog_app;
REVOKE CONNECT ON DATABASE postgres, template1 FROM PUBLIC;
REVOKE ALL ON DATABASE lex_homolog FROM PUBLIC;
```

## Revalidação de HOM-002 e HOM-001

- Em estoque ou aquisição patrimonial, digite parte do código ou da descrição em **Buscar contrapartida**, inclusive sem acentos. Confira a quantidade de resultados, abra o seletor pelo teclado e escolha explicitamente uma conta. Uma pesquisa sem correspondência deve avisar, mesmo quando uma conta anterior continua selecionada. Ao limpar a busca, a lista de contas elegíveis volta a aparecer. Repita a busca no Plano de contas e no seletor de partidas ou do Razão.
- Em um fechamento bloqueado por divergência, confira o diagnóstico em português e os valores em reais. A mensagem de confirmação continua exibindo o resultado do servidor, com formatação de apresentação.

O pacote corrigido foi reconstruído em 02/12/2026 com `./scripts/package-prod.ps1 -Offline`. O arquivo `target/lex-0.0.1-SNAPSHOT.jar` tem 65.742.702 bytes e SHA-256 `AA3936429AD5512498F1B8073647300D9E01F2E0FE8E4132ED3B05877F0D0D5A`. No Edge, os estáticos extraídos desse JAR passaram pela verificação dirigida de contrapartida, plano de contas e fechamento. As respostas da API foram simuladas, inclusive o bloqueio 409 do fechamento. O teste confirma a apresentação do frontend e a preservação do bloqueio exibido.

O preflight fixa o SHA-256 do pacote HOM e preserva o hash do artefato original do 14C como referência histórica. A comparação das entradas dos JARs confirmou que somente `index.html` e o bundle JavaScript mudaram, com 251 classes e 15 migrations idênticas. As evidências de capacidade do 14C continuam vinculadas ao artefato original.

Com somente a homologação em execução e o Funnel desligado, rode `./scripts/preflight-homolog.ps1 -Atestar` na raiz. Em `frontend`, execute `npm.cmd run test:browser -- --config=playwright.hom-fixes.config.ts`. O cenário usa uma empresa fictícia nova, cria divergência patrimonial controlada, confirma o bloqueio HTTP 409 e tenta fechar após a regularização por estorno. Após aprovação local e autorização de publicação, confirme a rota exclusiva para 18082 e use `LEX_E2E_HOMOLOG_HTTPS=1` na sessão do runner. O modo HTTPS conserva o preflight obrigatório e inclui a checagem dirigida de sessão, CSRF e isolamento.

Em 02/12/2026, o Edge aprovou um cenário local com backend real em 14,2 s e dois cenários HTTPS em 16,5 s. A atestação confirmou `lex_homolog_14b`, `lex_homolog`, V15 e a rota pública exclusiva para 18082. As buscas passaram em Estoque, Patrimônio, partidas e Plano de contas. O fechamento retornou 409 para a divergência patrimonial fictícia, apresentou o diagnóstico traduzido em reais e conservou a competência aberta. Após o estorno, o fechamento retornou 200 e a competência ficou encerrada. A regressão HTTPS também aprovou cookies, CSRF e isolamento. Os cadastros usados pelo teste foram gerados para essas jornadas.

## Registro de defeitos

Anote checkpoint ou SHA-256, navegador e versão, módulo, passos de reprodução, comportamento esperado e observado. Informe se o defeito ocorre em sessão nova ou após reiniciar. Compartilhe somente evidências fictícias, com tokens, cookies e senhas removidos. Este roteiro apoia os testes técnicos. O manual acadêmico permanece no incremento 15.

## Regressão automatizada pela origem HTTPS

Antes de executar, confirme no host que somente a instância de homologação está publicada e que `tailscale funnel status` aponta a origem HTTPS exclusivamente para `127.0.0.1:18082`. Verifique a identidade de `lex_homolog` pelo procedimento de inicialização. As jornadas criam contas e empresas fictícias próprias e conservam esses registros para auditoria. Use os comandos em uma sessão PowerShell dedicada, partindo da raiz:

```powershell
.\scripts\preflight-homolog.ps1 -Atestar -Https
Set-Location frontend
$env:LEX_E2E_LIVE = '1'
$env:LEX_E2E_PACKAGED = '1'
$env:LEX_E2E_HOMOLOG_HTTPS = '1'
$env:LEX_BROWSER_CHANNEL = 'msedge'
npm.cmd run test:browser
```

Feche a sessão após o teste para descartar as variáveis. O runner usa a origem HTTPS fixa de homologação e a validação normal de certificado. A execução reúne as quatro jornadas existentes e a checagem dedicada de cookies, renovação de CSRF e isolamento empresarial. As portas locais da suíte anterior continuam com sua configuração original.

Na retomada de 01/12/2026, a instância em 18082 respondeu em HTTP local com 200 para a raiz, `/relatorios` e CSRF, 401 para a API de empresas sem sessão e 404 para um asset inexistente. Essas respostas são evidência local. O acesso por 4G informado pelo desenvolvedor pertence à janela pública anterior.

Na mesma data, o status do Funnel confirmou uma única rota pública para `127.0.0.1:18082`. As mesmas cinco respostas foram reproduzidas pela origem HTTPS com certificado verificado. O Edge aprovou cinco jornadas em 2,5 minutos, com contas e empresas fictícias próprias. As quatro jornadas existentes cobriram cadastro, login, recuperação de sessão, logout, abertura, escrituração e estorno, relatórios e PDFs, PEPS e CMV, patrimônio e depreciação, conciliação, fechamento e auditoria. A jornada dedicada verificou `LEXSESSION` com Secure, HttpOnly e SameSite=Lax, `403` sem CSRF ou com o token anterior ao login, criação com token renovado, `404` para acesso à empresa por outra conta e navegação direta com recarregamento da SPA.

Após o reinício informado pelo desenvolvedor, a checagem confirmou o JAR com o hash aprovado, o perfil `prod`, a JVM em `127.0.0.1:18082`, suas conexões PostgreSQL em `127.0.0.1:55482` no cluster `lex_homolog_14b` e a rota exclusiva no Funnel. As portas de produção 18080 e 55480 estavam livres. A repetição confirmou as cinco respostas HTTPS esperadas e aprovou novamente as cinco jornadas no Edge em 1,6 minuto, com novos cadastros fictícios.

A configuração Playwright do 14C exige a atestação local dos processos antes de habilitar as jornadas por HTTPS. Para carga de 30 sessões, use o gerador HTTP e mantenha o Funnel fechado. [Procedimento de capacidade](capacidade-recuperacao.md)

O ambiente independente e suas instruções foram publicados no GitHub em `92e32f3`. O desenvolvedor encerrou a instância hospedada após a validação. A inspeção de encerramento confirmou a ausência de rota ativa no Funnel e de listeners nas portas 18082 e 55482. Cada colaborador pode continuar usando sua instância local.
