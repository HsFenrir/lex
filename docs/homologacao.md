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

## Registro de defeitos

Anote checkpoint ou SHA-256, navegador e versão, módulo, passos de reprodução, comportamento esperado e observado. Informe se o defeito ocorre em sessão nova ou após reiniciar. Compartilhe somente evidências fictícias, com tokens, cookies e senhas removidos. Este roteiro apoia os testes técnicos. O manual acadêmico permanece no incremento 15.
