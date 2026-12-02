import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'

async function api<T>(page: Page, path: string, status: number, method = 'GET', body?: object): Promise<T> {
  const result = await page.evaluate(async ({ path, method, body }) => {
    const headers: Record<string, string> = {}
    if (method === 'POST') {
      const csrf = await fetch('/api/v1/auth/csrf')
      if (!csrf.ok) throw new Error('CSRF indisponível.')
      const { headerName, token } = await csrf.json()
      headers[headerName] = token
    }
    if (body) headers['Content-Type'] = 'application/json'
    const response = await fetch('/api/v1' + path, { method, headers, body: body && JSON.stringify(body) })
    return { status: response.status, body: await response.json() }
  }, { path, method, body })
  expect(result.status, path).toBe(status)
  return result.body as T
}

async function searchContrapartida(page: Page) {
  const search = page.getByRole('searchbox', { name: 'Buscar contrapartida' })
  const select = page.getByRole('combobox', { name: 'Contrapartida', exact: true })
  await expect(select.locator('option')).toHaveCount(5)
  const full = await select.locator('option').allTextContents()
  expect(full.join(' ')).not.toMatch(/Terrenos|Depreciação/)
  await search.fill('FÓRNÉC')
  await expect(select.locator('option')).toHaveCount(3)
  await expect(page.getByText('2 contas encontradas. Abra a lista para escolher.')).toBeVisible()
  await expect(select).toHaveValue('')
  await search.press('Tab')
  await expect(select).toBeFocused()
  await select.selectOption({ label: '2.1.01.001 · Fornecedores Nacionais' })
  const selected = await select.inputValue()
  await search.fill('sem correspondência')
  await expect(page.getByText('Nenhuma conta disponível para esta busca.')).toBeVisible()
  await expect(select).toHaveValue(selected)
  await search.fill('1.1.01.00')
  await expect(select.locator('option').filter({ hasText: 'Caixa Geral' })).toHaveCount(1)
  await search.clear()
  await expect(select.locator('option')).toHaveCount(full.length)
}

test('HOM-002 filtra contas reais e HOM-001 apresenta o bloqueio até a regularização', async ({ page }) => {
  const tag = randomUUID().slice(0, 8)
  const credentials = { email: `lex.hom.${tag}@example.test`, senha: `Senha fictícia teste HOM ${tag}` }
  await page.goto('/login')
  await api(page, '/auth/cadastro', 201, 'POST', { nome: 'Pessoa fictícia HOM', ...credentials })
  await api(page, '/auth/login', 200, 'POST', credentials)
  const company = await api<{ id: string }>(page, '/empresas', 201, 'POST', {
    razaoSocial: 'Empresa fictícia HOM ' + tag, inicioEscrituracao: '2026-01',
  })
  const base = '/empresas/' + company.id
  const { itens: [year] } = await api<{ itens: { id: string }[] }>(page, base + '/exercicios', 200)
  assert(year)
  const exercise = base + '/exercicios/' + year.id
  const periods = await api<{ id: string; mes: number; status: string }[]>(page, exercise + '/periodos', 200)
  const january = periods.find(period => period.mes === 1)
  assert(january)
  const { contas } = await api<{ contas: { id: string; codigo: string }[] }>(page, base + '/plano-contas', 200)
  const idOf = (code: string) => {
    const id = contas.find(account => account.codigo === code)?.id
    assert(id)
    return id
  }

  await page.goto('/plano-contas')
  const search = page.getByRole('searchbox', { name: 'Buscar por código ou descrição' })
  await search.fill('DEPRECIACAO ACUM')
  await expect(page.getByRole('rowheader', { name: /Depreciação Acumulada de Edificações/ })).toBeVisible()
  await expect(page.getByRole('rowheader', { name: /Caixa Geral/ })).toHaveCount(0)
  await search.fill('1.1.01.001')
  await expect(page.getByRole('rowheader', { name: /Caixa Geral/ })).toBeVisible()
  await search.clear()
  await expect(page.getByRole('rowheader', { name: /Terrenos/ })).toBeVisible()

  const product = await api<{ id: string }>(page, base + '/estoque/produtos', 201, 'POST', {
    codigo: 'HOM-' + tag, descricao: 'Produto fictício HOM', unidade: 'UN',
  })
  await page.goto('/estoque/produtos/' + product.id)
  await page.getByRole('button', { name: 'Registrar compra' }).click()
  await searchContrapartida(page)
  await page.goto('/patrimonio/aquisicao')
  await searchContrapartida(page)

  const date = '2026-01-02'
  const entry = await api<{ id: string }>(page, base + '/lancamentos', 201, 'POST', {
    exercicioId: year.id, periodoId: january.id, data: date, historico: 'Divergência patrimonial controlada HOM',
  })
  const launch = base + '/lancamentos/' + entry.id
  await page.goto('/lancamentos/' + company.id + '/' + entry.id)
  const accountSearch = page.getByRole('searchbox', { name: 'Buscar conta por código ou nome' })
  await accountSearch.fill('terrEn')
  await expect(page.getByRole('combobox', { name: 'Conta contábil' }).locator('option')).toHaveCount(2)
  for (const [code, tipo] of [['1.2.03.001', 'DEBITO'], ['1.1.01.001', 'CREDITO']]) {
    await api(page, launch + '/partidas', 201, 'POST', { contaId: idOf(code!), tipo, valor: '1234.56' })
  }
  await api(page, launch + '/confirmacao', 200, 'POST')

  const closingPath = exercise + '/periodos/' + january.id + '/encerramento'
  await page.goto('/fechamento')
  await page.getByLabel('Competência', { exact: true }).selectOption(january.id)
  async function close(status: number) {
    await page.getByRole('button', { name: 'Encerrar competência', exact: true }).click()
    const dialog = page.getByRole('dialog')
    const response = page.waitForResponse(item => item.url().endsWith('/api/v1' + closingPath) && item.request().method() === 'POST')
    await dialog.getByRole('button', { name: 'Confirmar encerrar competência' }).click()
    const result = await response
    expect(result.status()).toBe(status)
    return { dialog, result }
  }
  const { dialog, result } = await close(409)
  expect((await result.json()).detail).toContain('DIVERGENCIA_LANCAMENTO_MANUAL')
  const alert = dialog.getByRole('alert')
  await expect(alert).toContainText('Diferença explicada por lançamento manual')
  await expect(alert).toContainText('R$ 1.234,56')
  await expect(alert).not.toContainText('DIVERGENCIA_LANCAMENTO_MANUAL')
  const periodPath = exercise + '/periodos/' + january.id
  expect((await api<{ status: string }>(page, periodPath, 200)).status).toBe('ABERTO')
  await dialog.getByRole('button', { name: 'Voltar', exact: true }).click()

  const reversal = await api<{ id: string }>(page, launch + '/estornos', 201, 'POST', {
    exercicioDestinoId: year.id, periodoDestinoId: january.id, data: date, historico: 'Regularização HOM por estorno',
  })
  await api(page, base + '/estornos/' + reversal.id + '/confirmacao', 200, 'POST')
  await close(200)
  expect((await api<{ status: string }>(page, periodPath, 200)).status).toBe('ENCERRADO')
})
