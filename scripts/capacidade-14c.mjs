import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { setTimeout as wait } from 'node:timers/promises'

const publicWave = process.argv.includes('--https-30')
const https = publicWave || process.argv.includes('--https')
const origin = https ? 'https://lex.tailb867df.ts.net' : 'http://127.0.0.1:18082'
const tag = 'LEX-14C-' + randomUUID().slice(0, 12)
const directory = fileURLToPath(new URL('../target/', import.meta.url))
const findings = { tag, origin, scenarios: [], fixtures: [], integrity: [], resources: [] }
const powershell = ['-NoProfile', '-NonInteractive']
const guard = fileURLToPath(new URL('./preflight-homolog.ps1', import.meta.url))
const date = '2026-01-02'
const range = '?inicio=2026-01-01&fim=2026-01-31'
let phase
let active = 0
let stopReason
let sent = 0
let deadline = Infinity

function verifyTarget() {
  execFileSync('powershell.exe', [...powershell, '-File', guard, ...(https ? ['-Https'] : [])], {
    stdio: 'inherit', timeout: 25000,
  })
}

async function sample() {
  const command = String.raw`
    $ErrorActionPreference='Stop'
    $os=Get-CimInstance Win32_OperatingSystem
    $cpu=Get-CimInstance Win32_Processor
    $page=Get-CimInstance Win32_PageFileUsage -ErrorAction SilentlyContinue
    $l=@(Get-NetTCPConnection -State Listen | Where-Object LocalPort -in 18080,18082,55480,55482)
    if ($l.Count -ne 2 -or 18082 -notin $l.LocalPort -or 55482 -notin $l.LocalPort -or
        ($l | Where-Object LocalAddress -NE '127.0.0.1')) { throw 'Listeners divergentes' }
    $app=Get-Process -Id ($l | Where-Object LocalPort -EQ 18082).OwningProcess
    $db=Get-Process -Id ($l | Where-Object LocalPort -EQ 55482).OwningProcess
    $dbPids=@($db.Id)+@(Get-CimInstance Win32_Process -Filter "ParentProcessId=$($db.Id) AND Name='postgres.exe'" | ForEach-Object ProcessId)
    $cpuProcesses=@(Get-Process -Id $dbPids -ErrorAction SilentlyContinue | Select-Object Id,CPU)
    $tcp=@(Get-NetTCPConnection -State Established -OwningProcess $app.Id -ErrorAction SilentlyContinue | Where-Object RemotePort -EQ 55482)
    [pscustomobject]@{timestamp=(Get-Date).ToString('o'); freeMiB=[math]::Round($os.FreePhysicalMemory/1024);
      cpuPercent=($cpu | Measure-Object LoadPercentage -Average).Average;
      logicalCpus=($cpu | Measure-Object NumberOfLogicalProcessors -Sum).Sum; javaPid=$app.Id; postgresPid=$db.Id;
      javaCpuSeconds=$app.CPU; postgresCpuSeconds=$cpuProcesses;
      javaResident=$app.WorkingSet64; javaPrivate=$app.PrivateMemorySize64;
      postgresProcesses=$dbPids.Count; jdbcSockets=$tcp.Count;
      virtualUsedPercent=[math]::Round(100*(1-$os.FreeVirtualMemory/$os.TotalVirtualMemorySize),2);
      pageFileUsedMiB=($page | Measure-Object CurrentUsage -Sum).Sum;
      diskFreeBytes=[IO.DriveInfo]::new('C').AvailableFreeSpace} | ConvertTo-Json -Compress
  `
  const child = spawn('powershell.exe', [...powershell, '-Command', command], { windowsHide: true })
  let stdout = ''
  child.stdout.on('data', chunk => { stdout += chunk })
  child.stderr.resume()
  try {
    const code = await new Promise((resolve, reject) => {
      child.once('error', reject)
      child.once('close', resolve)
    })
    if (code !== 0) throw new Error('Coleta de recursos falhou.')
    const current = JSON.parse(stdout)
    const previous = findings.resources.at(-1)
    if (previous) {
      if (previous.javaPid !== current.javaPid || previous.postgresPid !== current.postgresPid) {
        stopReason = 'Os processos de homologação mudaram durante o ensaio.'
        return
      }
      const scale = (Date.parse(current.timestamp) - Date.parse(previous.timestamp)) * current.logicalCpus
      current.javaCpuPercent = 100000 * (current.javaCpuSeconds - previous.javaCpuSeconds) / scale
      const prior = new Map(previous.postgresCpuSeconds.map(item => [item.Id, item.CPU]))
      const delta = current.postgresCpuSeconds.reduce((sum, item) => sum + Math.max(0, item.CPU - (prior.get(item.Id) ?? item.CPU)), 0)
      current.postgresCpuPercent = 100000 * delta / scale
    }
    findings.resources.push(current)
    if (current.freeMiB < (publicWave ? 512 : 256) || current.virtualUsedPercent >= 95) {
      stopReason = 'Interrompido por pressão de memória.'
    }
  } catch {
    stopReason = 'Monitoramento do host indisponível.'
  }
}

