# Entrega acadêmica do LEX

## Antes da aula

- [x] Confirmar a presença e a integridade dos arquivos aprovados pelo desenvolvedor, `docs/manual/Manual_Utilizacao_LEX.pdf` e `docs/manual/Manual_Utilizacao_LEX.docx`, e o destino do link relativo do PDF no README.
- [ ] Publicar os arquivos aprovados e conferir o link do PDF após a publicação.
- [ ] Conferir o SHA-256 do JAR que será usado. O artefato corrigido HOM tem SHA-256 `AA3936429AD5512498F1B8073647300D9E01F2E0FE8E4132ED3B05877F0D0D5A`. As evidências de capacidade do 14C são do [artefato histórico](capacidade-recuperacao.md).
- [ ] Conferir a disponibilidade do backup e da cópia independente. O operador informou ter realizado essa cópia em pendrive criptografado. Os dumps locais foram conferidos por hash e restaurados em bases independentes. A mídia e os hashes da cópia ainda aguardam conferência independente.
- [ ] Conferir que a homologação, o cluster de recuperação e rotas públicas anteriores estão encerrados. Liberar RAM e manter uma única JVM.
- [ ] Com autorização do desenvolvedor, verificar o status do cluster de produção e iniciar conforme os comandos abaixo. Não reprovisionar a base existente.
- [ ] Confirmar schema V15, escuta local exclusiva e uma consulta local. Abrir o Funnel somente para 18080 quando autorizado e conferir o acesso por rede externa.
- [ ] Organizar a entrada em grupos de cinco, com pelo menos cinco segundos entre os grupos. Se houver 429, respeitar o tempo indicado pela aplicação. O 14C demonstrou 30 sessões locais com uso misto e 30 sessões HTTPS com entrada escalonada e consultas em grupos de dez.
- [ ] Demonstrar os fluxos previstos no manual e preservar os registros existentes.

## Inicialização e fechamento

Execute na raiz do repositório e confira o status antes de iniciar. Use o JAR aprovado em `target/lex-0.0.1-SNAPSHOT.jar`.

```powershell
$pgCtl = Join-Path $env:ProgramFiles 'PostgreSQL/18/bin/pg_ctl.exe'
$lexProd = Join-Path $env:LOCALAPPDATA 'LEX/postgres-prod'
& $pgCtl -D $lexProd status
# Se o cluster existente estiver parado e a porta 55480 estiver livre:
& $pgCtl -D $lexProd -l "$lexProd/server.log" -o '-h 127.0.0.1 -p 55480 -c cluster_name=lex_prod_14b' -w start
if ($LASTEXITCODE) { throw 'Falha ao iniciar o PostgreSQL de produção.' }
.\scripts\start-prod.ps1
```

Informe a senha apenas no prompt local. Confira `http://127.0.0.1:18080`. Em outro terminal, verifique `tailscale serve status` e `tailscale funnel status`. Para a janela autorizada, execute `tailscale funnel --bg 18080` e confirme a única rota para `http://127.0.0.1:18080`. Acesse `https://lex.tailb867df.ts.net/` por celular em 4G ou outra rede externa.

Para encerrar, confirme que a rota em segundo plano da porta HTTPS 443 aponta exclusivamente para a produção, execute `tailscale funnel --bg --https=443 off` e confira o status. A sintaxe de desligamento foi verificada na rota de homologação. Pare a JVM com Ctrl+C no seu terminal. Depois de conferir que o processo terminou, pare apenas o PostgreSQL dedicado com `& $pgCtl -D $lexProd -m fast -w stop` quando o operador decidir encerrar o ambiente. O [README](../README.md#compilar-e-executar-em-produção) reúne o provisionamento, empacotamento, execução e recuperação. [Referência do Funnel](https://tailscale.com/docs/reference/tailscale-cli/funnel#turn-tailscale-funnel-off)
