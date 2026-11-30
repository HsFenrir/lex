import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ActionLink, Alert, Button, DataTable, ErrorState, Input, Loading, PageHeader, useCooldown } from '../../components/ui'
import { readField, useCommand } from '../../hooks/use-command'
import { WriteOutcomeUnknown } from '../../lib/http'
import { formatMoney } from '../../lib/decimal'
import { yearPath, useCompanyContext } from '../companies/context'
import type { Company, FiscalYear, Period } from '../../types/api'
import { AccountingConfirm, BalanceSummary, ContextRequired, DateValue, LineFields, readLine, useDraftGuard } from './Controls'
import { entriesParent } from './EntriesPage'
import { accountLabel, eligible, entryUrl, openingReady } from './model'
import { useAccounting, useOpeningEligibility, usePlan } from './queries'
import type { Entry, LineInput, OpeningResult } from './types'

export function EntryFormPage({ opening = false }: { opening?: boolean }) {
  const { company, year, period, years } = useCompanyContext()
  const first = !!year && !!years.data && !years.data.some(other => other.ano < year.ano)
  return <>
    <PageHeader title={opening ? 'Saldos iniciais' : 'Novo lançamento'} parent={entriesParent}
      description={opening ? 'Importe os saldos anteriores quando houver uma posição contábil a registrar.' : 'Salve o cabeçalho. Depois, inclua as partidas no rascunho.'} />
    {!company || !year || !period ? <ContextRequired year /> :
      !company.ativa || year.status !== 'ABERTO' || period.status !== 'ABERTO' ? <Alert>Selecione uma empresa ativa, um exercício aberto e uma competência aberta.</Alert> :
      opening && !first ? <Alert>A abertura manual é permitida apenas no primeiro exercício da empresa.</Alert> :
      opening ? <OpeningForm key={company.id + period.id} company={company} year={year} period={period} /> :
        <DraftForm key={company.id + period.id} company={company} year={year} period={period} />}
  </>
}

export function DraftForm({ company, year, period, original }: {
  company: Company; year: FiscalYear; period: Period; original?: Entry
}) {
  const { http, base, invalidate } = useAccounting(company.id)
  const command = useCommand()
  const blocked = useCooldown(command.retryAt)
  const uncertain = command.error instanceof WriteOutcomeUnknown
  const navigate = useNavigate()
  const [dirty, setDirty] = useState(false)
  const from = original && original.data > period.inicio ? original.data : period.inicio
  const release = useDraftGuard(dirty, command.pending)
  if (from > period.fim) return <Alert>Escolha uma competência de destino igual ou posterior à data do lançamento original.</Alert>
  return <form className="card form-card form" aria-busy={command.pending} onChange={() => setDirty(true)} onSubmit={event => {
    if (uncertain) { event.preventDefault(); return }
    void command.run(event, async data => {
    const inputs = { data: readField(data, 'data'), historico: readField(data, 'historico') }
    const entry = await http.request<Entry>(base + '/lancamentos' + (original ? '/' + original.id + '/estornos' : ''), {
      method: 'POST', body: original
        ? { ...inputs, exercicioDestinoId: year.id, periodoDestinoId: period.id }
        : { ...inputs, exercicioId: year.id, periodoId: period.id },
    })
    release()
    setDirty(false)
    void invalidate()
    navigate(entryUrl(entry), { replace: true })
    })
  }}>
    <p><strong>{company.razaoSocial}</strong> · {year.ano} · <DateValue value={period.inicio} /> a <DateValue value={period.fim} /></p>
    {original && <Alert>As partidas serão invertidas pelo LEX. A escrituração muda após a confirmação do estorno.</Alert>}
    {command.error != null && <ErrorState error={command.error} />}
    {uncertain && <Alert tone="warning">O envio pode ainda estar em processamento. Consulte a listagem antes de abrir um novo formulário.</Alert>}
    <fieldset disabled={command.pending} className="form clean-fieldset">
      <Input label="Data contábil" name="data" type="date" min={from} max={period.fim} defaultValue={from} required error={command.fields.data} />
      <Input label="Histórico" name="historico" required error={command.fields.historico} />
      <div className="actions">
        <Button type="submit" disabled={blocked > 0 || uncertain}>{original ? 'Criar rascunho de estorno' : 'Salvar rascunho'}</Button>
        <ActionLink secondary to={original ? entryUrl(original) : '/lancamentos'}>Voltar aos lançamentos</ActionLink>
      </div>
    </fieldset>
  </form>
}