async function request(session, path, { method = 'GET', data, expected = 200, limited = false, pdf = false } = {}) {
  if (stopReason) throw new Error(stopReason)
  if (https && !publicWave && method !== 'GET') verifyTarget()
  if (publicWave && (sent >= 270 || active >= 10 || Date.now() >= deadline)) {
    throw new Error('Limite do ensaio HTTPS atingido.')
  }
  sent++
  const headers = {}
  if (session.cookie) headers.Cookie = session.cookie
  if (method !== 'GET' && session.csrf) headers[session.csrf.headerName] = session.csrf.token
  if (data) headers['Content-Type'] = 'application/json'
  const start = performance.now()
  active++
  phase.peak = Math.max(phase.peak, active)
  let status = 'erro'
  try {
    const response = await fetch(origin + '/api/v1' + path, {
      method, headers, body: data ? JSON.stringify(data) : undefined,
      redirect: 'error', signal: AbortSignal.timeout(Math.max(1, Math.min(15000, deadline - Date.now()))),
    })
    status = response.status
    for (const cookie of response.headers.getSetCookie()) {
      if (!cookie.startsWith('LEXSESSION=')) continue
      assert.match(cookie, /;\s*Secure(?:;|$)/i)
      assert.match(cookie, /;\s*HttpOnly(?:;|$)/i)
      assert.match(cookie, /;\s*SameSite=Lax(?:;|$)/i)
      session.cookie = cookie.split(';', 1)[0]
    }
    if (status === 429 && limited) {
      const seconds = Number(response.headers.get('retry-after'))
      await response.arrayBuffer()
      assert(Number.isInteger(seconds) && seconds > 0 && seconds <= 120, 'Retry-After inválido')
      return { retry: seconds }
    }
    if (status !== expected) {
      await response.arrayBuffer()
      throw new Error(`${method} ${path.split('?')[0]} retornou ${status}; esperado ${expected}.`)
    }
    if (pdf) {
      assert.match(response.headers.get('content-type') ?? '', /^application\/pdf/)
      const bytes = Buffer.from(await response.arrayBuffer())
      assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
      assert(bytes.subarray(-64).toString().includes('%%EOF'))
      return
    }
    return status === 204 ? undefined : await response.json()
  } catch (error) {
    if (error.name === 'TimeoutError') status = 'timeout'
    if (status === 'timeout') stopReason = 'Timeout inesperado.'
    phase.errors++
    if (typeof status === 'number' && status >= 500) stopReason = 'HTTP 5xx inesperado.'
    throw error
  } finally {
    phase.status[status] = (phase.status[status] ?? 0) + 1
    phase.latencies.push(performance.now() - start)
    active--
  }
}

async function concurrent(sessions, action) {
  const results = await Promise.allSettled(sessions.map(action))
  const errors = results.filter(result => result.status === 'rejected')
  if (errors.length) throw errors[0].reason
  return results.map(result => result.value)
}

