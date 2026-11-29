package br.com.lex.api;

import br.com.lex.application.contabil.service.BalanceteService;
import br.com.lex.application.contabil.service.BalancoPatrimonialService;
import br.com.lex.application.contabil.service.DreService;
import br.com.lex.application.contabil.service.LancamentoConsultaService;
import br.com.lex.application.contabil.service.LivroDiarioService;
import br.com.lex.application.contabil.service.LivroRazaoService;
import br.com.lex.infrastructure.pdf.RelatoriosPdf;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.UUID;

import static br.com.lex.api.ApiContabil.usuarioId;

@RestController
@RequestMapping(ApiContabil.BASE + "/empresas/{empresaId}/exercicios/{exercicioId}/relatorios")
@RequiredArgsConstructor
class RelatoriosPdfController {

    private final LancamentoConsultaService lancamentos;
    private final LivroDiarioService diario;
    private final LivroRazaoService razao;
    private final BalanceteService balancete;
    private final BalancoPatrimonialService balanco;
    private final DreService dre;
    private final RelatoriosPdf pdf;

    @GetMapping(path = "/historico/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    ResponseEntity<byte[]> historico(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("exercicioId") UUID exercicioId,
            @RequestParam(name = "inicio", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam(name = "fim", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return resposta("historico", exercicioId,
                pdf.historico(lancamentos.historicoIntegral(empresaId, usuarioId(), exercicioId, inicio, fim)));
    }

    @GetMapping(path = "/diario/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    ResponseEntity<byte[]> diario(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("exercicioId") UUID exercicioId,
            @RequestParam("inicio") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam("fim") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return resposta("diario", exercicioId,
                pdf.diario(diario.emitir(empresaId, usuarioId(), exercicioId, inicio, fim)));
    }

    @GetMapping(path = "/razao/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    ResponseEntity<byte[]> razao(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("exercicioId") UUID exercicioId,
            @RequestParam("inicio") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam("fim") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim,
            @RequestParam(name = "contaId", required = false) UUID contaId) {
        return resposta(contaId == null ? "razao-integral" : "razao-" + contaId, exercicioId,
                pdf.razao(razao.emitirIdentificado(empresaId, usuarioId(), exercicioId, inicio, fim, contaId)));
    }

    @GetMapping(path = "/balancete/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    ResponseEntity<byte[]> balancete(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("exercicioId") UUID exercicioId,
            @RequestParam("inicio") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam("fim") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return resposta("balancete", exercicioId,
                pdf.balancete(balancete.emitir(empresaId, usuarioId(), exercicioId, inicio, fim)));
    }

    @GetMapping(path = "/bp/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    ResponseEntity<byte[]> balanco(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("exercicioId") UUID exercicioId,
            @RequestParam("dataBase") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataBase) {
        return resposta("bp", exercicioId,
                pdf.balanco(balanco.emitir(empresaId, usuarioId(), exercicioId, dataBase)));
    }

    @GetMapping(path = "/dre/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    ResponseEntity<byte[]> dre(
            @PathVariable("empresaId") UUID empresaId,
            @PathVariable("exercicioId") UUID exercicioId,
            @RequestParam("inicio") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam("fim") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return resposta("dre", exercicioId,
                pdf.dre(dre.emitir(empresaId, usuarioId(), exercicioId, inicio, fim)));
    }

    private static ResponseEntity<byte[]> resposta(String relatorio, UUID exercicioId, byte[] documento) {
        var nome = "lex-" + relatorio + "-" + exercicioId + ".pdf";
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .contentLength(documento.length)
                .cacheControl(CacheControl.noStore())
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(nome).build().toString())
                .body(documento);
    }
}
