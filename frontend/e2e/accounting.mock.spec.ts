import { expect, test, type Page } from '@playwright/test'

const entry = { id: 'id', empresaId: 'empresa', exercicioId: 'ano', periodoId: 'mes', data: '2025-09-02',
  numero: null, origem: 'MANUAL', status: 'RASCUNHO', historico: 'Escrituração de teste', estornoDeId: null }
const account = { id: 'caixa', codigo: '1.1.01.001', descricao: 'Caixa Geral', ativa: true, tipo: 'ANALITICA', contaPaiId: null }
const synthetic = { ...account, id: 'sintetica', codigo: '1.1', descricao: 'Grupo sintético', tipo: 'SINTETICA' }
const page = (itens: object[]) => ({ pagina: 0, tamanho: 100, temProxima: false, itens })

async function simulate(browser: Page, archived = false) {
  const lines: object[] = [
    { id: 'p1', contaId: 'caixa', tipo: 'DEBITO', valor: '10.00', historico: null },
    { id: 'p2', contaId: 'caixa', tipo: 'CREDITO', valor: '10.00', historico: null },
  ]
  let pendingLine: object | undefined
  const requests: string[] = []
  await browser.route('**/api/v1/**', async route => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname.slice('/api/v1'.length)
    requests.push(request.method() + ' ' + path + url.search)
    if (path === '/auth/me') return route.fulfill({ json: { usuarioId: 'user', nome: 'Aluna', email: 'a@example.test' } })
    if (path === '/auth/csrf') return route.fulfill({ json: { token: 'teste', headerName: 'X-CSRF-TOKEN' } })
    if (path === '/empresas') return route.fulfill({ json: page([{ id: 'empresa', razaoSocial: 'Empresa fictícia', ativa: !archived }]) })
    if (path.endsWith('/exercicios')) return route.fulfill({ json: page([{ id: 'ano', ano: 2025, inicio: '2025-01-01', fim: '2025-12-31', status: 'ABERTO' }]) })
    if (path.endsWith('/periodos')) return route.fulfill({ json: [{ id: 'mes', ano: 2025, mes: 9, inicio: '2025-09-01', fim: '2025-09-30', status: 'ABERTO' }] })
    if (path.endsWith('/plano-contas')) return route.fulfill({ json: { contas: [account, synthetic] } })
    if (path.endsWith('/lancamentos/id')) return route.fulfill({ json: { lancamento: entry, partidas: lines } })
    if (path.endsWith('/partidas') && request.method() === 'POST') {
      pendingLine = { ...request.postDataJSON(), id: 'p3' }
      return route.abort()
    }
    if (path.endsWith('/diario')) return route.fulfill({ json: { lancamentos: [], totalDebitos: '0.00', totalCreditos: '0.00' } })
    if (path.endsWith('/diario/pdf')) return route.fulfill({ contentType: 'application/pdf', body: '%PDF-1.7\n%%EOF' })
    return route.fulfill({ status: 404 })
  })
  return { requests, settle: () => { if (pendingLine) lines.push(pendingLine) } }
}

test('refaz a consulta após resposta perdida e preserva a partida salva sem replay', async ({ page }) => {
  const { requests, settle } = await simulate(page)
  await page.goto('/lancamentos/empresa/id')
  const confirm = page.getByRole('button', { name: 'Confirmar lançamento' })
  await expect(confirm).toBeEnabled()
  const search = page.getByLabel('Buscar conta por código ou nome')
  await search.fill('Caixa')
  await search.press('Tab')
  await expect(page.getByLabel('Conta contábil')).toBeFocused()
  await expect(page.getByLabel('Conta contábil').locator('option')).toHaveCount(2)
  await page.getByLabel('Conta contábil').selectOption('caixa')
  await page.getByLabel('Valor', { exact: true }).fill('30,25')
  await expect(confirm).toBeDisabled()
  const save = page.getByRole('button', { name: 'Salvar partida' })
  await save.click()
  await expect(page.getByText(/ainda pode estar processando/)).toBeVisible()
  await expect(save).toBeDisabled()
  await expect(confirm).toBeDisabled()
  await expect(page.getByRole('region', { name: 'Partidas do lançamento' })).not.toContainText('30,25')
  settle()
  await page.getByRole('button', { name: 'Atualizar consulta' }).click()
  await expect(save).toBeEnabled()
  await expect(page.getByRole('region', { name: 'Partidas do lançamento' })).toContainText('30,25')
  expect(requests.filter(path => path.startsWith('POST ') && path.endsWith('/partidas'))).toHaveLength(1)
  await expect(page.getByRole('button', { name: 'Confirmar lançamento' })).toBeDisabled()
})

test('empresa arquivada conserva consulta e exporta o recorte efetivamente emitido', async ({ page }) => {
  const { requests } = await simulate(page, true)
  await page.goto('/lancamentos/empresa/id')
  await expect(page.getByText('Empresa arquivada. O lançamento está disponível para consulta.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Cancelar rascunho' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Relatórios' }).click()
  await page.getByRole('button', { name: 'Consultar relatório' }).click()
  await expect(page.getByText('Nenhum lançamento escriturado no recorte')).toBeVisible()
  await page.getByLabel('Data inicial').fill('2025-09-05')
  const downloaded = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Baixar PDF' }).click()
  await downloaded
  expect(requests.some(path => path.endsWith('/diario/pdf?inicio=2025-09-01&fim=2025-09-30'))).toBe(true)
})