async function scenario(name, users, action) {
  verifyTarget()
  phase = { name, users, peak: 0, errors: 0, status: {}, latencies: [], writes: [], completed: 0, recovered: [] }
  const started = performance.now()
  try {
    return await action()
  } finally {
    const elapsed = (performance.now() - started) / 1000
    const times = phase.latencies.sort((a, b) => a - b)
    const round = value => Math.round(value * 100) / 100
    const percentile = p => times.length ? round(times[Math.ceil(times.length * p) - 1]) : null
    const recovery = phase.recovered
    const writes = phase.writes.sort((a, b) => a - b)
    const row = {
      name, users, peak: phase.peak, seconds: round(elapsed), requests: times.length, completed: phase.completed,
      requestsPerSecond: round(times.length / elapsed), averageMs: times.length ? round(times.reduce((a, b) => a + b, 0) / times.length) : null,
      p50Ms: percentile(0.5), p95Ms: percentile(0.95), p99Ms: percentile(0.99), maxMs: percentile(1),
      status: phase.status, errors: phase.errors, recovered: recovery.length,
      maxRecoverySeconds: recovery.length ? round(Math.max(...recovery) / 1000) : null,
      writeP95Ms: writes.length ? round(writes[Math.ceil(writes.length * 0.95) - 1]) : null,
    }
    findings.scenarios.push(row)
    console.log(JSON.stringify(row))
  }
}

function newSession(index) {
  return { index, email: `${tag.toLowerCase()}-${index}@example.test`, password: 'Homologação fictícia ' + randomUUID(), confirmations: [] }
}

async function auth(session, type) {
  session.csrf ??= await request(session, '/auth/csrf')
  const start = performance.now()
  const data = { email: session.email, senha: session.password }
  if (type === 'cadastro') data.nome = `Pessoa fictícia ${tag} ${session.index}`
  const tries = publicWave ? 2 : 10
  for (let i = 0; i < tries && performance.now() - start < 180000; i++) {
    const answer = await request(session, '/auth/' + type, {
      method: 'POST', data, expected: type === 'cadastro' ? 201 : 200, limited: true,
    })
    if (!answer.retry) {
      if (i > 0) phase.recovered.push(performance.now() - start)
      if (type === 'login') {
        session.csrf = await request(session, '/auth/csrf')
        assert.equal((await request(session, '/auth/me')).usuarioId, answer.usuarioId)
        session.userId = answer.usuarioId
      }
      phase.completed++
      return
    }
    if (i + 1 >= tries) break
    await wait(Math.min(Math.max(0, deadline - Date.now()), answer.retry * 1000 + (session.index % 10) * 230 + i * 110))
    if (publicWave) verifyTarget()
  }
  throw new Error('Autenticação não recuperou dentro do limite deste ensaio.')
}

async function company(session) {
  const created = await request(session, '/empresas', { method: 'POST', expected: 201,
    data: { razaoSocial: `${tag} empresa ${session.index}`, inicioEscrituracao: '2026-01' } })
  session.company = '/empresas/' + created.id
  const exercise = (await request(session, session.company + '/exercicios')).itens.find(item => item.ano === 2026)
  assert(exercise)
  session.exercise = session.company + '/exercicios/' + exercise.id
  session.exerciseId = exercise.id
  session.periodId = (await request(session, session.exercise + '/periodos')).find(item => item.mes === 1)?.id
  assert(session.periodId)
  const { contas } = await request(session, session.company + '/plano-contas')
  session.cash = contas.find(account => account.codigo === '1.1.01.001')?.id
  session.revenue = contas.find(account => account.codigo === '4.1.001')?.id
  assert(session.cash && session.revenue)
  findings.fixtures.push({ company: created.id, exercise: exercise.id })
}

