package br.com.lex.api;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcPrint;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.JsonNode;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc(print = MockMvcPrint.NONE)
@ActiveProfiles("test")
class ApiContabilWebTest {

    private static final String BASE = "/api/v1";
    private static final String EMPRESAS = BASE + "/empresas";
    private static final String SENHA = "frase de acesso para integração";
    private static final String DATA = "2026-11-01";

    @Autowired private MockMvc mvc;
    @Autowired private JsonMapper json;
    @Autowired private JdbcTemplate jdbc;

    @Test
    void protegeSessaoCsrfTitularidadeEPermiteHistoricoArquivado() throws Exception {
        mvc.perform(get(EMPRESAS)).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("AUTENTICACAO_NECESSARIA"));
        Sessao titular = entrar();
        Sessao outro = entrar();
        mvc.perform(post(EMPRESAS).session(titular.http())).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACESSO_PROIBIDO"));
        enviar(post(EMPRESAS), titular, Map.of("razaoSocial", "Empresa de teste",
                "inicioEscrituracao", "2026-11", "usuarioId", outro.usuarioId()))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("REQUISICAO_INVALIDA"));

        Cenario c = empresa(titular);
        enviar(get(EMPRESAS), titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.itens[0].id").value(c.id()))
                .andExpect(jsonPath("$.itens[0].usuario").doesNotExist());
        enviar(get(EMPRESAS), outro, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.itens").isEmpty());
        var indisponivel = enviar(get(c.empresa()), outro, null).andExpect(status().isNotFound());
        var inexistente = enviar(get(EMPRESAS + "/" + UUID.randomUUID()), outro, null).andExpect(status().isNotFound());
        assertThat(corpo(indisponivel).path("detail")).isEqualTo(corpo(inexistente).path("detail"));
        enviar(get(c.exercicio() + "/relatorios/diario").param("inicio", DATA).param("fim", DATA), outro, null)
                .andExpect(status().isNotFound());

        enviar(patch(c.empresa()), titular, Map.of("nomeFantasia", "LEX MVC"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.razaoSocial").value("Empresa de teste"))
                .andExpect(jsonPath("$.nomeFantasia").value("LEX MVC"));
        enviar(post(c.empresa() + "/arquivamento"), titular, Map.of("motivo", "Término de atividade"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.ativa").value(false));
        enviar(get(c.empresa() + "/plano-contas"), titular, null).andExpect(status().isOk());
        enviar(get(c.exercicio() + "/periodos"), titular, null).andExpect(status().isOk());
        enviar(get(c.exercicio() + "/relatorios/diario").param("inicio", DATA).param("fim", DATA), titular, null)
                .andExpect(status().isOk());
        enviar(post(c.empresa() + "/lancamentos"), titular, rascunho(c)).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CONFLITO_ESTADO"));
        enviar(get(c.empresa() + "/auditoria").param("acao", "ARQUIVAR_EMPRESA"), titular, null)
                .andExpect(status().isOk()).andExpect(jsonPath("$.eventos[0].acao").value("ARQUIVAR_EMPRESA"))
                .andExpect(jsonPath("$.tamanho").value(50));
        enviar(get(BASE + "/auditoria/pessoal").param("empresaId", c.id()), outro, null)
                .andExpect(status().isNotFound());
        enviar(get(BASE + "/auditoria/pessoal").param("empresaId", c.id()), titular, null)
                .andExpect(status().isOk()).andExpect(jsonPath("$.eventos").isNotEmpty());
        enviar(post(c.empresa() + "/reativacao"), titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.ativa").value(true));

        enviar(post(BASE + "/auth/logout"), titular, null).andExpect(status().isNoContent());
        mvc.perform(get(BASE + "/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test
    void escrituraAberturaPartidasEstornoELivrosComDecimaisEmTexto() throws Exception {
        Sessao titular = entrar();
        Cenario c = empresa(titular);
        String caixa = c.conta("1.1.01.001");
        String capital = c.conta("3.1.001");
        var abertura = Map.of("periodoId", c.periodoId(), "data", DATA, "historico", "Abertura",
                "saldos", List.of(partida(caixa, "DEBITO"), partida(capital, "CREDITO")));
        enviar(post(c.exercicio() + "/saldos-iniciais"), titular, abertura).andExpect(status().isCreated())
                .andExpect(jsonPath("$.origem").value("ABERTURA"));

        String lancamentos = c.empresa() + "/lancamentos";
        var criado = enviar(post(lancamentos), titular, rascunho(c)).andExpect(status().isCreated())
                .andExpect(jsonPath("$.numero").isEmpty()).andExpect(jsonPath("$.status").value("RASCUNHO"));
        String id = corpo(criado).path("id").asString();
        String lancamento = lancamentos + "/" + id;
        criado.andExpect(header().string("Location", lancamento));
        enviar(get(lancamentos).param("exercicioId", c.exercicioId()).param("status", "RASCUNHO")
                        .param("tamanho", "1"), titular, null)
                .andExpect(status().isOk()).andExpect(jsonPath("$.itens[0].id").value(id))
                .andExpect(jsonPath("$.temProxima").value(false));
        enviar(post(lancamento + "/confirmacao"), titular, null).andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("REGRA_CONTABIL"));
        var debito = enviar(post(lancamento + "/partidas"), titular, partida(caixa, "DEBITO"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.valor").value("10.25"));
        String partidaId = corpo(debito).path("id").asString();
        enviar(delete(lancamento + "/partidas/" + partidaId), titular, null).andExpect(status().isNoContent());
        enviar(post(lancamento + "/partidas"), titular, partida(caixa, "DEBITO")).andExpect(status().isCreated());
        enviar(post(lancamento + "/partidas"), titular, partida(c.conta("4.1.001"), "CREDITO"))
                .andExpect(status().isCreated());
        enviar(get(lancamento), titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.lancamento.id").value(id)).andExpect(jsonPath("$.partidas.length()").value(2))
                .andExpect(jsonPath("$.lancamento.usuario").doesNotExist());
        enviar(post(lancamento + "/confirmacao"), titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.numero").value(2));
        enviar(post(lancamento + "/partidas"), titular, partida(caixa, "DEBITO")).andExpect(status().isConflict());

        var dadosEstorno = Map.of("exercicioDestinoId", c.exercicioId(), "periodoDestinoId", c.periodoId(),
                "data", "2026-11-02", "historico", "Estorno do lançamento");
        String estorno = corpo(enviar(post(lancamento + "/estornos"), titular, dadosEstorno)
                .andExpect(status().isCreated()).andExpect(jsonPath("$.estornoDeId").value(id))).path("id").asString();
        enviar(post(lancamento + "/estornos"), titular, dadosEstorno).andExpect(status().isConflict());
        enviar(delete(c.empresa() + "/estornos/" + estorno), titular, null).andExpect(status().isNoContent());
        String novoEstorno = corpo(enviar(post(lancamento + "/estornos"), titular, dadosEstorno)
                .andExpect(status().isCreated())).path("id").asString();
        enviar(post(c.empresa() + "/estornos/" + novoEstorno + "/confirmacao"), titular, null)
                .andExpect(status().isOk()).andExpect(jsonPath("$.origem").value("ESTORNO"));

        String relatorios = c.exercicio() + "/relatorios";
        for (String relatorio : List.of("diario", "razao", "balancete", "dre")) {
            enviar(get(relatorios + "/" + relatorio).param("inicio", DATA).param("fim", "2026-11-30"), titular, null)
                    .andExpect(status().isOk());
        }
        enviar(get(relatorios + "/razao").param("inicio", DATA).param("fim", "2026-11-30").param("contaId", caixa),
                titular, null).andExpect(status().isOk()).andExpect(jsonPath("$.conta.id").value(caixa));
        enviar(get(relatorios + "/bp").param("dataBase", "2026-11-30"), titular, null).andExpect(status().isOk());
    }

    @Test
    void integraEstoquePatrimonioDepreciacaoConciliacaoEFechamentos() throws Exception {
        Sessao titular = entrar();
        Cenario c = empresa(titular);
        String estoque = c.empresa() + "/estoque";
        String produto = corpo(enviar(post(estoque + "/produtos"), titular,
                Map.of("codigo", "PEPS", "descricao", "Produto de integração", "unidade", "UN"))
                .andExpect(status().isCreated())).path("id").asString();
        enviar(get(estoque + "/produtos"), titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(produto));
        var operacao = new HashMap<String, Object>(Map.of("exercicioId", c.exercicioId(), "periodoId", c.periodoId(),
                "produtoId", produto, "data", DATA, "quantidade", "2", "valorUnitario", "5",
                "historico", "Operação de estoque", "contrapartidaId", c.conta("1.1.01.001")));
        enviar(post(estoque + "/compras"), titular, operacao).andExpect(status().isCreated())
                .andExpect(jsonPath("$.lancamentoId").isNotEmpty());
        operacao.put("quantidade", "1");
        operacao.put("valorUnitario", "9");
        String venda = corpo(enviar(post(estoque + "/vendas"), titular, operacao).andExpect(status().isCreated()))
                .path("movimentoId").asString();
        enviar(get(estoque + "/produtos/" + produto), titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.saldo.quantidade").isString()).andExpect(jsonPath("$.movimentos.length()").value(2))
                .andExpect(jsonPath("$.lotes").doesNotExist());
        enviar(post(estoque + "/movimentos/" + venda + "/estornos"), titular,
                Map.of("periodoDestinoId", c.periodoId(), "data", "2026-11-02", "historico", "Reversão da venda"))
                .andExpect(status().isCreated());
        enviar(patch(estoque + "/produtos/" + produto), titular, Map.of("ativo", false))
                .andExpect(status().isOk()).andExpect(jsonPath("$.ativo").value(false));

        String patrimonio = c.empresa() + "/patrimonio";
        var aquisicao = Map.ofEntries(Map.entry("exercicioId", c.exercicioId()), Map.entry("periodoId", c.periodoId()),
                Map.entry("codigo", "ATIVO"), Map.entry("descricao", "Máquina"), Map.entry("dataAquisicao", DATA),
                Map.entry("contaPatrimonialId", c.conta("1.2.03.003")), Map.entry("contrapartidaId", c.conta("1.1.01.001")),
                Map.entry("depreciavel", true), Map.entry("custoAquisicao", "12.00"), Map.entry("valorResidual", "0"),
                Map.entry("vidaUtilMeses", 1), Map.entry("contaDespesaId", c.conta("6.2.006")),
                Map.entry("historico", "Aquisição patrimonial"));
        String ativo = corpo(enviar(post(patrimonio + "/ativos"), titular, aquisicao)
                .andExpect(status().isCreated())).path("id").asString();
        String ficha = patrimonio + "/ativos/" + ativo;
        enviar(post(ficha + "/disponibilidade"), titular,
                Map.of("exercicioId", c.exercicioId(), "periodoId", c.periodoId(), "data", DATA))
                .andExpect(status().isOk());
        var competencia = Map.of("exercicioId", c.exercicioId(), "periodoId", c.periodoId());
        String apropriacao = corpo(enviar(post(ficha + "/apropriacoes"), titular, competencia)
                .andExpect(status().isCreated())).path("id").asString();
        enviar(post(patrimonio + "/depreciacao/apropriacoes/" + apropriacao + "/estornos"), titular,
                Map.of("historico", "Reversão da apropriação")).andExpect(status().isCreated());
        enviar(post(patrimonio + "/depreciacao/processamentos"), titular, competencia)
                .andExpect(status().isOk()).andExpect(jsonPath("$.processados.length()").value(1));
        enviar(get(ficha), titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.depreciacaoAcumulada").isString())
                .andExpect(jsonPath("$.senhaHash").doesNotExist());
        enviar(get(patrimonio + "/ativos"), titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(ativo));
        enviar(get(c.exercicio() + "/conciliacao").param("dataBase", "2026-11-30"), titular, null)
                .andExpect(status().isOk());
        enviar(post(c.exercicio() + "/periodos/" + c.periodoId() + "/encerramento"), titular, null)
                .andExpect(status().isOk());
        enviar(post(c.exercicio() + "/encerramento"), titular, null)
                .andExpect(status().isOk()).andExpect(jsonPath("$.exercicioDestinoId").isNotEmpty());
    }

    @Test
    void importaMercadoriasEBensComVinculoAAbertura() throws Exception {
        Sessao titular = entrar();
        Cenario c = empresa(titular);
        var saldos = List.of(
                Map.of("contaId", c.conta("1.1.03.001"), "tipo", "DEBITO", "valor", "10"),
                Map.of("contaId", c.conta("1.2.03.001"), "tipo", "DEBITO", "valor", "20"),
                Map.of("contaId", c.conta("3.1.001"), "tipo", "CREDITO", "valor", "30"));
        String abertura = corpo(enviar(post(c.exercicio() + "/saldos-iniciais"), titular,
                Map.of("periodoId", c.periodoId(), "data", DATA, "historico", "Migração", "saldos", saldos))
                .andExpect(status().isCreated())).path("lancamentoId").asString();
        String estoque = c.empresa() + "/estoque";
        String produto = corpo(enviar(post(estoque + "/produtos"), titular,
                Map.of("codigo", "MIG", "descricao", "Produto de migração", "unidade", "UN"))
                .andExpect(status().isCreated())).path("id").asString();
        enviar(post(estoque + "/saldos-iniciais"), titular, Map.of("aberturaId", abertura,
                "lotes", List.of(Map.of("produtoId", produto, "quantidade", "2", "custoUnitario", "5"))))
                .andExpect(status().isCreated()).andExpect(jsonPath("$[0].lancamentoId").value(abertura));

        String patrimonio = c.empresa() + "/patrimonio";
        var terreno = Map.of("codigo", "MIG", "descricao", "Terreno de migração",
                "contaPatrimonialId", c.conta("1.2.03.001"), "dataAquisicao", "2025-01-01",
                "custoHistorico", "20", "depreciavel", false, "valorResidual", "0",
                "depreciacaoAcumulada", "0", "mesesConsumidos", 0, "mesAberturaJaApropriado", false);
        enviar(post(patrimonio + "/saldos-iniciais"), titular, Map.of("aberturaId", abertura,
                "bens", List.of(terreno))).andExpect(status().isCreated())
                .andExpect(jsonPath("$[0].lancamentoAberturaId").value(abertura));
    }

    @Test
    void validaCorposParametrosEConflitosCadastrais() throws Exception {
        Sessao titular = entrar();
        enviar(get(EMPRESAS + "/invalido"), titular, null).andExpect(status().isBadRequest());
        enviar(get(EMPRESAS).param("tamanho", "101"), titular, null).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("PAGINACAO_INVALIDA"));
        enviar(post(EMPRESAS), titular, Map.of("razaoSocial", "Empresa"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors").isNotEmpty());
        enviar(get(BASE + "/auditoria/pessoal").param("tamanho", "101"), titular, null)
                .andExpect(status().isBadRequest());
        enviar(get(BASE + "/auditoria/pessoal").param("pagina", Integer.toString(Integer.MAX_VALUE)), titular, null)
                .andExpect(status().isOk()).andExpect(jsonPath("$.eventos").isEmpty());
        String cnpj = String.format("%014d", UUID.randomUUID().getMostSignificantBits() & 0x1FFFFFFFFFFFL);
        var dados = Map.of("razaoSocial", "Empresa com CNPJ", "cnpj", cnpj, "inicioEscrituracao", "2026-11");
        enviar(post(EMPRESAS), titular, dados).andExpect(status().isCreated());
        enviar(post(EMPRESAS), entrar(), dados).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CADASTRO_INDISPONIVEL"));
        enviar(get(BASE + "/auditoria/pessoal").param("inicio", "2026-11-20T12:00:00Z")
                        .param("fim", "2026-11-10T12:00:00Z"), titular, null)
                .andExpect(status().isUnprocessableContent());
    }

    @Test
    void cancelarRascunhoVazioLiberaFechamentoDaMesmaCompetencia() throws Exception {
        Sessao titular = entrar();
        Cenario c = empresa(titular);
        String lancamento = criarRascunho(titular, c);
        String fechamento = c.exercicio() + "/periodos/" + c.periodoId() + "/encerramento";

        enviar(get(lancamento), titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.partidas").isEmpty());
        enviar(post(fechamento), titular, null).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CONFLITO_ESTADO"));
        mvc.perform(delete(lancamento).session(titular.http())).andExpect(status().isForbidden());
        enviar(delete(lancamento), titular, null).andExpect(status().isNoContent());
        enviar(get(lancamento), titular, null).andExpect(status().isNotFound());
        enviar(delete(lancamento), titular, null).andExpect(status().isNotFound());
        enviar(post(fechamento), titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.periodoId").value(c.periodoId()));
    }

    @Test
    void cancelaRascunhoComPartidaPreservandoSaldosNumeracaoEAuditoria() throws Exception {
        Sessao titular = entrar();
        Cenario c = empresa(titular);
        String lancamento = criarRascunho(titular, c);
        String id = lancamento.substring(lancamento.lastIndexOf('/') + 1);
        enviar(post(lancamento + "/partidas"), titular, partida(c.conta("1.1.01.001"), "DEBITO"))
                .andExpect(status().isCreated());
        String diario = c.exercicio() + "/relatorios/diario";

        Sessao outro = entrar();
        enviar(delete(lancamento), outro, null).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("RECURSO_INDISPONIVEL"));
        String anterior = enviar(get(diario).param("inicio", DATA).param("fim", DATA), titular, null)
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        enviar(delete(lancamento), titular, null).andExpect(status().isNoContent());
        String posterior = enviar(get(diario).param("inicio", DATA).param("fim", DATA), titular, null)
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertThat(json.readTree(posterior)).isEqualTo(json.readTree(anterior));

        enviar(get(c.empresa() + "/auditoria").param("acao", "CANCELAR_RASCUNHO_MANUAL").param("entidadeId", id),
                titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.eventos.length()").value(1))
                .andExpect(jsonPath("$.eventos[0].entidadeId").value(id))
                .andExpect(jsonPath("$.eventos[0].usuarioId").value(titular.usuarioId()))
                .andExpect(jsonPath("$.eventos[0].anteriores.campos.exercicioId").value(c.exercicioId()))
                .andExpect(jsonPath("$.eventos[0].anteriores.campos.periodoId").value(c.periodoId()))
                .andExpect(jsonPath("$.eventos[0].anteriores.campos.quantidadePartidas").value("1"))
                .andExpect(jsonPath("$.eventos[0].anteriores.campos.partidas").doesNotExist());

        String confirmado = criarRascunho(titular, c);
        incluirPartidasBalanceadas(titular, c, confirmado);
        enviar(post(confirmado + "/confirmacao"), titular, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.numero").value(1));
        enviar(delete(confirmado), titular, null).andExpect(status().isConflict());

        String estorno = corpo(enviar(post(confirmado + "/estornos"), titular,
                Map.of("exercicioDestinoId", c.exercicioId(), "periodoDestinoId", c.periodoId(),
                        "data", DATA, "historico", "Estorno de teste")).andExpect(status().isCreated()))
                .path("id").asString();
        enviar(delete(c.empresa() + "/lancamentos/" + estorno), titular, null).andExpect(status().isConflict());
        enviar(delete(c.empresa() + "/estornos/" + estorno), titular, null).andExpect(status().isNoContent());
    }

    @Test
    void restauraCabecalhoEPartidasQuandoAuditoriaRejeitaCancelamento() throws Exception {
        Sessao titular = entrar();
        Cenario c = empresa(titular);
        String lancamento = criarRascunho(titular, c);
        incluirPartidasBalanceadas(titular, c, lancamento);
        UUID id = UUID.fromString(lancamento.substring(lancamento.lastIndexOf('/') + 1));
        var antes = corpo(enviar(get(lancamento), titular, null).andExpect(status().isOk()));

        jdbc.execute("""
                alter table auditoria_evento add constraint teste_bloquear_cancelamento_manual
                check (entidade_id is distinct from '%s'::uuid or acao <> 'CANCELAR_RASCUNHO_MANUAL') not valid
                """.formatted(id));
        try {
            enviar(delete(lancamento), titular, null).andExpect(status().isInternalServerError())
                    .andExpect(jsonPath("$.code").value("ERRO_INTERNO"));
            var depois = corpo(enviar(get(lancamento), titular, null).andExpect(status().isOk()));
            assertThat(depois).isEqualTo(antes);
            enviar(get(c.empresa() + "/auditoria").param("acao", "CANCELAR_RASCUNHO_MANUAL")
                            .param("entidadeId", id.toString()), titular, null)
                    .andExpect(status().isOk()).andExpect(jsonPath("$.eventos").isEmpty());
        } finally {
            jdbc.execute("alter table auditoria_evento drop constraint teste_bloquear_cancelamento_manual");
        }
        enviar(delete(lancamento), titular, null).andExpect(status().isNoContent());
    }

    @Test
    void serializaCancelamentoComConfirmacaoDoMesmoRascunho() throws Exception {
        Sessao titular = entrar();
        Cenario c = empresa(titular);
        String lancamento = criarRascunho(titular, c);
        incluirPartidasBalanceadas(titular, c, lancamento);
        var largada = new CountDownLatch(1);
        try (var executor = Executors.newFixedThreadPool(2)) {
            var cancelamento = executor.submit(() -> {
                largada.await();
                return enviar(delete(lancamento), titular, null).andReturn().getResponse().getStatus();
            });
            var confirmacao = executor.submit(() -> {
                largada.await();
                return enviar(post(lancamento + "/confirmacao"), titular, null).andReturn().getResponse().getStatus();
            });
            largada.countDown();

            int cancelado = cancelamento.get(15, TimeUnit.SECONDS);
            int confirmado = confirmacao.get(15, TimeUnit.SECONDS);
            if (cancelado == 204) {
                assertThat(confirmado).isEqualTo(404);
                enviar(get(lancamento), titular, null).andExpect(status().isNotFound());
            } else {
                assertThat(cancelado).isEqualTo(409);
                assertThat(confirmado).isEqualTo(200);
                enviar(get(lancamento), titular, null).andExpect(status().isOk())
                        .andExpect(jsonPath("$.lancamento.status").value("CONFIRMADO"))
                        .andExpect(jsonPath("$.lancamento.numero").value(1))
                        .andExpect(jsonPath("$.partidas.length()").value(2));
            }
        }
    }

    private String criarRascunho(Sessao titular, Cenario c) throws Exception {
        return enviar(post(c.empresa() + "/lancamentos"), titular, rascunho(c))
                .andExpect(status().isCreated()).andReturn().getResponse().getHeader("Location");
    }

    private void incluirPartidasBalanceadas(Sessao titular, Cenario c, String lancamento) throws Exception {
        enviar(post(lancamento + "/partidas"), titular, partida(c.conta("1.1.01.001"), "DEBITO"))
                .andExpect(status().isCreated());
        enviar(post(lancamento + "/partidas"), titular, partida(c.conta("4.1.001"), "CREDITO"))
                .andExpect(status().isCreated());
    }

    private Cenario empresa(Sessao sessao) throws Exception {
        var empresa = corpo(enviar(post(EMPRESAS), sessao, Map.of("razaoSocial", "Empresa de teste",
                "inicioEscrituracao", "2026-11")).andExpect(status().isCreated()));
        String id = empresa.path("id").asString();
        String caminho = EMPRESAS + "/" + id;
        var exercicios = corpo(enviar(get(caminho + "/exercicios"), sessao, null).andExpect(status().isOk()));
        String exercicio = exercicios.path("itens").get(0).path("id").asString();
        var periodos = corpo(enviar(get(caminho + "/exercicios/" + exercicio + "/periodos"), sessao, null)
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].mes").value(11)));
        var plano = corpo(enviar(get(caminho + "/plano-contas"), sessao, null).andExpect(status().isOk()));
        Map<String, String> contas = new HashMap<>();
        plano.path("contas").forEach(conta -> contas.put(conta.path("codigo").asString(), conta.path("id").asString()));
        return new Cenario(id, exercicio, periodos.get(0).path("id").asString(), contas);
    }

    private Sessao entrar() throws Exception {
        String email = UUID.randomUUID() + "@lex.test";
        Token cadastro = token(null);
        mvc.perform(post(BASE + "/auth/cadastro").session(cadastro.http()).header(cadastro.header(), cadastro.valor())
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(
                                Map.of("nome", "Titular", "email", email, "senha", SENHA))))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.senha").doesNotExist());
        Token antesLogin = token(cadastro.http());
        var login = mvc.perform(post(BASE + "/auth/login").session(antesLogin.http())
                        .header(antesLogin.header(), antesLogin.valor()).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsBytes(Map.of("email", email, "senha", SENHA))))
                .andExpect(status().isOk());
        String id = corpo(login).path("usuarioId").asString();
        Token atual = token((MockHttpSession) login.andReturn().getRequest().getSession(false));
        mvc.perform(get(BASE + "/auth/me").session(atual.http())).andExpect(status().isOk())
                .andExpect(jsonPath("$.usuarioId").value(id)).andExpect(jsonPath("$.senhaHash").doesNotExist());
        return new Sessao(atual.http(), atual.header(), atual.valor(), id);
    }

    private Token token(MockHttpSession sessao) throws Exception {
        var requisicao = get(BASE + "/auth/csrf");
        if (sessao != null) {
            requisicao.session(sessao);
        }
        var resposta = mvc.perform(requisicao).andExpect(status().isOk());
        var token = corpo(resposta);
        return new Token((MockHttpSession) resposta.andReturn().getRequest().getSession(false),
                token.path("headerName").asString(), token.path("token").asString());
    }

    private ResultActions enviar(MockHttpServletRequestBuilder requisicao, Sessao sessao, Object corpo) throws Exception {
        requisicao.session(sessao.http()).header(sessao.header(), sessao.csrf());
        if (corpo != null) {
            requisicao.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(corpo));
        }
        return mvc.perform(requisicao);
    }

    private JsonNode corpo(ResultActions resposta) throws Exception {
        return json.readTree(resposta.andReturn().getResponse().getContentAsByteArray());
    }

    private static Map<String, Object> rascunho(Cenario c) {
        return Map.of("exercicioId", c.exercicioId(), "periodoId", c.periodoId(),
                "data", DATA, "historico", "Lançamento MVC");
    }

    private static Map<String, String> partida(String conta, String tipo) {
        return Map.of("contaId", conta, "tipo", tipo, "valor", "10.25");
    }

    private record Token(MockHttpSession http, String header, String valor) {}
    private record Sessao(MockHttpSession http, String header, String csrf, String usuarioId) {}

    private record Cenario(String id, String exercicioId, String periodoId, Map<String, String> contas) {
        String empresa() {
            return EMPRESAS + "/" + id;
        }

        String exercicio() {
            return empresa() + "/exercicios/" + exercicioId;
        }

        String conta(String codigo) {
            return contas.get(codigo);
        }
    }
}
