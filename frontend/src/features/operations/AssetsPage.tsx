import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ActionLink, Alert, Button, DataTable, EmptyState, Input, PageHeader } from '../../components/ui'
import { readField } from '../../hooks/use-command'
import { ContextRequired, DateValue } from '../accounting/Controls'
import { eligible } from '../accounting/model'
import { usePlan } from '../accounting/queries'
import type { Account } from '../accounting/types'
import { BatchRows, ContextDate, DecimalInput, EntryReference, MoneyValue, OpenContextHint, OpeningPicker, OperationForm,
  PlanAccount, QueryContent, ReversalResult, accountName, expenseAccounts, purchaseAccounts, readDecimal,
  useOperationalApi, useOperationalContext, useOperationalRead } from './shared'
import type { Asset, Depreciation, DepreciationBatch, Reversal } from './types'

const assets = '/patrimonio/ativos'
const assetUrl = (id: string) => assets + '/' + encodeURIComponent(id)
const parent = { label: 'Patrimônio', to: '/patrimonio' }

const assetStatus = {
  AGUARDANDO_DISPONIBILIDADE: 'Aguardando disponibilidade',
  DISPONIBILIDADE_REGISTRADA: 'Disponibilidade registrada',
  AQUISICAO_ESTORNADA: 'Aquisição estornada',
} satisfies Record<Asset['situacao'], string>

export function AssetsPage({ mode = 'catalog' }: { mode?: 'catalog' | 'acquisition' | 'opening' | 'depreciation' }) {
  const context = useOperationalContext()
  const { id } = useParams()
  const title = { catalog: 'Patrimônio', acquisition: 'Aquisição patrimonial', opening: 'Patrimônio inicial', depreciation: 'Depreciação' }[mode]
  if (!context.active) return <><PageHeader title={title} />
    {context.company ? <Alert tone="warning">O serviço patrimonial exige uma empresa ativa. Consulte o histórico pelos lançamentos e relatórios.</Alert> : <ContextRequired />}</>
  return <div className="operation-stack" key={context.scope + '/' + (id ?? '') + '/' + mode}>
    {mode === 'acquisition' || mode === 'opening' ? <AssetRegistration initial={mode === 'opening'} />
      : mode === 'depreciation' ? <DepreciationPage /> : id ? <AssetDetails id={id} /> : <AssetCatalog />}
  </div>
}

function AssetCatalog() {
  const { companyId, open } = useOperationalContext()
  const query = useOperationalRead<Asset[]>(companyId, assets)
  return <>
    <PageHeader title="Patrimônio" description="Consulte os bens, a disponibilidade para uso e a posição contábil de cada ativo."
      action={<div className="actions"><ActionLink secondary to="/patrimonio/inicial">Patrimônio inicial</ActionLink>
        {open && <ActionLink to="/patrimonio/aquisicao">Nova aquisição</ActionLink>}</div>} />
    <QueryContent query={query}>{items => items.length ?
      <DataTable label="Ativos patrimoniais" headers={['Ativo', 'Aquisição', 'Disponibilidade', 'Custo', 'Depreciação acumulada', 'Valor líquido', 'Situação']}>
        {items.map(item => <tr key={item.id}><th scope="row"><Link to={assetUrl(item.id)}>{item.codigo} · {item.descricao}</Link></th>
          <td><DateValue value={item.dataAquisicao} /></td><td>{item.dataDisponibilidade ? <DateValue value={item.dataDisponibilidade} /> : '—'}</td>
          <td className="money"><MoneyValue value={item.custoAquisicao} /></td>
          <td className="money"><MoneyValue value={item.depreciacaoAcumulada} /></td>
          <td className="money"><MoneyValue value={item.valorContabilLiquido} /></td><td>{assetStatus[item.situacao]}</td></tr>)}
      </DataTable> : <EmptyState title="Nenhum ativo cadastrado" />}</QueryContent>
  </>
}

