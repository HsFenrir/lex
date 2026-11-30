import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ActionLink, Alert, Button, DataTable, EmptyState, Input, PageHeader, Select } from '../../components/ui'
import { readField } from '../../hooks/use-command'
import { formatDecimal } from '../../lib/decimal'
import { ContextRequired, DateValue } from '../accounting/Controls'
import { eligible } from '../accounting/model'
import { usePlan } from '../accounting/queries'
import type { EntryDetail } from '../accounting/types'
import { BatchRows, ContextDate, DecimalInput, EntryReference, MoneyValue, OpenContextHint, OpeningPicker, OperationForm,
  PlanAccount, QueryContent, ReversalResult, purchaseAccounts, readDecimal, salesAccounts, useOperationalApi,
  useOperationalContext, useOperationalRead } from './shared'
import type { Product, Reversal, StockMovement, StockResult, StockSheet } from './types'

const stock = '/estoque'
const products = stock + '/produtos'
const productUrl = (id: string) => products + '/' + encodeURIComponent(id)
const parent = { label: 'Estoque', to: stock }

export function StockPage() {
  const context = useOperationalContext()
  const { id } = useParams()
  return <StockScope key={context.scope + '/' + (id ?? '')} id={id} />
}

function StockScope({ id }: { id?: string }) {
  const { company, companyId, active } = useOperationalContext()
  if (!company) return <><PageHeader title="Estoque" /><ContextRequired /></>
  if (!active) return <><PageHeader title="Estoque" /><Alert tone="warning">O serviço de estoque exige uma empresa ativa. Consulte os lançamentos e relatórios da empresa arquivada.</Alert></>
  return id ? <ProductSheet company={companyId} id={id} /> : <Catalog company={companyId} />
}

function Catalog({ company }: { company: string }) {
  const query = useOperationalRead<Product[]>(company, products)
  const { base, http, refresh } = useOperationalApi(company)
  return <>
    <PageHeader title="Estoque" description="Cadastre produtos e consulte seus movimentos. O PEPS consome primeiro os lotes elegíveis mais antigos."
      action={<ActionLink secondary to="/estoque/inicial">Estoque inicial</ActionLink>} />
    <QueryContent query={query}>{items => items.length ? <DataTable label="Produtos cadastrados" headers={['Código', 'Descrição', 'Unidade', 'Situação']}>
      {items.map(item => <tr key={item.id}><td>{item.codigo}</td><th scope="row"><Link to={productUrl(item.id)}>{item.descricao}</Link></th>
        <td>{item.unidade}</td><td>{item.ativo ? 'Ativo' : 'Inativo'}</td></tr>)}
    </DataTable> : <EmptyState title="Nenhum produto cadastrado" />}</QueryContent>
    <OperationForm title="Cadastrar produto" confirm="Revise o código, a descrição e a unidade antes de criar o produto."
      refresh={refresh} complete={false} result={(item: Product) => <Link to={productUrl(item.id)}>Consultar {item.descricao}</Link>}
      submit={values => http.request(base + products, { method: 'POST', body: {
        codigo: readField(values, 'codigo'), descricao: readField(values, 'descricao'), unidade: readField(values, 'unidade'),
      } })}>
      <Input label="Código" name="codigo" required />
      <Input label="Descrição" name="descricao" required />
      <Input label="Unidade de medida" name="unidade" required hint="Por exemplo, UN ou KG." />
    </OperationForm>
  </>
}

function ProductSheet({ company, id }: { company: string; id: string }) {
  const query = useOperationalRead<StockSheet>(company, productUrl(id))
  return <QueryContent query={query}>{sheet => <ProductContent company={company} sheet={sheet} />}</QueryContent>
}

