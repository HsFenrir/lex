package br.com.lex.application.contabil.service;

import br.com.lex.application.contabil.dto.LancamentoConsultado.Detalhe;
import br.com.lex.application.contabil.dto.LancamentoConsultado.Partida;
import br.com.lex.application.contabil.dto.LancamentoConsultado.Resumo;
import br.com.lex.application.contabil.dto.Pagina;
import br.com.lex.domain.contabil.enums.StatusLancamento;
import br.com.lex.domain.contabil.ErroContabil.RecursoIndisponivel;
import br.com.lex.domain.contabil.repository.LancamentoContabilRepository;
import br.com.lex.domain.contabil.repository.PartidaContabilRepository;
import br.com.lex.domain.contabil.repository.PeriodoContabilRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
public class LancamentoConsultaService {

    private final ConsultaContabil acesso;
    private final PeriodoContabilRepository periodos;
    private final LancamentoContabilRepository lancamentos;
    private final PartidaContabilRepository partidas;

    public Pagina<Resumo> listar(UUID empresaId, UUID usuarioId, UUID exercicioId, UUID periodoId,
                                 StatusLancamento status, LocalDate inicio, LocalDate fim, Pageable pagina) {
        autorizarHistorico(empresaId, usuarioId);
        var exercicio = acesso.exercicioDaEmpresa(empresaId, exercicioId);
        if (periodoId != null && !periodos.existsByIdAndEmpresaIdAndExercicioId(periodoId, empresaId, exercicioId)) {
            throw new RecursoIndisponivel("Competência não encontrada no exercício da empresa.");
        }
        LocalDate de = inicio == null ? exercicio.getDataInicio() : inicio;
        LocalDate ate = fim == null ? exercicio.getDataFim() : fim;
        ConsultaContabil.validarIntervalo(exercicio, de, ate);

        return Pagina.de(lancamentos.listar(empresaId, exercicioId, periodoId, status, de, ate, pagina)
                .map(Resumo::de));
    }

    public Detalhe consultar(UUID empresaId, UUID usuarioId, UUID lancamentoId) {
        autorizarHistorico(empresaId, usuarioId);
        var lancamento = lancamentos.findByIdAndEmpresaId(lancamentoId, empresaId)
                .orElseThrow(() -> new RecursoIndisponivel("Lançamento não encontrado na empresa."));
        var itens = partidas.findAllProjetadasByLancamentoIdOrderByIdAsc(lancamentoId).stream()
                .map(partida -> new Partida(partida.getId(), partida.getContaContabilId(), partida.getTipo(),
                        partida.getValor(), partida.getHistorico()))
                .toList();
        return new Detalhe(Resumo.de(lancamento), itens);
    }

    private void autorizarHistorico(UUID empresaId, UUID usuarioId) {
        acesso.usuarioAtivo(usuarioId);
        var empresa = acesso.empresaDoUsuario(empresaId, usuarioId);
        if (empresa.getArquivadaEm() == null) {
            acesso.validarEmpresaAtiva(empresa);
        }
    }
}