function KnownAssetFields({ accounts, initial, depreciable, toggle }: {
  accounts: Account[]; initial: boolean; depreciable: boolean; toggle: (value: boolean) => void
}) {
  const group = accounts.find(account => account.codigo === '1.2.03')
  const candidates = accounts.filter(account => eligible(account) && account.contaPaiId === group?.id && !account.redutora
    && account.grupo === 'ATIVO' && account.natureza === 'DEVEDORA' && account.classificacaoBP === 'ATIVO_NAO_CIRCULANTE'
    && (depreciable ? accounts.some(related => related.contaReduzidaId === account.id && eligible(related)) : account.codigo === '1.2.03.001'))
  return <>
    <div className="account-two"><Input label="Código do bem" name="codigo" required /><Input label="Descrição do bem" name="descricao" required /></div>
    <label className="operation-check"><input type="checkbox" checked={depreciable} onChange={event => toggle(event.target.checked)} /> Bem depreciável</label>
    <p className="hint">No plano padrão, terrenos são não depreciáveis. A redutora do bem depreciável é determinada pelo backend a partir da conta patrimonial.</p>
    <PlanAccount key={String(depreciable)} accounts={candidates} label="Conta patrimonial" name="contaPatrimonialId" />
    <DecimalInput label={initial ? 'Custo histórico' : 'Valor de aquisição'} name={initial ? 'custoHistorico' : 'custoAquisicao'} scale={2} />
    {depreciable && <>
      <div className="account-two"><DecimalInput label="Valor residual" name="valorResidual" scale={2} initial="0,00" />
        <Input label="Vida útil total (meses)" name="vidaUtilMeses" type="number" min="1" max="2147483647" required /></div>
      <PlanAccount accounts={accounts.filter(eligible)} label="Conta de despesa de depreciação" name="contaDespesaId" codes={expenseAccounts} />
    </>}
  </>
}

function assetData(data: FormData, depreciavel: boolean) {
  return {
    codigo: readField(data, 'codigo'), descricao: readField(data, 'descricao'),
    contaPatrimonialId: readField(data, 'contaPatrimonialId'), depreciavel,
    contaDespesaId: depreciavel ? readField(data, 'contaDespesaId') : null,
    vidaUtilMeses: depreciavel ? Number(readField(data, 'vidaUtilMeses')) : null,
    valorResidual: depreciavel ? readDecimal(data, 'valorResidual', 2, true) : '0.00',
    dataAquisicao: readField(data, 'dataAquisicao'), dataDisponibilidade: readField(data, 'dataDisponibilidade') || null,
  }
}

