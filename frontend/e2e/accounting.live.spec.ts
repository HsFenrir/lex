import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { accessibility, evidence } from './visual'

async function capture(page: Page, name: string) {
  await evidence(page, name, '13b')
}

async function line(page: Page, code: string, side: 'DEBITO' | 'CREDITO', value: string, action: string) {
  await page.getByLabel('Buscar conta por código ou nome').fill(code)
  await page.getByLabel('Conta contábil').selectOption({ label: (await page.getByLabel('Conta contábil').locator('option').last().textContent())! })
  await page.getByLabel('Natureza da partida').selectOption(side)
  await page.getByLabel('Valor', { exact: true }).fill(value)
  await page.getByRole('button', { name: action, exact: true }).click()
}

async function confirm(page: Page, label: string) {
  await page.getByRole('button', { name: label, exact: true }).click()
  await page.getByRole('dialog', { name: label }).getByRole('button', { name: label, exact: true }).click()
}

async function pdf(page: Page, name: string) {
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Baixar PDF', exact: true }).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(new RegExp('^lex-' + name + '-.*\\.pdf$'))
  const bytes = await readFile((await file.path())!)
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-')
  expect(bytes.subarray(-64).toString()).toContain('%%EOF')
}

test('escrituração, estorno, relatórios e PDFs com dados reais', async ({ page }) => {
  test.setTimeout(170_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  const email = 'lex.13b.' + randomUUID().slice(0, 8) + '@example.test'
  const failures: string[] = []
  page.on('pageerror', error => failures.push(error.message))
  page.on('response', response => {
    if (response.url().includes('/api/') && response.status() >= 400 && !response.url().endsWith('/auth/me')) {
      failures.push(response.request().method() + ' ' + new URL(response.url()).pathname + ' ' + response.status())
    }
  })
  await page.goto('/cadastro')
  await page.getByLabel('Nome', { exact: true }).fill('Aluna de Escrituração')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha', { exact: true }).fill('Senha fictícia de escrituração')
  await page.getByRole('button', { name: 'Criar conta' }).click()
  await expect(page.getByRole('status')).toContainText('Conta criada')
  await page.getByLabel('Senha', { exact: true }).fill('Senha fictícia de escrituração')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.getByRole('link', { name: 'Cadastrar empresa' }).click()
  await page.getByLabel('Razão social').fill('Comércio Didático 13B Ltda.')
  await page.locator('input[type=month]').fill('2025-09')
  const created = page.waitForResponse(response =>
    new URL(response.url()).pathname === '/api/v1/empresas' && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'Cadastrar empresa' }).click()
  expect((await created).status()).toBe(201)
  await expect(page.getByText(/^Empresa cadastrada\./)).toBeVisible()
  await expect(page.getByLabel('Competência')).toBeEnabled()
  await capture(page, 'visao-geral')
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Plano de contas' }).click()
  await page.getByLabel('Buscar por código ou descrição').fill('Caixa Geral')
  await expect(page.getByRole('row', { name: /Caixa Geral/ })).toBeVisible()
  await capture(page, 'plano-de-contas')
  await accessibility(page)
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Lançamentos', exact: true }).click()
  await page.getByRole('link', { name: 'Saldos iniciais' }).click()
  await line(page, '1.1.01.001', 'DEBITO', '1.000,00', 'Adicionar saldo')
  await line(page, '3.1.001', 'CREDITO', '1.000,00', 'Adicionar saldo')
  await page.getByLabel('Histórico', { exact: true }).fill('Abertura didática')
  await capture(page, 'abertura')
  await page.getByRole('button', { name: 'Revisar abertura' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Registrar abertura' }).click()
  await expect(page.getByText(/Abertura registrada sob o número 1/)).toBeVisible()
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Lançamentos', exact: true }).click()
  await page.getByRole('link', { name: 'Novo lançamento' }).click()
  await page.getByLabel('Data contábil').fill('2025-09-02')
  await page.getByLabel('Histórico', { exact: true }).fill('Venda didática')
  await page.getByRole('button', { name: 'Salvar rascunho' }).click()
  await expect(page.getByRole('heading', { name: 'Rascunho de lançamento' })).toBeVisible()
  await line(page, '1.1.01.001', 'DEBITO', '250,50', 'Salvar partida')
  await expect(page.getByText('Partidas desbalanceadas')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Confirmar lançamento' })).toBeDisabled()
  await capture(page, 'desbalanceado')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByLabel('Buscar conta por código ou nome').fill('Receita de Venda de Mercadorias')
  await capture(page, 'editor-mobile')
  await accessibility(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await line(page, '4.1.001', 'CREDITO', '250,50', 'Salvar partida')
  await expect(page.getByRole('button', { name: 'Confirmar lançamento' })).toBeEnabled()
  await page.getByRole('button', { name: 'Remover partida de Receita de Venda de Mercadorias' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Remover partida' }).click()
  await expect(page.getByRole('button', { name: 'Confirmar lançamento' })).toBeDisabled()
  await line(page, '4.1.001', 'CREDITO', '250,50', 'Salvar partida')
  await capture(page, 'editor-de-partidas')
  await expect(page.getByRole('button', { name: 'Confirmar lançamento' })).toBeEnabled()
  await confirm(page, 'Confirmar lançamento')
  await expect(page.getByRole('heading', { name: 'Lançamento nº 2' })).toBeVisible()
  const original = page.url()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Lançamento nº 2' })).toBeVisible()
  await capture(page, 'confirmado')
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Lançamentos', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Venda didática' })).toBeVisible()
  await capture(page, 'listagem')
  await page.getByRole('link', { name: 'Novo lançamento' }).click()
  await page.getByLabel('Histórico', { exact: true }).fill('Rascunho a cancelar')
  await page.getByRole('button', { name: 'Salvar rascunho' }).click()
  await confirm(page, 'Cancelar rascunho')
  await expect(page.getByText('Rascunho cancelado.', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Rascunho a cancelar' })).toHaveCount(0)

  await page.getByRole('link', { name: 'Relatórios', exact: true }).click()
  const documents = [
    ['diario', 'Totais oficiais do Diário', '1.250,50'],
    ['razao', 'Caixa Geral', '1.250,50'],
    ['balancete', 'Equilíbrio contábil', '1.250,50'],
    ['bp', 'Posição patrimonial', '1.250,50'],
    ['dre', 'Resultado líquido', '250,50'],
  ] as const
  for (const [kind, marker, amount] of documents) {
    await page.getByLabel('Documento contábil').selectOption(kind)
    await page.getByRole('button', { name: 'Consultar relatório' }).click()
    const result = kind === 'dre' ? page.getByRole('row', { name: /^Resultado líquido/ }) :
      page.getByRole('heading', { name: kind === 'razao' ? /Caixa Geral/ : marker }).first()
    await expect(result).toBeVisible()
    const money = new RegExp('R\\$\\s*' + amount.replace('.', '\\.'))
    if (kind === 'diario' || kind === 'balancete') {
      for (const label of ['Débitos', 'Créditos']) {
        await expect(page.locator('dl div').filter({ has: page.getByText(label, { exact: true }) }).locator('dd')).toHaveText(money)
      }
    }
    if (kind === 'razao') {
      const cash = page.locator('section').filter({ has: page.getByRole('heading', { name: /Caixa Geral/ }) })
      await expect(cash.getByRole('region', { name: 'Saldos da conta' }).locator('td').last()).toContainText(money)
    }
    if (kind === 'bp') {
      for (const label of ['Ativo', 'Patrimônio líquido', 'Diferença patrimonial']) {
        const value = label === 'Diferença patrimonial' ? /R\$\s*0,00/ : money
        await expect(page.locator('dl div').filter({ has: page.getByText(label, { exact: true }) }).locator('dd')).toHaveText(value)
      }
    }
    if (kind === 'dre') {
      await expect(page.getByRole('row', { name: /^Resultado líquido/ })).toContainText('250,50')
    }
    await capture(page, kind)
    if (kind === 'balancete' || kind === 'dre') await accessibility(page)
    if (kind === 'diario') {
      for (const [width, height] of [[1280, 720], [768, 1024]] as const) {
        await page.setViewportSize({ width, height })
        await capture(page, 'diario-' + width)
      }
      await page.setViewportSize({ width: 1440, height: 900 })
    }
    await pdf(page, kind === 'razao' ? 'razao-integral' : kind)
  }
  await page.getByLabel('Documento contábil').selectOption('razao')
  await page.getByLabel('Buscar conta por código ou nome').fill('Caixa Geral')
  await page.getByLabel('Conta contábil').selectOption({ label: '1.1.01.001 · Caixa Geral' })
  await page.getByRole('button', { name: 'Consultar relatório' }).click()
  await expect(page.getByRole('heading', { name: '1.1.01.001 · Caixa Geral' })).toBeVisible()
  await pdf(page, 'razao')
  await page.getByLabel('Documento contábil').selectOption('historico')
  await page.getByRole('button', { name: 'Preparar Histórico' }).click()
  await pdf(page, 'historico')

  for (const action of ['Cancelar estorno', 'Confirmar estorno']) {
    await page.goto(original)
    await page.getByRole('link', { name: 'Criar estorno' }).click()
    await page.getByLabel('Histórico', { exact: true }).fill('Estorno didático')
    await page.getByRole('button', { name: 'Criar rascunho de estorno' }).click()
    await expect(page.getByRole('link', { name: 'Consultar lançamento original' })).toBeVisible()
    await capture(page, 'estorno')
    await confirm(page, action)
    if (action === 'Cancelar estorno') await expect(page.getByText('Rascunho cancelado.', { exact: true })).toBeVisible()
  }
  await expect(page.getByRole('heading', { name: 'Lançamento nº 3' })).toBeVisible()
  await page.getByRole('link', { name: 'Consultar lançamento original' }).click()
  await expect(page.getByText('Estornado', { exact: true })).toBeVisible()
  expect(failures).toEqual([])
})
