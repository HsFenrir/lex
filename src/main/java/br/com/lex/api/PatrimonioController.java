package br.com.lex.api;

import br.com.lex.application.contabil.dto.ApropriacaoDepreciacao;
import br.com.lex.application.contabil.dto.AquisicaoAtivo;
import br.com.lex.application.contabil.dto.FichaAtivo;
import br.com.lex.application.contabil.dto.ProcessamentoDepreciacao;
import br.com.lex.application.contabil.dto.ReversaoOperacional;
import br.com.lex.application.contabil.dto.SaldoInicialPatrimonial.Bem;
import br.com.lex.application.contabil.dto.SaldoInicialPatrimonial;
import br.com.lex.application.contabil.service.AtivoPatrimonialService;
import br.com.lex.application.contabil.service.DepreciacaoService;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

import static br.com.lex.api.ApiContabil.usuarioId;

@RestController
@RequestMapping(ApiContabil.BASE + "/empresas/{empresaId}/patrimonio")
@RequiredArgsConstructor
class PatrimonioController {

    private final AtivoPatrimonialService ativos;
    private final DepreciacaoService depreciacao;

    @GetMapping("/ativos")
    List<FichaAtivo> listar(@PathVariable("empresaId") UUID empresaId) {
        return ativos.listar(empresaId, usuarioId());
    }

    @GetMapping("/ativos/{ativoId}")
    FichaAtivo consultar(@PathVariable("empresaId") UUID empresaId, @PathVariable("ativoId") UUID ativoId) {
        return ativos.consultar(empresaId, usuarioId(), ativoId);
    }

    @PostMapping("/ativos")
    ResponseEntity<FichaAtivo> adquirir(
            @PathVariable("empresaId") UUID empresaId,
            @Valid @RequestBody Aquisicao dados) {
        var resultado = ativos.registrarAquisicao(dados.comando(empresaId, usuarioId()));
        return ResponseEntity.created(UriComponentsBuilder.fromPath(ApiContabil.BASE + "/empresas/{empresaId}/patrimonio/ativos/{id}")
                .buildAndExpand(empresaId, resultado.id()).toUri()).body(resultado);
    }

    @PostMapping("/ativos/{ativoId}/disponibilidade")
    FichaAtivo disponibilizar(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("ativoId") UUID ativoId,
            @Valid @RequestBody Disponibilidade dados) {
        return ativos.registrarDisponibilidade(empresaId, usuarioId(), dados.exercicioId(), dados.periodoId(),
                ativoId, dados.data());
    }

    @PostMapping("/saldos-iniciais")
    @ResponseStatus(HttpStatus.CREATED)
    List<FichaAtivo> importar(@PathVariable("empresaId") UUID empresaId, @Valid @RequestBody Importacao dados) {
        return ativos.importarSaldoInicial(new SaldoInicialPatrimonial(empresaId, usuarioId(), dados.aberturaId(),
                dados.bens().stream().map(BemEntrada::comando).toList()));
    }

    @PostMapping("/ativos/{ativoId}/estornos")
    @ResponseStatus(HttpStatus.CREATED)
    ReversaoOperacional estornarAquisicao(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("ativoId") UUID ativoId,
            @Valid @RequestBody ReversaoEntrada dados) {
        return ativos.estornarAquisicao(empresaId, usuarioId(), ativoId, dados.periodoDestinoId(),
                dados.data(), dados.historico());
    }

    @PostMapping("/ativos/{ativoId}/apropriacoes")
    @ResponseStatus(HttpStatus.CREATED)
    ApropriacaoDepreciacao apropriar(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("ativoId") UUID ativoId,
            @Valid @RequestBody CompetenciaEntrada dados) {
        return depreciacao.apropriar(empresaId, usuarioId(), dados.exercicioId(), dados.periodoId(), ativoId);
    }

    @PostMapping("/depreciacao/processamentos")
    ProcessamentoDepreciacao processar(
            @PathVariable("empresaId") UUID empresaId,
            @Valid @RequestBody CompetenciaEntrada dados) {
        return depreciacao.processarCompetencia(empresaId, usuarioId(), dados.exercicioId(), dados.periodoId());
    }

    @PostMapping("/depreciacao/apropriacoes/{apropriacaoId}/estornos")
    @ResponseStatus(HttpStatus.CREATED)
    ReversaoOperacional estornarApropriacao(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("apropriacaoId") UUID apropriacaoId,
            @Valid @RequestBody Historico dados) {
        return depreciacao.estornarApropriacao(empresaId, usuarioId(), apropriacaoId, dados.historico());
    }

    record Aquisicao(@NotNull UUID exercicioId, @NotNull UUID periodoId,
                     @NotBlank String codigo, @NotBlank String descricao, @NotNull UUID contaPatrimonialId,
                     @NotNull UUID contrapartidaId, @NotNull LocalDate dataAquisicao, LocalDate dataDisponibilidade,
                     @NotNull @Positive BigDecimal custoAquisicao, @NotNull Boolean depreciavel,
                     @NotNull @PositiveOrZero BigDecimal valorResidual, @Positive Integer vidaUtilMeses,
                     UUID contaDespesaId, @NotBlank @Pattern(regexp = TEXTO_SEM_NUL) String historico) implements EntradaApi {
        AquisicaoAtivo comando(UUID empresaId, UUID usuarioId) {
            return new AquisicaoAtivo(empresaId, usuarioId, exercicioId, periodoId, codigo, descricao,
                    contaPatrimonialId, contrapartidaId, dataAquisicao, dataDisponibilidade, custoAquisicao,
                    depreciavel, valorResidual, vidaUtilMeses, contaDespesaId, historico);
        }
    }

    record Disponibilidade(@NotNull UUID exercicioId, @NotNull UUID periodoId, @NotNull LocalDate data)
            implements EntradaApi {}

    record CompetenciaEntrada(@NotNull UUID exercicioId, @NotNull UUID periodoId) implements EntradaApi {}

    record Historico(@NotBlank @Pattern(regexp = TEXTO_SEM_NUL) String historico) implements EntradaApi {}

    record Importacao(@NotNull UUID aberturaId, @NotEmpty List<@NotNull @Valid BemEntrada> bens)
            implements EntradaApi {}

    record BemEntrada(@NotBlank String codigo, @NotBlank String descricao, @NotNull UUID contaPatrimonialId,
                      UUID contaDespesaId, @NotNull LocalDate dataAquisicao, LocalDate dataDisponibilidade,
                      @NotNull @Positive BigDecimal custoHistorico, @NotNull Boolean depreciavel,
                      @NotNull @PositiveOrZero BigDecimal valorResidual, @Positive Integer vidaUtilMeses,
                      @NotNull @PositiveOrZero BigDecimal depreciacaoAcumulada,
                      @NotNull @PositiveOrZero Integer mesesConsumidos, @NotNull Boolean mesAberturaJaApropriado) {

        Bem comando() {
            return new Bem(codigo, descricao, contaPatrimonialId, contaDespesaId, dataAquisicao, dataDisponibilidade,
                    custoHistorico, depreciavel, valorResidual, vidaUtilMeses, depreciacaoAcumulada, mesesConsumidos,
                    mesAberturaJaApropriado);
        }
    }
}
