import { Link } from 'react-router'
import { Alert, DataTable, EmptyState } from '../../components/ui'
import { formatMoney } from '../../lib/decimal'
import { DateValue } from './Controls'
import { entryUrl, enumLabel, origins, statuses } from './model'
import type { Balancete, Balanco, Diario, Dre, Razao, Saldo, Saldos } from './report-types'
import type { Side } from './types'

function Money({ value }: { value: string | null }) {
  return <td className="money">{formatMoney(value)}</td>
}

function Split({ side, value }: { side: Side; value: string }) {
  return <><Money value={side === 'DEBITO' ? value : null} /><Money value={side === 'CREDITO' ? value : null} /></>
}

function saldoNatureza(saldo: Saldo) {
  return saldo.natureza ?? (saldo.valor.startsWith('-') ? 'CREDOR' : /^0+(?:\.0+)?$/.test(saldo.valor) ? 'ZERADO' : 'DEVEDOR')
}

function SaldoCell({ saldo }: { saldo: Saldo }) {
  const natureza = saldoNatureza(saldo)
  return <td className="money">{formatMoney(saldo.valor)} <small>{enumLabel(natureza)}</small></td>
}

function Figures({ values }: { values: [string, string][] }) {
  return <dl className="facts ledger-figures">{values.map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{formatMoney(amount)}</dd></div>)}</dl>
}

export function DiarioView({ report, company }: { report: Diario; company: string }) {
  return <>
    <section className="card ledger-section"><h2>Totais oficiais do Diário</h2>
      <Figures values={ [['Débitos', report.totalDebitos], ['Créditos', report.totalCreditos]] } />
    </section>
    {report.lancamentos.length === 0 && <EmptyState title="Nenhum lançamento escriturado no recorte" />}
    {report.lancamentos.map(entry => <section className="card ledger-section" key={entry.referencia.id}>
      <h2><Link to={entryUrl({ empresaId: company, id: entry.referencia.id })}>Lançamento nº {entry.referencia.numero}</Link></h2>
      <p><DateValue value={entry.data} /> · {origins[entry.origem]} · {statuses[entry.status]}</p>
      <p className="ledger-history">{entry.historico}</p>
      {entry.original && <Link to={entryUrl({ empresaId: company, id: entry.original.id })}>Original nº {entry.original.numero}</Link>}
      <DataTable label={`Partidas do lançamento ${entry.referencia.numero}`} headers={['Conta', 'Histórico da partida', 'Débito', 'Crédito']}>
        {entry.partidas.map(line => <tr key={line.id}><th scope="row">{line.codigoConta} · {line.nomeConta}</th>
          <td className="ledger-history">{line.historico ?? '—'}</td><Split side={line.tipo} value={line.valor} /></tr>)}
        <tr className="ledger-total"><th colSpan={2} scope="row">Totais do lançamento</th><Money value={entry.totalDebitos} /><Money value={entry.totalCreditos} /></tr>
      </DataTable>
    </section>)}
  </>
}

function BalanceColumns({ saldos }: { saldos: Saldos }) {
  return <><SaldoCell saldo={saldos.saldoAnterior} /><Money value={saldos.totalDebitos} />
    <Money value={saldos.totalCreditos} /><SaldoCell saldo={saldos.saldoFinal} /></>
}

export function RazaoView({ report, company }: { report: Razao | { contas: Razao[] }; company: string }) {
  const accounts = 'contas' in report ? report.contas : [report]
  if (!accounts.length) return <EmptyState title="Nenhuma conta com saldo ou movimento no recorte" />
  return <>{accounts.map(book => <section className="card ledger-section" key={book.conta.id}>
    <h2>{book.conta.codigo} · {book.conta.nome}</h2>
    <p>Natureza da conta {enumLabel(book.conta.natureza)}</p>
    <DataTable label="Saldos da conta" headers={['Saldo anterior', 'Débitos', 'Créditos', 'Saldo final']}>
      <tr className="ledger-total"><BalanceColumns saldos={book.saldos} /></tr>
    </DataTable>
    {book.movimentos.length === 0 ? <p>Sem movimentos no recorte.</p> :
      <DataTable label="Movimentos do Razão" headers={['Data', 'Lançamento', 'Histórico', 'Débito', 'Crédito', 'Saldo acumulado']}>
        {book.movimentos.map(item => <tr key={item.partidaId}><td><DateValue value={item.data} /></td>
          <th scope="row"><Link to={entryUrl({ empresaId: company, id: item.lancamentoId })}>Nº {item.numeroLancamento}</Link>
            <small>{origins[item.origem]} · {statuses[item.status]}</small></th>
          <td className="ledger-history">{item.historicoLancamento}{item.historicoPartida && <small>{item.historicoPartida}</small>}</td>
          <Split side={item.tipo} value={item.valor} /><SaldoCell saldo={item.saldoAcumulado} />
        </tr>)}
      </DataTable>}
  </section>)}</>
}

