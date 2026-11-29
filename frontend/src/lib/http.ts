interface Csrf { token: string; headerName: string }
interface FieldError { field: string; message: string }
interface Problem { code?: string; detail?: string; fieldErrors?: FieldError[] }

const messages: Record<number, string> = {
  400: 'Confira os dados informados.',
  401: 'Entre na sua conta para continuar.',
  403: 'A operação foi recusada. Confira sua sessão e tente novamente.',
  404: 'O recurso solicitado está indisponível.',
  409: 'O estado atual impede esta operação. Atualize a consulta.',
  413: 'Os dados excedem o tamanho aceito. Reduza o conteúdo e tente novamente.',
  422: 'Confira os dados e as condições para realizar esta operação.',
  429: 'Limite de solicitações atingido. Aguarde para tentar novamente.',
  500: 'O serviço encontrou uma falha interna.',
  502: 'O serviço está temporariamente indisponível.',
  503: 'O serviço está temporariamente indisponível.',
}

export class ApiError extends Error {
  readonly code?: string
  readonly fields: FieldError[]
  constructor(readonly status: number, problem: Problem = {}, readonly retryAt?: number, message?: string) {
    super(message ?? (status < 500 ? problem.detail : undefined) ?? messages[status] ?? 'Não foi possível concluir a solicitação.')
    this.code = problem.code
    this.fields = Array.isArray(problem.fieldErrors) ? problem.fieldErrors : []
  }
}

export function retryTime(value: string | null, now = Date.now()) {
  if (!value) return undefined
  const time = /^\d+$/.test(value) ? now + Number(value) * 1000 : Date.parse(value)
  return Number.isFinite(time) ? Math.max(now, time) : undefined
}

export function createHttp(onExpired: () => void) {
  let csrf: Promise<Csrf> | undefined
  let generation = 0

  function reset() {
    csrf = undefined
    generation++
  }

  async function request<T>(path: string, options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
    body?: object
    signal?: AbortSignal
    mode?: 'public' | 'probe' | 'private'
    binary?: boolean
  } = {}): Promise<T> {
    const { method = 'GET', mode = 'private', body, signal, binary } = options
    const writing = method !== 'GET'
    const started = generation
    const headers = new Headers({ Accept: binary ? 'application/pdf, application/problem+json' : 'application/json, application/problem+json' })
    if (body !== undefined) headers.set('Content-Type', 'application/json')
    if (writing) {
      csrf ??= request<Csrf>('/auth/csrf', { mode: 'public' }).catch(error => {
        if (started === generation) csrf = undefined
        throw error
      })
      const token = await csrf
      if (started !== generation) throw new DOMException('Sessão alterada', 'AbortError')
      headers.set(token.headerName, token.token)
    }
    let response: Response
    try {
      response = await fetch('/api/v1' + path, {
        method, headers, body: body === undefined ? undefined : JSON.stringify(body),
        signal, credentials: 'same-origin', cache: 'no-store',
      })
    } catch (error) {
      if (signal?.aborted || started !== generation) throw error
      throw new ApiError(0, {}, undefined, writing
        ? 'A conexão falhou após o envio. Consulte o estado antes de repetir a operação.'
        : 'Não foi possível conectar ao LEX. Verifique a conexão e tente novamente.')
    }
    if (!response.ok) {
      const problem: Problem = response.headers.get('Content-Type')?.includes('application/problem+json')
        ? (await response.json().catch(() => null)) ?? {} : {}
      if (started === generation) {
        if (response.status === 403 && writing) csrf = undefined
        const needsSession = problem.code !== 'CREDENCIAIS_INVALIDAS'
        if (mode === 'private' && response.status === 401 && needsSession) onExpired()
        if (mode === 'private' && response.status === 403 && writing) {
          // O backend usa o mesmo 403 para acesso recusado e CSRF incompatível.
          await request('/auth/me', { mode: 'probe' }).catch((error: unknown) => {
            if (error instanceof ApiError && error.status === 401 && started === generation) onExpired()
          })
        }
      }
      throw new ApiError(response.status, problem, retryTime(response.headers.get('Retry-After')))
    }
    if (started !== generation) throw new DOMException('Sessão alterada', 'AbortError')
    if (response.status === 204) return undefined as T
    try {
      const data = binary ? await response.blob() : await response.json()
      if (started !== generation) throw new DOMException('Sessão alterada', 'AbortError')
      return data as T
    } catch (error) {
      if (signal?.aborted || started !== generation) throw error
      throw new ApiError(0, {}, undefined, writing
        ? 'A resposta ficou incompleta. Consulte o estado antes de repetir a operação.'
        : 'O serviço devolveu uma resposta inválida. Tente novamente.')
    }
  }

  return { request, reset }
}
