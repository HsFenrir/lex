package br.com.lex.application.contabil.service;

import br.com.lex.application.contabil.dto.EventoAuditoria.Detalhes;
import br.com.lex.application.contabil.dto.EventoAuditoria.Filtro;
import br.com.lex.application.contabil.dto.EventoAuditoria.Pagina;
import br.com.lex.application.contabil.dto.EventoAuditoria;
import br.com.lex.domain.contabil.ErroContabil.ParametrosInvalidos;
import br.com.lex.domain.contabil.ErroContabil.RegraViolada;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.JsonNode;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Predicate;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
public class AuditoriaConsultaService {

    private static final Set<String> NUMEROS = Set.of("ano", "mes", "modeloVersao", "numeroContabil",
            "quantidade", "valorComercial", "custoEstoque", "valor", "custoHistorico", "valorResidual",
            "depreciacaoImportada", "vidaUtilMeses", "mesesConsumidos", "quantidadePartidas");
    private static final Set<String> REFERENCIAS = Set.of("id", "empresaId", "exercicioId", "exercicioOrigemId",
            "exercicioDestinoId", "periodoId", "lancamentoId", "lancamentoOriginalId", "lancamentoEstornoId", "aberturaId",
            "ativoId", "produtoId", "contaPatrimonialId", "contaRedutoraId", "contaDespesaId", "arquivadaPor");
    private static final Set<String> DATAS = Set.of("inicio", "fim", "data", "dataContabil", "dataAquisicao",
            "dataDisponibilidade", "marcoLex", "competencia", "arquivadaEm");
    private static final Set<String> ESTADOS = Set.of("ABERTO", "ENCERRADO", "AGUARDANDO_DISPONIBILIDADE",
            "DISPONIBILIDADE_REGISTRADA");
    private static final Pattern UUID_TEXTO = Pattern.compile(
            "[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}");
    private static final Pattern DATA_TEXTO = Pattern.compile(
            "\\d{4}-\\d{2}(?:-\\d{2}(?:T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,9})?(?:Z|[+-]\\d{2}:\\d{2}))?)?");

    private final ConsultaContabil acesso;
    private final JdbcTemplate jdbc;
    private final JsonMapper json;

    public Pagina consultarEmpresa(UUID empresaId, UUID usuarioId, Filtro filtro, Integer pagina, Integer tamanho) {
        acesso.usuarioAtivo(usuarioId);
        acesso.empresaDoUsuario(empresaId, usuarioId);
        return consultar("a.empresa_id = ?", new ArrayList<>(List.of(empresaId)), filtro, pagina, tamanho);
    }

    public Pagina consultarHistoricoPessoal(UUID usuarioId, UUID empresaId, Filtro filtro,
                                           Integer pagina, Integer tamanho) {
        acesso.usuarioAtivo(usuarioId);
        if (empresaId != null) {
            acesso.empresaDoUsuario(empresaId, usuarioId);
            return consultar("a.usuario_id = ? and a.empresa_id = ?",
                    new ArrayList<>(List.of(usuarioId, empresaId)), filtro, pagina, tamanho);
        }
        return consultar("""
                a.usuario_id = ? and (a.empresa_id is null or exists (
                    select 1 from empresa e where e.id = a.empresa_id and e.usuario_id = a.usuario_id))
                """, new ArrayList<>(List.of(usuarioId)), filtro, pagina, tamanho);
    }