function OpeningForm({ company, year, period }: { company: Company; year: FiscalYear; period: Period }) {
  const { http, invalidate } = useAccounting(company.id)
  const plan = usePlan(company.id)
  const command = useCommand()
  const blocked = useCooldown(command.retryAt)
  const [lines, setLines] = useState<LineInput[]>([])
  const [snapshot, setSnapshot] = useState<{ data: string; historico: string }>()
  const [dirty, setDirty] = useState(false)
  const [result, setResult] = useState<OpeningResult>()
  const [uncertain, setUncertain] = useState(false)
  const check = useOpeningEligibility(company.id, year.id, true)
  useDraftGuard(dirty && !result)
  if (result) return <Alert tone="success">Abertura registrada sob o número {result.numero}.{' '}
    <ActionLink to={entryUrl({ empresaId: company.id, id: result.lancamentoId })}>Consultar lançamento</ActionLink></Alert>
  if (check.isPending || plan.isPending) return <Loading />
  if (uncertain) return <Alert tone="warning">A abertura pode ainda estar em processamento. Consulte os lançamentos do exercício para verificar se foi registrada.{' '}
    <ActionLink to="/lancamentos">Consultar lançamentos</ActionLink></Alert>
  if (check.isError || plan.isError) return <ErrorState error={check.error ?? plan.error} retry={() => { void check.refetch(); void plan.refetch() }} />
  if (!check.data) return <Alert>Já há movimentos escriturados neste exercício. Consulte os lançamentos registrados.</Alert>

  const accounts = plan.data.contas
  return <>
    <Alert>Empresas sem saldos anteriores podem começar pelos lançamentos. Saldos operacionais de estoque e patrimônio serão tratados nos módulos próprios.</Alert>
    <section className="card form-card">
      <h2>Contas e saldos</h2>
      <p>Empresa <strong>{company.razaoSocial}</strong> · Exercício {year.ano}</p>
      {command.error != null && <ErrorState error={command.error} />}
      <form className="form" onChange={() => setDirty(true)} onSubmit={event => void command.run(event, async data => {
        const line = readLine(data)
        if (!line.contaId || lines.some(existing => existing.contaId === line.contaId)) return
        setDirty(true)
        setLines(current => [...current, line])
        event.currentTarget?.reset()
      })}>
        <LineFields key={lines.length} accounts={accounts.filter(account => eligible(account) && !lines.some(line => line.contaId === account.id))} fields={command.fields} />
        <div><Button variant="secondary" type="submit" disabled={command.pending || blocked > 0}>Adicionar saldo</Button></div>
      </form>
      {lines.length > 0 && <DataTable label="Saldos a registrar" headers={['Conta', 'Natureza', 'Valor', 'Ação']}>
        {lines.map(line => {
          const account = accounts.find(item => item.id === line.contaId)
          return <tr key={line.contaId}><th scope="row">{account ? accountLabel(account) : line.contaId}</th>
            <td>{line.tipo === 'DEBITO' ? 'Débito' : 'Crédito'}</td><td className="money">{formatMoney(line.valor)}</td>
            <td><Button variant="secondary" onClick={() => setLines(current => current.filter(item => item !== line))}>Remover</Button></td></tr>
        })}
      </DataTable>}
      <BalanceSummary lines={lines} />
    </section>
    <form className="card form-card form" onChange={() => setDirty(true)} onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      if (openingReady(lines)) setSnapshot({ data: readField(data, 'data'), historico: readField(data, 'historico') })
    }}>
      <Input label="Data contábil" name="data" type="date" min={period.inicio} max={period.fim} defaultValue={period.inicio} required />
      <Input label="Histórico" name="historico" required />
      <div className="actions"><Button type="submit" disabled={!openingReady(lines)}>Revisar abertura</Button>
        <ActionLink secondary to="/lancamentos">Voltar aos lançamentos</ActionLink></div>
    </form>
    {snapshot && <AccountingConfirm title="Registrar abertura" close={() => setSnapshot(undefined)} action={async () => {
      try {
        const saved = await http.request<OpeningResult>(yearPath(company.id, year.id) + '/saldos-iniciais', {
          method: 'POST', body: { ...snapshot, periodoId: period.id, saldos: lines },
        })
        setResult(saved)
      } catch (error) {
        if (!(error instanceof WriteOutcomeUnknown)) throw error
        setUncertain(true)
      }
      setDirty(false)
      setSnapshot(undefined)
      void invalidate()
    }}>
      <p><DateValue value={snapshot.data} /> · {snapshot.historico} · {lines.length} contas</p>
      <BalanceSummary lines={lines} />
    </AccountingConfirm>}
  </>
}