function AssetRegistration({ initial }: { initial: boolean }) {
  const { calendar, period, companyId, open, year, years } = useOperationalContext()
  const plan = usePlan(companyId)
  const { base, http, refresh } = useOperationalApi(companyId)
  const [depreciable, toggle] = useState(true)
  const title = initial ? 'Patrimônio inicial' : 'Aquisição patrimonial'
  return <>
    <PageHeader title={title} parent={parent} description={initial
      ? 'Vincule bens anteriores à abertura confirmada. A importação não gera outra contabilização.'
      : 'A aquisição especializada registra a ficha do bem e o lançamento correspondente.'} />
    {!initial && (!open || !calendar || !period) ? <OpenContextHint /> : <QueryContent query={plan}>{chart =>
      initial ? <BatchRows
        parse={values => ({ ...assetData(values, depreciable), custoHistorico: readDecimal(values, 'custoHistorico', 2),
          depreciacaoAcumulada: depreciable ? readDecimal(values, 'depreciacaoAcumulada', 2, true) : '0.00',
          mesesConsumidos: depreciable ? Number(readField(values, 'mesesConsumidos')) : 0,
          mesAberturaJaApropriado: values.has('mesAberturaJaApropriado') })}
        label={row => `${row.codigo} · ${row.descricao}`}
        submit={bens => <OperationForm title="Importar patrimônio inicial" confirm={`Vincular ${bens.length} bem(ns) à abertura selecionada?`}
          refresh={refresh} submit={values => http.request<Asset[]>(base + '/patrimonio/saldos-iniciais', {
            method: 'POST', body: { aberturaId: readField(values, 'aberturaId'), bens },
          })} result={items => <ul>{items.map(item => <li key={item.id}><Link to={assetUrl(item.id)}>{item.descricao}</Link></li>)}</ul>}>
          <OpeningPicker company={companyId} year={year?.id ?? ''} years={years.data?.slice(0, 1).map(item => item.id) ?? []} />
        </OperationForm>}>
        <KnownAssetFields accounts={chart.contas} initial depreciable={depreciable} toggle={toggle} />
        <Input label="Data da aquisição original" name="dataAquisicao" type="date" required />
        <Input label="Data da disponibilidade (se conhecida)" name="dataDisponibilidade" type="date" />
        {depreciable && <>
          <DecimalInput label="Depreciação anterior ao LEX" name="depreciacaoAcumulada" scale={2} initial="0,00" />
          <Input label="Meses já consumidos da vida útil" name="mesesConsumidos" type="number" min="0" max="2147483647" defaultValue="0" required />
          <label className="operation-check"><input type="checkbox" name="mesAberturaJaApropriado" /> A depreciação anterior inclui o mês da abertura</label>
        </>}
      </BatchRows> : <OperationForm title="Registrar aquisição" confirm="A aquisição será contabilizada na competência selecionada." refresh={refresh}
        submit={values => http.request<Asset>(base + assets, { method: 'POST', body: {
          ...calendar, ...assetData(values, depreciable), custoAquisicao: readDecimal(values, 'custoAquisicao', 2),
          contrapartidaId: readField(values, 'contrapartidaId'), historico: readField(values, 'historico'),
        } })} result={item => <div><Link to={assetUrl(item.id)}>Consultar {item.descricao}</Link><br />
          <EntryReference company={companyId} id={item.lancamentoId} number={item.numeroContabil} /></div>}>
        <KnownAssetFields accounts={chart.contas} initial={false} depreciable={depreciable} toggle={toggle} />
        <PlanAccount accounts={chart.contas.filter(eligible)} label="Contrapartida" name="contrapartidaId" codes={purchaseAccounts} />
        <ContextDate period={period!} label="Data de aquisição" name="dataAquisicao" />
        <Input label="Disponibilidade para uso (opcional)" name="dataDisponibilidade" type="date" />
        <Input label="Histórico" name="historico" required />
      </OperationForm>}</QueryContent>}
  </>
}

function AssetDetails({ id }: { id: string }) {
  const { companyId } = useOperationalContext()
  const query = useOperationalRead<Asset>(companyId, assetUrl(id))
  return <QueryContent query={query}>{item => <AssetContent item={item} />}</QueryContent>
}