    private Pagina consultar(String escopo, List<Object> parametros, Filtro filtro, Integer pagina, Integer tamanho) {
        int numero = pagina == null ? 0 : pagina;
        int limite = tamanho == null ? 50 : tamanho;
        if (numero < 0 || limite < 1 || limite > 100) {
            throw new ParametrosInvalidos("Informe página a partir de zero e tamanho entre 1 e 100.");
        }
        var sql = new StringBuilder("""
                select a.id, a.ocorrido_em, a.acao, a.usuario_id, a.empresa_id, a.entidade, a.entidade_id,
                       a.dados_anteriores, a.dados_novos
                from auditoria_evento a
                where a.acao <> 'LOGIN_REJEITADO' and
                """).append(escopo);
        if (filtro != null) {
            if (filtro.inicio() != null && filtro.fim() != null && filtro.inicio().isAfter(filtro.fim())) {
                throw new RegraViolada("Intervalo de auditoria inválido.");
            }
            adicionar(sql, parametros, "a.ocorrido_em >= ?", filtro.inicio());
            adicionar(sql, parametros, "a.ocorrido_em <= ?", filtro.fim());
            adicionar(sql, parametros, "a.acao = ?", texto(filtro.acao(), 40));
            adicionar(sql, parametros, "a.entidade = ?", texto(filtro.entidade(), 80));
            adicionar(sql, parametros, "a.entidade_id = ?", filtro.entidadeId());
        }
        sql.append(" order by a.ocorrido_em desc, a.id desc limit ? offset ?");
        parametros.add(limite + 1);
        parametros.add((long) numero * limite);

        List<EventoAuditoria> encontrados = jdbc.query(sql.toString(), (rs, linha) -> new EventoAuditoria(
                rs.getObject("id", UUID.class), rs.getObject("ocorrido_em", OffsetDateTime.class),
                rs.getString("acao"), rs.getObject("usuario_id", UUID.class), rs.getObject("empresa_id", UUID.class),
                rs.getString("entidade"), rs.getObject("entidade_id", UUID.class),
                detalhes(rs.getString("dados_anteriores")), detalhes(rs.getString("dados_novos"))),
                parametros.toArray());
        boolean temProxima = encontrados.size() > limite;
        return new Pagina(numero, limite, temProxima, encontrados.subList(0, Math.min(limite, encontrados.size())));
    }

    private static void adicionar(StringBuilder sql, List<Object> parametros, String condicao, Object valor) {
        if (valor != null) {
            sql.append(" and ").append(condicao);
            parametros.add(valor);
        }
    }

    private static String texto(String valor, int maximo) {
        if (valor == null) {
            return null;
        }
        String texto = valor.strip();
        if (texto.isEmpty() || texto.length() > maximo || texto.indexOf(0) >= 0) {
            throw new ParametrosInvalidos("Filtro textual de auditoria inválido.");
        }
        return texto;
    }

    private Detalhes detalhes(String gravado) {
        if (gravado == null) {
            return null;
        }
        JsonNode no = json.reader().with(DeserializationFeature.USE_BIG_DECIMAL_FOR_FLOATS).readTree(gravado);
        if (no.isArray()) {
            List<Map<String, String>> competencias = new ArrayList<>();
            for (JsonNode item : no) {
                if (item.isObject() && item.path("mes").isIntegralNumber()) {
                    competencias.add(campos(item));
                }
            }
            return competencias.isEmpty() ? null : new Detalhes(Map.of(), competencias);
        }
        Map<String, String> campos = campos(no);
        return campos.isEmpty() ? null : new Detalhes(campos, List.of());
    }

    private static Map<String, String> campos(JsonNode no) {
        Map<String, String> selecionados = new HashMap<>();
        NUMEROS.forEach(campo -> {
            if (no.path(campo).isNumber()) {
                selecionados.put(campo, no.path(campo).toString());
            }
        });
        for (String campo : List.of("ativa", "depreciavel")) {
            if (no.path(campo).isBoolean()) {
                selecionados.put(campo, no.path(campo).toString());
            }
        }
        selecionarTexto(no, selecionados, REFERENCIAS, valor -> UUID_TEXTO.matcher(valor).matches());
        selecionarTexto(no, selecionados, DATAS, valor -> DATA_TEXTO.matcher(valor).matches());
        selecionarTexto(no, selecionados, Set.of("status", "situacao"), ESTADOS::contains);
        return selecionados;
    }

    private static void selecionarTexto(JsonNode no, Map<String, String> selecionados, Set<String> campos,
                                        Predicate<String> aceitar) {
        for (String campo : campos) {
            JsonNode valor = no.path(campo);
            if (valor.isString() && aceitar.test(valor.asString())) {
                selecionados.put(campo, valor.asString());
            }
        }
    }
}