function ProductContent({ company, sheet }: { company: string; sheet: StockSheet }) {
  const { produto, saldo, movimentos, reversoes } = sheet
  const [action, setAction] = useState<'compras' | 'vendas'>()
  const [reverse, setReverse] = useState<string>()
  const { base, http, key, refresh } = useOperationalApi(company)
  const { calendar, open, period } = useOperationalContext()
  const plan = usePlan(company)
  const selected = movimentos.find(item => item.id === reverse)
  const reversed = new Map(reversoes.map(item => [item.operacaoOriginalId, item]))
  // A ficha vem na ordem do histórico. O servidor verifica a sequência efetiva no comando.
  const latest = movimentos.filter(item => !reversed.has(item.id) && item.lancamentoId)
    .reduce<StockMovement | undefined>((last, item) => !last || item.data >= last.data ? item : last, undefined)
  const latestEntryId = latest?.lancamentoId
  const latestEntry = useQuery({
    queryKey: [...key, 'entry', latestEntryId], enabled: open && !!latestEntryId,
    queryFn: ({ signal }) => http.request<EntryDetail>(base + '/lancamentos/' + latestEntryId, { signal }),
  })
  return <>
    <PageHeader title={produto.descricao} parent={parent} description={produto.codigo + ' · ' + produto.unidade + ' · ' + (produto.ativo ? 'Ativo' : 'Inativo')} />
    <section className="card ledger-section"><h2>Saldo consultado</h2>
      <dl className="facts"><div><dt>Quantidade</dt><dd>{formatDecimal(saldo.quantidade)} {produto.unidade}</dd></div>
        <div><dt>Valor contábil</dt><dd><MoneyValue value={saldo.valor} /></dd></div></dl>
      <p className="hint">A disponibilidade da venda é verificada pelo servidor no momento da operação.</p>
      {produto.ativo && open && <div className="actions"><Button onClick={() => setAction('compras')}>Registrar compra</Button>
        <Button variant="secondary" onClick={() => setAction('vendas')}>Registrar venda</Button></div>}
      {!open && <OpenContextHint />}
    </section>
    <OperationForm key={String(produto.ativo)} title={produto.ativo ? 'Inativar produto' : 'Ativar produto'}
      confirm="A atividade do produto muda e seu histórico permanece disponível." refresh={refresh}
      submit={() => http.request<Product>(base + productUrl(produto.id), { method: 'PATCH', body: { ativo: !produto.ativo } })}
      result={item => item.ativo ? 'Produto ativo.' : 'Produto inativo.'} />
    {action && produto.ativo && open && calendar && period && <QueryContent query={plan}>{chart => {
      const purchase = action === 'compras'
      return <OperationForm key={action} title={purchase ? 'Compra de mercadorias' : 'Venda de mercadorias'}
        confirm={`Registrar ${purchase ? 'compra' : 'venda'} de ${produto.descricao} no período selecionado e escriturar o lançamento correspondente?`}
        refresh={refresh} submit={values => http.request<StockResult>(base + stock + '/' + action, {
          method: 'POST', body: { ...calendar, produtoId: produto.id, data: readField(values, 'data'),
            quantidade: readDecimal(values, 'quantidade', 6), valorUnitario: readDecimal(values, 'valorUnitario', 8),
            historico: readField(values, 'historico'), contrapartidaId: readField(values, 'contrapartidaId') },
        })}
        result={item => <div><p>Movimento {item.movimentoId}</p><p>Quantidade: {formatDecimal(item.quantidade)}</p>
          <p>Valor comercial <MoneyValue value={item.valorComercial} /> · {purchase ? 'Custo de entrada' : 'CMV (PEPS)'} <MoneyValue value={item.custoEstoque} /></p>
          <EntryReference company={company} id={item.lancamentoId} number={item.numeroContabil} />
          <div><Button variant="secondary" onClick={() => setAction(undefined)}>Voltar à ficha</Button></div></div>}>
        <ContextDate period={period} />
        <div className="account-two"><DecimalInput label="Quantidade" name="quantidade" scale={6} />
          <DecimalInput label={purchase ? 'Custo unitário' : 'Preço unitário'} name="valorUnitario" scale={8} /></div>
        <PlanAccount accounts={chart.contas.filter(eligible)} label="Contrapartida" name="contrapartidaId"
          codes={purchase ? purchaseAccounts : salesAccounts} />
        <Input label="Histórico" name="historico" required />
      </OperationForm>
    }}</QueryContent>}
    {selected && open && period && <OperationForm key={selected.id} title="Estornar movimento"
      confirm="O backend confere o último movimento efetivo e apura as partidas de reversão." refresh={refresh}
      submit={values => http.request<Reversal>(base + stock + '/movimentos/' + selected.id + '/estornos', {
        method: 'POST', body: { periodoDestinoId: period.id, data: readField(values, 'data'), historico: readField(values, 'historico') },
      })} result={reversal => <ReversalResult company={company} reversal={reversal} />}>
      <p>Movimento de <DateValue value={selected.data} /> · {selected.tipo === 'ENTRADA' ? 'Entrada' : 'Saída'}</p>
      <EntryReference company={company} id={selected.lancamentoId} label="Lançamento original" />
      <ContextDate period={period} minimum={selected.data} /><Input label="Histórico do estorno" name="historico" required />
    </OperationForm>}
    {movimentos.length ? <DataTable label="Movimentos de estoque" headers={['Data', 'Tipo', 'Quantidade', 'Custo total', 'Referências']}>
      {movimentos.map(item => <tr key={item.id}><td><DateValue value={item.data} /></td>
        <th scope="row">{item.tipo === 'ENTRADA' ? 'Entrada' : 'Saída'}</th>
        <td>{formatDecimal(item.quantidade)}</td><td className="money"><MoneyValue value={item.valorTotal} /></td>
        <td>{item.lancamentoId && <EntryReference company={company} id={item.lancamentoId} />}
          {reversed.get(item.id) && <div><ReversalResult company={company} reversal={reversed.get(item.id)!} /></div>}
          {open && latest?.id === item.id && <QueryContent query={latestEntry}>{({ lancamento }) =>
            lancamento.origem === 'ESTOQUE' && lancamento.status === 'CONFIRMADO'
              ? <div><Button variant="secondary" onClick={() => setReverse(item.id)}>Preparar estorno</Button></div>
              : null}</QueryContent>}</td></tr>)}
    </DataTable> : <EmptyState title="Nenhum movimento registrado" />}
  </>
}