function AssetContent({ item }: { item: Asset }) {
  const { companyId, open, calendar, period, year, years } = useOperationalContext()
  const { base, http, refresh } = useOperationalApi(companyId)
  const plan = usePlan(companyId)
  const [action, setAction] = useState<'availability' | 'reverse' | 'depreciation'>()
  const [reverse, setReverse] = useState<string>()
  const live = item.apropriacoes.filter(part => !part.reversao)
  const last = live.at(-1)
  const reversal = item.apropriacoes.find(part => part.id === reverse)
  const canDepreciate = open && item.depreciavel && item.situacao === 'DISPONIBILIDADE_REGISTRADA'
    && !!period && !!item.primeiraCompetenciaLex && item.primeiraCompetenciaLex <= period.fim.slice(0, 7)
    && !live.some(part => part.periodoId === period.id)
  const reversalYear = years.data?.find(item => item.id === reversal?.exercicioId)
  const periods = useOperationalRead<import('../../types/api').Period[]>(companyId,
    '/exercicios/' + (reversalYear?.id ?? '') + '/periodos', !!reversalYear)
  const mayReverseDepreciation = reversalYear?.status === 'ABERTO' && periods.data?.some(period => period.id === reversal?.periodoId && period.status === 'ABERTO')
  const url = base + assetUrl(item.id)
  return <>
    <PageHeader title={item.descricao} parent={parent} description={item.codigo + ' · ' + (item.origem === 'AQUISICAO' ? 'Aquisição' : 'Importação') + ' · ' + assetStatus[item.situacao]} />
    <section className="card ledger-section"><h2>Ficha patrimonial</h2>
      <dl className="facts ledger-figures operation-figures">
        <div><dt>Custo de aquisição</dt><dd><MoneyValue value={item.custoAquisicao} /></dd></div>
        <div><dt>Depreciação acumulada</dt><dd><MoneyValue value={item.depreciacaoAcumulada} /></dd></div>
        <div><dt>Valor contábil líquido</dt><dd><MoneyValue value={item.valorContabilLiquido} /></dd></div>
      </dl>
      <dl className="facts">
        <div><dt>Aquisição</dt><dd><DateValue value={item.dataAquisicao} /></dd></div>
        <div><dt>Disponibilidade</dt><dd>{item.dataDisponibilidade ? <DateValue value={item.dataDisponibilidade} /> : 'Aguardando registro'}</dd></div>
        <div><dt>Valor residual</dt><dd><MoneyValue value={item.valorResidual} /></dd></div>
        <div><dt>Base depreciável</dt><dd><MoneyValue value={item.baseDepreciavel} /></dd></div>
        <div><dt>Base depreciável remanescente</dt><dd><MoneyValue value={item.baseDepreciavelRemanescente} /></dd></div>
        <div><dt>Depreciação anterior à importação</dt><dd><MoneyValue value={item.depreciacaoAcumuladaImportada} /></dd></div>
        <div><dt>Depreciação no LEX</dt><dd><MoneyValue value={item.depreciacaoApropriadaLex} /></dd></div>
        <div><dt>Vida útil</dt><dd>{item.depreciavel ? `${item.vidaUtilMeses} meses · ${item.vidaUtilRemanescenteMeses} restantes` : 'Bem não depreciável'}</dd></div>
        <div><dt>Referência contábil</dt><dd><EntryReference company={companyId} id={item.lancamentoId ?? item.lancamentoAberturaId} number={item.numeroContabil} /></dd></div>
      </dl>
      {plan.data && <dl className="facts">
        <div><dt>Conta patrimonial</dt><dd>{accountName(plan.data.contas, item.contaPatrimonialId)}</dd></div>
        <div><dt>Conta redutora</dt><dd>{accountName(plan.data.contas, item.contaRedutoraId)}</dd></div>
        <div><dt>Conta de despesa</dt><dd>{accountName(plan.data.contas, item.contaDespesaId)}</dd></div>
      </dl>}
      {item.estornoAquisicao && <ReversalResult company={companyId} reversal={item.estornoAquisicao} />}
      {open && <div className="actions">
        {item.situacao === 'AGUARDANDO_DISPONIBILIDADE' && <Button onClick={() => setAction('availability')}>Registrar disponibilidade</Button>}
        {canDepreciate && <Button onClick={() => setAction('depreciation')}>Apropriar depreciação</Button>}
        {item.origem === 'AQUISICAO' && !item.estornoAquisicao && !live.length && <Button variant="secondary" onClick={() => setAction('reverse')}>Preparar estorno da aquisição</Button>}
      </div>}
    </section>
    {action && open && period && calendar && (action === 'availability' ?
      <OperationForm key={action} title="Registrar disponibilidade para uso" confirm="A disponibilidade é registrada uma única vez e pode habilitar a apropriação."
        refresh={refresh} submit={values => http.request<Asset>(url + '/disponibilidade', { method: 'POST', body: { ...calendar, data: readField(values, 'data') } })}
        result={saved => <>Disponibilidade registrada em {saved.dataDisponibilidade && <DateValue value={saved.dataDisponibilidade} />}.</>}>
        <ContextDate period={period} label="Data da disponibilidade" minimum={item.dataAquisicao} />
      </OperationForm> : action === 'reverse' ?
        <OperationForm key={action} title="Estornar aquisição" confirm="A aquisição original será revertida contabilmente. A ficha permanecerá no histórico."
          refresh={refresh} submit={values => http.request<Reversal>(url + '/estornos', { method: 'POST', body: {
            periodoDestinoId: period.id, data: readField(values, 'data'), historico: readField(values, 'historico'),
          } })} result={saved => <ReversalResult company={companyId} reversal={saved} />}>
          <ContextDate period={period} minimum={item.dataAquisicao} /><Input label="Histórico do estorno" name="historico" required />
        </OperationForm> : <OperationForm key={action} title="Registrar apropriação individual"
          confirm={`Apropriar a depreciação de ${item.descricao} na competência selecionada do exercício ${year?.ano}?`} refresh={refresh}
          submit={() => http.request<Depreciation>(url + '/apropriacoes', { method: 'POST', body: calendar })}
          result={saved => <DepreciationResult company={companyId} item={saved} />} />)}
    {reversal && !reversal.reversao && <QueryContent query={periods}>{() => mayReverseDepreciation ?
      <OperationForm key={reversal.id} title="Estornar apropriação" confirm={`Estornar a apropriação de ${reversal.competencia}? O período poderá exigir nova apropriação.`}
        refresh={refresh} submit={values => http.request<Reversal>(base + '/patrimonio/depreciacao/apropriacoes/' + reversal.id + '/estornos', {
          method: 'POST', body: { historico: readField(values, 'historico') },
        })} result={saved => <ReversalResult company={companyId} reversal={saved} />}>
        <Input label="Histórico do estorno de depreciação" name="historico" required />
      </OperationForm> : <Alert>A competência da apropriação precisa estar aberta para o estorno.</Alert>}</QueryContent>}
    <section className="card ledger-section"><h2>Histórico de apropriações</h2>
      {item.apropriacoes.length ? <DataTable label="Apropriações do bem" headers={['Competência', 'Valor', 'Referência', 'Situação']}>
        {item.apropriacoes.map(part => <tr key={part.id}><th scope="row">{part.competencia}</th><td className="money"><MoneyValue value={part.valor} /></td>
          <td><EntryReference company={companyId} id={part.lancamentoId} number={part.numeroContabil} /></td>
          <td>{part.reversao ? <ReversalResult company={companyId} reversal={part.reversao} /> : <>
            {part.lancamentoId ? 'Apropriada' : 'Apropriada com valor zero'}
            {part.id === last?.id && <div><Button variant="secondary" onClick={() => setReverse(part.id)}>Preparar estorno da apropriação</Button></div>}</>}</td></tr>)}
      </DataTable> : <p>Nenhuma apropriação registrada.</p>}
    </section>
  </>
}

