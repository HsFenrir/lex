import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { Alert, Button, ErrorState, Input, Loading, PageHeader, Select, useCooldown } from '../../components/ui'
import { readField, useCommand } from '../../hooks/use-command'
import { savePdf, readPdf } from '../../lib/pdf'
import type { FiscalYear, Period } from '../../types/api'
import { useCompanyContext, yearPath } from '../companies/context'
import { AccountPicker, ContextRequired, DateRange, DateValue } from './Controls'
import { params } from './model'
import { useAccounting, usePlan } from './queries'
import { BalanceteView, BalancoView, DiarioView, DreView, RazaoView } from './ReportViews'
import type { Reports } from './report-types'

const labels = { diario: 'Livro Diário', razao: 'Livro Razão', balancete: 'Balancete', bp: 'Balanço Patrimonial',
  dre: 'DRE', historico: 'Histórico dos lançamentos' }
type ReportKind = keyof typeof labels
type Filters = { inicio: string; fim: string; contaId?: string } | { dataBase: string }

export function ReportsPage() {
  const { company, year, period } = useCompanyContext()
  return <>
    <PageHeader title="Relatórios" description="Consulte a escrituração efetiva e exporte os documentos contábeis da empresa." />
    {company && year ? <ReportContent key={company.id + '/' + year.id + '/' + (period?.id ?? '')}
      company={company.id} year={year} period={period} /> : <ContextRequired year />}
  </>
}

function ReportContent({ company, year, period }: { company: string; year: FiscalYear; period?: Period }) {
  const [kind, setKind] = useState<ReportKind>('diario')
  const [issued, issue] = useState<Filters>()
  const [error, setError] = useState('')
  const path = yearPath(company, year.id) + '/relatorios/' + kind
  const from = period?.inicio ?? year.inicio
  const until = period?.fim ?? year.fim
  const plan = usePlan(kind === 'razao' ? company : '')
  return <>
    <form key={kind} className="card account-filters" onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      if (kind === 'bp') { setError(''); issue({ dataBase: readField(data, 'dataBase') }); return }
      const inicio = readField(data, 'inicio')
      const fim = readField(data, 'fim')
      if (inicio > fim) { setError('A data inicial deve ser anterior ou igual à final.'); return }
      setError('')
      issue({ inicio, fim, contaId: readField(data, 'contaId') })
    }}>
      <Select label="Documento contábil" value={kind} onChange={event => { setKind(event.target.value as ReportKind); issue(undefined); setError('') }}>
        {Object.entries(labels).map(([name, label]) => <option key={name} value={name}>{label}</option>)}
      </Select>
      {kind === 'bp' ? <Input label="Data-base" name="dataBase" type="date" min={year.inicio} max={year.fim} defaultValue={until} required />
        : <DateRange min={year.inicio} max={year.fim} from={from} until={until} />}
      {kind === 'razao' && plan.isPending && <Loading label="Carregando contas do Razão…" />}
      {kind === 'razao' && plan.isError && <ErrorState error={plan.error} retry={() => void plan.refetch()} />}
      {kind === 'razao' && plan.data && <AccountPicker optional accounts={plan.data.contas.filter(account => account.tipo === 'ANALITICA')} />}
      {kind === 'historico' && <Alert>O Histórico PDF inclui rascunhos persistidos do recorte. O Diário contém a escrituração efetiva. Rascunhos cancelados não constam no Histórico.</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      <div><Button type="submit" disabled={kind === 'razao' && (plan.isPending || plan.isError)}>{kind === 'historico' ? 'Preparar Histórico' : 'Consultar relatório'}</Button></div>
    </form>
    {issued && <ReportResult key={path + params(issued)} company={company} kind={kind} path={path} filters={issued} />}
  </>
}

function ReportResult({ company, kind, path, filters }: { company: string; kind: ReportKind; path: string; filters: Filters }) {
  const { key, http } = useAccounting(company)
  const query = params(filters)
  const report = useQuery({
    queryKey: [...key, 'report', path, filters], enabled: kind !== 'historico',
    queryFn: async ({ signal }) => {
      const url = path + query
      switch (kind) {
        case 'diario': return { kind, data: await http.request<Reports['diario']>(url, { signal }) }
        case 'razao': return { kind, data: await http.request<Reports['razao']>(url, { signal }) }
        case 'balancete': return { kind, data: await http.request<Reports['balancete']>(url, { signal }) }
        case 'bp': return { kind, data: await http.request<Reports['bp']>(url, { signal }) }
        case 'dre': return { kind, data: await http.request<Reports['dre']>(url, { signal }) }
        default: throw new Error('O Histórico é emitido em PDF.')
      }
    },
  })
  const data = report.data
  return <>
    <section className="card ledger-section">
      <h2>{labels[kind]}</h2>
      <p>{'dataBase' in filters ? <>Data-base <DateValue value={filters.dataBase} /></> :
        <>Recorte de <DateValue value={filters.inicio} /> a <DateValue value={filters.fim} /></>}
        {data?.kind === 'razao' && ('contas' in data.data ? ' · Integral' : ' · ' + data.data.conta.codigo + ' · ' + data.data.conta.nome)}</p>
      <div className="actions">
        {kind !== 'historico' && <Button variant="secondary" disabled={report.isFetching} onClick={() => void report.refetch()}>Atualizar relatório</Button>}
        {(kind === 'historico' || report.isSuccess) && <PdfButton company={company} path={path + '/pdf' + query} />}
      </div>
    </section>
    {kind !== 'historico' && report.isPending && <Loading label="Consultando relatório…" />}
    {report.isError && <ErrorState error={report.error} retry={() => void report.refetch()} />}
    {data?.kind === 'diario' && <DiarioView report={data.data} company={company} />}
    {data?.kind === 'razao' && <RazaoView report={data.data} company={company} />}
    {data?.kind === 'balancete' && <BalanceteView report={data.data} />}
    {data?.kind === 'bp' && <BalancoView report={data.data} />}
    {data?.kind === 'dre' && <DreView report={data.data} />}
  </>
}

function PdfButton({ company, path }: { company: string; path: string }) {
  const { http } = useAccounting(company)
  const command = useCommand()
  const blocked = useCooldown(command.retryAt)
  return <form aria-busy={command.pending} onSubmit={event => void command.run(event, async () => {
    const pdf = await http.request<Awaited<ReturnType<typeof readPdf>>>(path, { binary: true })
    savePdf(pdf)
  })}>
    <Button type="submit" disabled={command.pending || blocked > 0}>
      <Download size={17} aria-hidden /> {command.pending ? 'Gerando PDF…' : 'Baixar PDF'}
    </Button>
    {command.error != null && <ErrorState error={command.error} />}
  </form>
}
