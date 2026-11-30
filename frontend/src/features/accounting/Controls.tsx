import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useBlocker } from 'react-router'
import { contextChangeEvent } from '../companies/context'
import { Alert, Button, Dialog, ErrorState, Input, Select, useCooldown } from '../../components/ui'
import { useCommand, readField } from '../../hooks/use-command'
import { formatMoney } from '../../lib/decimal'
import { localDate } from '../../lib/calendar'
import { accountLabel, fromCents, readAmount, totals } from './model'
import type { Account, LineInput } from './types'

export function useDraftGuard(dirty: boolean, pending = false) {
  const released = useRef(false)
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    !released.current && (dirty || pending) && currentLocation.pathname !== nextLocation.pathname)
  const warning = 'Há dados ainda não salvos. Deseja descartá-los?'

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (!pending && window.confirm(warning)) blocker.proceed()
    else blocker.reset()
  }, [blocker, pending])

  useEffect(() => {
    if (!dirty && !pending) return
    const warn = (event: BeforeUnloadEvent) => { if (!released.current) event.preventDefault() }
    const guard = (event: Event) => {
      if (!released.current && (pending || !window.confirm(warning))) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    window.addEventListener(contextChangeEvent, guard)
    return () => {
      window.removeEventListener('beforeunload', warn)
      window.removeEventListener(contextChangeEvent, guard)
    }
  }, [dirty, pending])

  return () => { released.current = true }
}

export function AccountPicker({ accounts, optional = false, error, name = 'contaId', label = 'Conta contábil' }: {
  accounts: Account[]; optional?: boolean; error?: string; name?: string; label?: string
}) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState('')
  const match = search.trim().toLocaleLowerCase('pt-BR')
  const choices = accounts.filter(account => account.id === selected || accountLabel(account).toLocaleLowerCase('pt-BR').includes(match))
  const picked = accounts.some(account => account.id === selected) ? selected : ''
  return <div className="account-picker">
    <Input label={label === 'Conta contábil' ? 'Buscar conta por código ou nome' : 'Buscar ' + label.toLocaleLowerCase('pt-BR')} type="search" value={search} onChange={event => setSearch(event.target.value)} />
    <Select label={label} name={name} required={!optional} value={picked} onChange={event => setSelected(event.target.value)}>
      <option value="">{optional ? 'Todas as contas analíticas (Razão integral)' : 'Selecione uma conta'}</option>
      {choices.map(account => <option value={account.id} key={account.id}>{accountLabel(account)}{account.ativa ? '' : ' (inativa)'}</option>)}
    </Select>
    {error && <p className="field-error" role="alert">{error}</p>}
    {choices.length === 0 && <p className="hint" role="status">Nenhuma conta disponível para esta busca.</p>}
  </div>
}

export function readLine(data: FormData): LineInput {
  return { contaId: readField(data, 'contaId'), tipo: readField(data, 'tipo') === 'CREDITO' ? 'CREDITO' : 'DEBITO',
    valor: readAmount(readField(data, 'valor')) }
}

export function LineFields({ accounts, fields, history = false }: {
  accounts: Account[]; fields: Record<string, string>; history?: boolean
}) {
  return <>
    <AccountPicker accounts={accounts} error={fields.contaId} />
    <div className="account-two">
      <Select label="Natureza da partida" name="tipo"><option value="DEBITO">Débito</option><option value="CREDITO">Crédito</option></Select>
      <Input label="Valor" name="valor" inputMode="decimal" required hint="Em reais, por exemplo 1.234,56." error={fields.valor} />
    </div>
    {history && <Input label="Histórico da partida (opcional)" name="historico" error={fields.historico} />}
  </>
}

export function BalanceSummary({ lines }: { lines: LineInput[] }) {
  const sum = totals(lines)
  return <div className="ledger-summary" aria-live="polite">
    <dl className="facts">
      <div><dt>Débitos</dt><dd>{formatMoney(fromCents(sum.debit))}</dd></div>
      <div><dt>Créditos</dt><dd>{formatMoney(fromCents(sum.credit))}</dd></div>
      <div><dt>Diferença (débitos menos créditos)</dt><dd>{formatMoney(fromCents(sum.difference))}</dd></div>
    </dl>
    <p>{sum.balanced ? 'Partidas equilibradas' : sum.difference !== 0n ? 'Partidas desbalanceadas' : 'Inclua pelo menos duas partidas'}</p>
  </div>
}

export function DateRange({ min, max, from = min, until = max }: { min: string; max: string; from?: string; until?: string }) {
  return <div className="account-two">
    <Input label="Data inicial" name="inicio" type="date" min={min} max={max} defaultValue={from} required />
    <Input label="Data final" name="fim" type="date" min={min} max={max} defaultValue={until} required />
  </div>
}

export function AccountingConfirm({ title, children, action, close, destructive }: {
  title: string; children: ReactNode; action: () => Promise<void>; close: () => void; destructive?: boolean
}) {
  const command = useCommand()
  const blocked = useCooldown(command.retryAt)
  function submit(event: FormEvent<HTMLFormElement>) {
    void command.run(event, action)
  }
  return <Dialog title={title} onClose={close} busy={command.pending}>
    {children}
    {command.error != null && <ErrorState error={command.error} />}
    <form className="actions" onSubmit={submit} aria-busy={command.pending}>
      <Button variant="secondary" onClick={close} disabled={command.pending}>Voltar</Button>
      <Button variant={destructive ? 'danger' : 'primary'} type="submit" disabled={command.pending || blocked > 0}>
        {command.pending ? 'Processando…' : title}
      </Button>
    </form>
  </Dialog>
}

export function ContextRequired({ year = false }: { year?: boolean }) {
  return <Alert>Selecione {year ? 'uma empresa e um exercício' : 'uma empresa'} no contexto contábil.</Alert>
}

export function DateValue({ value }: { value: string }) {
  return <time dateTime={value}>{localDate(value)}</time>
}