async function entry(session) {
  const start = performance.now()
  const cents = 1000 + session.index
  const valor = (cents / 100).toFixed(2)
  const historico = `${tag} ${randomUUID().slice(0, 12)}`
  const created = await request(session, session.company + '/lancamentos', { method: 'POST', expected: 201,
    data: { exercicioId: session.exerciseId, periodoId: session.periodId, data: date, historico } })
  const path = session.company + '/lancamentos/' + created.id
  for (const [contaId, tipo] of [[session.cash, 'DEBITO'], [session.revenue, 'CREDITO']]) {
    await request(session, path + '/partidas', { method: 'POST', expected: 201, data: { contaId, tipo, valor } })
  }
  const confirmation = await request(session, path + '/confirmacao', { method: 'POST' })
  assert.equal(confirmation.status, 'CONFIRMADO')
  session.confirmations.push({ id: created.id, numero: confirmation.numero, cents, historico })
  phase.writes.push(performance.now() - start)
  phase.completed++
}

const cents = value => Math.round(Number(value) * 100)
const report = (session, name) => session.exercise + '/relatorios/' + name

async function checkBooks(session) {
  const expected = session.confirmations.reduce((sum, item) => sum + item.cents, 0)
  const ids = session.confirmations.map(item => item.id).sort()
  const list = await request(session, session.company + '/lancamentos?exercicioId=' + session.exerciseId + '&tamanho=100')
  assert.deepEqual(list.itens.map(item => item.id).sort(), ids)
  assert.deepEqual(list.itens.map(item => item.numero).sort((a, b) => a - b), ids.map((_, index) => index + 1))
  const diario = await request(session, report(session, 'diario') + range)
  assert.deepEqual(diario.lancamentos.map(item => item.referencia.id).sort(), ids)
  for (const launch of diario.lancamentos) {
    const saved = session.confirmations.find(item => item.id === launch.referencia.id)
    assert.equal(launch.referencia.numero, saved.numero)
    assert.equal(launch.historico, saved.historico)
    assert.equal(cents(launch.totalDebitos), saved.cents)
    assert.equal(cents(launch.totalCreditos), saved.cents)
    assert.equal(launch.partidas.length, 2)
  }
  assert.equal(cents(diario.totalDebitos), expected)
  assert.equal(cents(diario.totalCreditos), expected)
  const balancete = await request(session, report(session, 'balancete') + range)
  assert.equal(cents(balancete.totais.debitos), expected)
  assert.equal(cents(balancete.totais.creditos), expected)
  assert.equal(balancete.equilibrio.movimentos, true)
  const razao = await request(session, report(session, 'razao') + range + '&contaId=' + session.cash)
  assert.deepEqual(razao.movimentos.map(item => item.lancamentoId).sort(), ids)
  assert.equal(razao.movimentos.reduce((sum, item) => sum + cents(item.valor), 0), expected)
  const bp = await request(session, report(session, 'bp') + '?dataBase=2026-01-31')
  assert.equal(bp.equilibrado, true)
  assert.equal(cents(bp.ativo), expected)
  assert.equal(cents(bp.passivo) + cents(bp.patrimonioLiquido), expected)
  const audit = await request(session, session.company + '/auditoria?acao=CONFIRMAR_LANCAMENTO_MANUAL&tamanho=100')
  assert.deepEqual(audit.eventos.map(event => event.entidadeId).sort(), ids)
  findings.integrity.push({ company: session.company.split('/').at(-1), confirmations: session.confirmations, expectedCents: expected })
  phase.completed++
}

let timer
let pendingSample
async function runPublicWave() {
  deadline = Date.now() + 180000
  const sessions = Array.from({ length: 30 }, (_, index) => newSession(index + 1))
  for (let index = 0; index < sessions.length; index += 5) {
    const group = sessions.slice(index, index + 5)
    await scenario('HTTPS cadastro · grupo ' + (index / 5 + 1), 5, () => concurrent(group, session => auth(session, 'cadastro')))
    await scenario('HTTPS login · grupo ' + (index / 5 + 1), 5, () => concurrent(group, session => auth(session, 'login')))
    if (index + 5 < sessions.length) await wait(5000)
  }
  assert.equal(new Set(sessions.map(session => session.userId)).size, 30)
  for (let index = 0; index < sessions.length; index += 10) {
    await scenario('HTTPS consultas · grupo ' + (index / 10 + 1), 10, () => concurrent(sessions.slice(index, index + 10), async session => {
      await request(session, '/empresas')
      await request(session, '/auditoria/pessoal?tamanho=1')
      phase.completed++
    }))
  }
  if (Date.now() > deadline || stopReason) throw new Error(stopReason ?? 'Prazo de 180 s excedido.')
  findings.publicWave = { sessions: 30, requests: sent, seconds: (Date.now() - (deadline - 180000)) / 1000 }
}

