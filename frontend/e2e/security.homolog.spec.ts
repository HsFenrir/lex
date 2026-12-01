import { randomUUID } from 'node:crypto'
import { expect, test, type APIRequestContext } from '@playwright/test'

const api = '/api/v1'

async function csrf(request: APIRequestContext): Promise<{ token: string; headerName: string }> {
  const response = await request.get(api + '/auth/csrf')
  expect(response.status()).toBe(200)
  return response.json()
}

async function login(request: APIRequestContext) {
  const email = `lex.14b.${randomUUID()}@example.test`
  const senha = `Senha fictícia de homologação ${randomUUID()}`
  const cadastro = await csrf(request)
  const registered = await request.post(api + '/auth/cadastro', {
    headers: { [cadastro.headerName]: cadastro.token },
    data: { nome: 'Pessoa fictícia da homologação', email, senha },
  })
  expect(registered.status()).toBe(201)
  const antes = await csrf(request)
  const loggedIn = await request.post(api + '/auth/login', {
    headers: { [antes.headerName]: antes.token },
    data: { email, senha },
  })
  expect(loggedIn.status()).toBe(200)
  return antes
}

test('HTTPS mantém sessão segura, valida CSRF e isola empresas entre contas', async ({ page, browser, baseURL }) => {
  const antes = await login(page.request)
  const atributos = (await page.context().cookies()).map(({ name, secure, httpOnly, sameSite }) => (
    { name, secure, httpOnly, sameSite }
  ))
  expect(atributos).toEqual(expect.arrayContaining([
    expect.objectContaining({ name: 'LEXSESSION', secure: true, httpOnly: true, sameSite: 'Lax' }),
  ]))

  const dados = {
    razaoSocial: `Empresa fictícia HTTPS ${randomUUID().slice(0, 8)}`,
    inicioEscrituracao: '2026-01',
  }
  for (const headers of [{}, { [antes.headerName]: antes.token }]) {
    const denied = await page.request.post(api + '/empresas', { headers, data: dados })
    expect(denied.status()).toBe(403)
    expect((await denied.json()).code).toBe('ACESSO_PROIBIDO')
  }
  const depois = await csrf(page.request)
  const created = await page.request.post(api + '/empresas', {
    headers: { [depois.headerName]: depois.token }, data: dados,
  })
  expect(created.status()).toBe(201)
  const location = created.headers().location
  if (!location || !/\/api\/v1\/empresas\/[0-9a-f-]{36}$/.test(location)) {
    throw new Error('A criação não retornou o caminho da empresa.')
  }
  const path = new URL(location, baseURL).pathname
  expect((await page.request.get(path)).status()).toBe(200)

  const outra = await browser.newContext({ baseURL })
  try {
    await login(outra.request)
    const denied = await outra.request.get(path)
    expect(denied.status()).toBe(404)
    expect((await denied.json()).code).toBe('RECURSO_INDISPONIVEL')
  } finally {
    await outra.close()
  }

  const response = await page.goto('/relatorios')
  expect(response?.status()).toBe(200)
  await expect(page).toHaveURL(/\/relatorios$/)
  await page.reload()
  await expect(page).toHaveURL(/\/relatorios$/)
  expect((await page.request.get(api + '/auth/me')).status()).toBe(200)

  const logout = await page.request.post(api + '/auth/logout', {
    headers: { [depois.headerName]: depois.token },
  })
  expect(logout.status()).toBe(204)
  expect((await page.request.get(api + '/auth/me')).status()).toBe(401)
})