export function BalanceteView({ report }: { report: Balancete }) {
  const totals = report.totais
  const levels = new Map(report.linhas.map(({ conta }) => [conta.id, conta.contaPaiId]))
  function depth(id: string) {
    let parent = levels.get(id)
    let count = 0
    while (parent && count < levels.size) { count++; parent = levels.get(parent) }
    return count
  }
  return <>
    <section className="card ledger-section">
      <h2>Equilíbrio contábil</h2>
      <p>Saldo anterior {report.equilibrio.saldoAnterior ? 'equilibrado' : 'em diferença'} · Movimentos {report.equilibrio.movimentos ? 'equilibrados' : 'em diferença'} · Saldo final {report.equilibrio.saldoFinal ? 'equilibrado' : 'em diferença'}</p>
      <Figures values={[
        ['Anterior devedor', totals.saldoAnteriorDevedor], ['Anterior credor', totals.saldoAnteriorCredor],
        ['Débitos', totals.debitos], ['Créditos', totals.creditos],
        ['Final devedor', totals.saldoFinalDevedor], ['Final credor', totals.saldoFinalCredor],
      ]} />
    </section>
    {report.linhas.length === 0 ? <EmptyState title="Nenhuma conta com saldo ou movimento no recorte" /> :
      <DataTable label="Contas do Balancete" headers={['Conta', 'Saldo anterior', 'Débitos', 'Créditos', 'Saldo final']}>
        {report.linhas.map(({ conta, saldos }) => <tr key={conta.id} className={conta.tipo === 'SINTETICA' ? 'ledger-total' : undefined}>
          <th scope="row" style={{ paddingInlineStart: 16 + depth(conta.id) * 14 }}>
            {conta.codigo} · {conta.nome}<small>{conta.tipo === 'SINTETICA' ? 'Sintética' : 'Analítica'}{!conta.ativa && ' · Inativa'}</small>
          </th><BalanceColumns saldos={saldos} />
        </tr>)}
      </DataTable>}
  </>
}

export function BalancoView({ report }: { report: Balanco }) {
  return <>
    <section className="card ledger-section"><h2>Posição patrimonial</h2>
      <Alert tone={report.equilibrado ? 'success' : 'warning'}>{report.equilibrado ? 'Balanço equilibrado' : 'Há diferença patrimonial'}</Alert>
      <Figures values={[
        ['Ativo', report.ativo], ['Passivo', report.passivo], ['Patrimônio líquido', report.patrimonioLiquido],
        ['Patrimônio líquido escriturado', report.patrimonioLiquidoEscriturado], ['Resultado não encerrado', report.resultadoNaoEncerrado],
        ['Diferença patrimonial', report.diferencaPatrimonial],
      ]} />
    </section>
    {report.secoes.map(section => <section className="card ledger-section" key={section.classificacao}>
      <h2>{enumLabel(section.classificacao)}</h2>
      <DataTable label={enumLabel(section.classificacao)} headers={['Conta', 'Saldo contábil', 'Valor apresentado']}>
        {section.linhas.map(line => <tr key={line.conta.id}>
          <th scope="row">{line.conta.codigo} · {line.conta.nome}{line.conta.contaRedutora && <small>Conta redutora</small>}</th>
          <Money value={line.saldoContabil} /><Money value={line.valorApresentado} />
        </tr>)}
        <tr className="ledger-total"><th scope="row">Total da seção</th><td>—</td><Money value={section.total} /></tr>
      </DataTable>
    </section>)}
  </>
}

const resultRubrics = new Set(['RECEITA_LIQUIDA', 'RESULTADO_BRUTO', 'RESULTADO_OPERACIONAL', 'RESULTADO_ANTES_DOS_TRIBUTOS', 'RESULTADO_LIQUIDO'])
const dreLabel: Record<string, string> = {
  RECEITA_LIQUIDA: 'Receita líquida', DEDUCOES_RECEITA: 'Deduções da receita', RESULTADO_LIQUIDO: 'Resultado líquido',
  TRIBUTOS_SOBRE_RESULTADO: 'Tributos sobre o resultado', RESULTADO_ANTES_DOS_TRIBUTOS: 'Resultado antes dos tributos',
}
const valuesHeaders = ['Movimentos econômicos', 'Abertura importada', 'Estornos de abertura', 'Acumulado até o fim']

function DreValues({ values }: { values: Dre['linhas'][number]['valores'] }) {
  return <><Money value={values.movimentosEconomicos} /><Money value={values.aberturaImportada} />
    <Money value={values.estornosDeAbertura} /><Money value={values.acumuladoAteFim} /></>
}

export function DreView({ report }: { report: Dre }) {
  return <>
    {report.historicoAnteriorAMigracaoSemDetalhamento && <Alert tone="warning">O histórico anterior à migração não possui detalhamento neste exercício.</Alert>}
    {report.incluiAberturaNoResultadoDoIntervalo && <Alert>A apuração do intervalo inclui valores de abertura.</Alert>}
    {report.dataAberturaComResultado && <p>Data da abertura com resultado <DateValue value={report.dataAberturaComResultado} />.</p>}
    <DataTable label="Rubricas da DRE" headers={['Rubrica', 'Valor demonstrado', ...valuesHeaders]}>
      {report.linhas.map(line => <tr key={line.rubrica} className={resultRubrics.has(line.rubrica) ? 'ledger-total' : undefined}>
        <th scope="row">{dreLabel[line.rubrica] ?? enumLabel(line.rubrica)}</th>
        <Money value={line.valorDemonstrado} /><DreValues values={line.valores} />
      </tr>)}
    </DataTable>
    {report.contas.length > 0 && <details className="card ledger-section">
      <summary>Contas de resultado</summary>
      <DataTable label="Contas de resultado" headers={['Conta', 'Classificação', ...valuesHeaders]}>
        {report.contas.map(item => <tr key={item.conta.id}><th scope="row">{item.conta.codigo} · {item.conta.nome}</th>
          <td>{enumLabel(item.classificacao)}</td><DreValues values={item.valores} /></tr>)}
      </DataTable>
    </details>}
  </>
}