try {
  verifyTarget()
  await sample()
  timer = setInterval(() => { pendingSample ??= sample().finally(() => { pendingSample = undefined }) }, 20000)
  if (publicWave) {
    await runPublicWave()
  } else {
  const single = newSession(0)
  await scenario('A · baseline', 1, async () => {
    await auth(single, 'cadastro')
    await auth(single, 'login')
    await company(single)
    await entry(single)
    await request(single, report(single, 'diario/pdf') + range, { pdf: true })
    await checkBooks(single)
  })
  if (!https && !process.argv.includes('--baseline')) {
    const sessions = Array.from({ length: 30 }, (_, index) => newSession(index + 1))
    await scenario('Preparar CSRF das 30 sessões', 30, () => concurrent(sessions, async session => {
      session.csrf = await request(session, '/auth/csrf')
      phase.completed++
    }))
    await scenario('F · cadastro simultâneo', 30, () => concurrent(sessions, session => auth(session, 'cadastro')))
    await scenario('F · login simultâneo', 30, () => concurrent(sessions, session => auth(session, 'login')))
    assert.equal(new Set(sessions.map(session => session.userId)).size, 30)
    for (const level of [5, 10, 20, 30]) {
      await scenario('B/C · sessões e consultas ' + level, level, () => concurrent(sessions.slice(0, level), async session => {
        assert.equal((await request(session, '/auth/me')).usuarioId, session.userId)
        await request(session, '/empresas')
        phase.completed++
      }))
    }
    await scenario('Preparar dez empresas', 10, () => concurrent(sessions.slice(0, 10), async session => {
      await company(session)
      phase.completed++
    }))
    await scenario('D · escrituração concorrente', 10, () => concurrent(sessions.slice(0, 10), entry))
    await scenario('D · concorrência na mesma empresa', 1, () => concurrent([single, single], entry))
    await scenario('E · exportações PDF', 5, () => concurrent(sessions.slice(0, 5), async session => {
      await request(session, report(session, 'diario/pdf') + range, { pdf: true })
      phase.completed++
    }))
    await scenario('G · uso misto por cinco minutos', 30, async () => {
      const deadline = Date.now() + 300000
      await concurrent(sessions, async session => {
        await wait(session.index * 130)
        let cycle = 0
        while (Date.now() < deadline) {
          if (session.company && cycle % 5 === 1) await entry(session)
          else {
            await request(session, session.company ? report(session, 'balancete') + range : '/empresas')
            phase.completed++
          }
          cycle++
          await wait(Math.min(deadline - Date.now(), 10000 + (session.index % 7) * 850))
        }
      })
    })
    await scenario('Integridade e isolamento', 11, async () => {
      for (const session of [single, ...sessions.slice(0, 10)]) await checkBooks(session)
      const outsider = sessions.at(-1)
      const denied = await request(outsider, single.company, { expected: 404 })
      assert.equal(denied.code, 'RECURSO_INDISPONIVEL')
    })
  }
  }
  findings.outcome = 'passou'
} catch (error) {
  findings.outcome = 'interrompido'
  findings.error = error.message
  console.error(error.message)
  process.exitCode = 1
} finally {
  clearInterval(timer)
  await pendingSample
  await sample()
  mkdirSync(directory, { recursive: true })
  const file = directory + tag + '.json'
  writeFileSync(file, JSON.stringify(findings, null, 2) + '\n', { flag: 'wx' })
  console.log('Resultado local: ' + file)
}