function DepreciationResult({ company, item }: { company: string; item: Depreciation }) {
  return <div>{item.competencia} · <MoneyValue value={item.valor} /> · <EntryReference company={company} id={item.lancamentoId} number={item.numeroContabil} /></div>
}

function DepreciationPage() {
  const { companyId, company, open, calendar, year, period } = useOperationalContext()
  const { base, http, refresh } = useOperationalApi(companyId)
  return <>
    <PageHeader title="Depreciação" description="O LEX usa o método linear no controle patrimonial. Consulte a ficha do ativo para apropriações individuais e estornos."
      action={<ActionLink secondary to="/patrimonio">Consultar ativos</ActionLink>} />
    {open && calendar && period && year ? <OperationForm title="Processar competência"
      confirm={`Processar a depreciação de ${company?.razaoSocial} em ${year.ano}, competência ${period.inicio.slice(0, 7)}?`} refresh={refresh}
      submit={() => http.request<DepreciationBatch>(base + '/patrimonio/depreciacao/processamentos', { method: 'POST', body: calendar })}
      result={response => <div className="ledger-section">
        <p>{response.competencia} · Total das novas apropriações <MoneyValue value={response.valorTotal} /></p>
        <p>{response.processados.length} nova(s) · {response.jaProcessados.length} já registrada(s) · {response.naoElegiveis.length} inelegível(is)</p>
        {response.processados.map(part => <DepreciationResult key={part.id} company={companyId} item={part} />)}
        {response.jaProcessados.length > 0 && <details><summary>Apropriações existentes</summary>
          {response.jaProcessados.map(part => <DepreciationResult key={part.id} company={companyId} item={part} />)}</details>}
        {response.naoElegiveis.length > 0 && <details><summary>Ativos inelegíveis e motivos</summary><ul>
          {response.naoElegiveis.map(item => <li key={item.ativoId}><Link to={assetUrl(item.ativoId)}>{item.codigo}</Link> · {item.motivo}</li>)}
        </ul></details>}
      </div>} /> : <OpenContextHint />}
  </>
}
