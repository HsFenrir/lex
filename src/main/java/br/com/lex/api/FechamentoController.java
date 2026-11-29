package br.com.lex.api;

import br.com.lex.application.contabil.dto.ConciliacaoOperacional;
import br.com.lex.application.contabil.service.ConciliacaoOperacionalService;
import br.com.lex.application.contabil.service.FechamentoContabilService.ExercicioEncerrado;
import br.com.lex.application.contabil.service.FechamentoContabilService.PeriodoEncerrado;
import br.com.lex.application.contabil.service.FechamentoContabilService;
import java.time.LocalDate;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import static br.com.lex.api.ApiContabil.usuarioId;

@RestController
@RequestMapping(ApiContabil.BASE + "/empresas/{empresaId}/exercicios/{exercicioId}")
@RequiredArgsConstructor
class FechamentoController {

    private final ConciliacaoOperacionalService conciliacao;
    private final FechamentoContabilService fechamento;

    @GetMapping("/conciliacao")
    ConciliacaoOperacional conciliar(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("exercicioId") UUID exercicioId,
            @RequestParam("dataBase") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataBase) {
        return conciliacao.conciliar(empresaId, usuarioId(), exercicioId, dataBase);
    }

    @PostMapping("/periodos/{periodoId}/encerramento")
    PeriodoEncerrado encerrarPeriodo(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("exercicioId") UUID exercicioId,
            @PathVariable("periodoId") UUID periodoId) {
        return fechamento.encerrarPeriodo(empresaId, usuarioId(), exercicioId, periodoId);
    }

    @PostMapping("/encerramento")
    ExercicioEncerrado encerrarExercicio(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("exercicioId") UUID exercicioId) {
        return fechamento.encerrarExercicio(empresaId, usuarioId(), exercicioId);
    }
}