export function StockOpeningPage() {
  const { companyId, scope, active, year, years } = useOperationalContext()
  return <>
    <PageHeader title="Estoque inicial" parent={parent} description="Importe lotes da abertura confirmada. O controle auxiliar reutiliza o valor já contabilizado nessa abertura." />
    {active && year ? <StockOpening key={scope} company={companyId} year={year.id}
      first={years.data?.slice(0, 1).map(item => item.id) ?? []} /> : <ContextRequired year />}
  </>
}

function StockOpening({ company, year, first }: { company: string; year: string; first: string[] }) {
  const query = useOperationalRead<Product[]>(company, products)
  const { base, http, refresh } = useOperationalApi(company)
  return <QueryContent query={query}>{items => <BatchRows
    parse={values => ({ produtoId: readField(values, 'produtoId'), quantidade: readDecimal(values, 'quantidade', 6),
      custoUnitario: readDecimal(values, 'custoUnitario', 8) })}
    label={row => `${items.find(item => item.id === row.produtoId)?.descricao} · ${formatDecimal(row.quantidade)} × ${formatDecimal(row.custoUnitario)}`}
    submit={lotes => <OperationForm title="Importar estoque inicial" confirm={`Importar ${lotes.length} lote(s) vinculados à abertura selecionada?`}
      refresh={refresh} submit={values => http.request<StockMovement[]>(base + stock + '/saldos-iniciais', {
        method: 'POST', body: { aberturaId: readField(values, 'aberturaId'), lotes },
      })} result={records => <div>{records.length} movimento(s) de importação registrado(s). <Link to={stock}>Consultar produtos</Link></div>}>
      <OpeningPicker company={company} year={year} years={first} />
    </OperationForm>}>
    <Select label="Produto do lote" name="produtoId" required><option value="">Selecione o produto</option>
      {items.filter(item => item.ativo).map(item => <option key={item.id} value={item.id}>{item.codigo} · {item.descricao}</option>)}</Select>
    <DecimalInput label="Quantidade do lote" name="quantidade" scale={6} />
    <DecimalInput label="Custo unitário do lote" name="custoUnitario" scale={8} />
  </BatchRows>}</QueryContent>
}
