import { defineConfig, devices } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const live = process.env.LEX_E2E_LIVE === '1'
const homolog = process.env.LEX_E2E_HOMOLOG_HTTPS === '1'
const packaged = process.env.LEX_E2E_PACKAGED === '1'
if (homolog && (!live || !packaged)) {
  throw new Error('A homologação HTTPS exige LEX_E2E_LIVE=1 e LEX_E2E_PACKAGED=1.')
}
if (homolog) {
  execFileSync('powershell.exe', [
    '-NoProfile', '-NonInteractive', '-File',
    fileURLToPath(new URL('../scripts/preflight-homolog.ps1', import.meta.url)), '-Https',
  ], { stdio: 'inherit' })
}
if (live && !homolog && process.env.LEX_API_TARGET !== 'http://127.0.0.1:18073') {
  throw new Error('Os testes reais exigem um backend isolado em http://127.0.0.1:18073.')
}

export default defineConfig({
  testDir: './e2e',
  testMatch: homolog ? ['**/*.live.spec.ts', '**/*.homolog.spec.ts']
    : live ? '**/*.live.spec.ts' : '**/*.mock.spec.ts',
  workers: 1,
  use: {
    ...devices['Desktop Chrome'],
    channel: process.env.LEX_BROWSER_CHANNEL || undefined,
    baseURL: homolog ? 'https://lex.tailb867df.ts.net'
      : packaged ? 'http://127.0.0.1:18073' : 'http://127.0.0.1:4173',
    screenshot: 'only-on-failure',
  },
  webServer: packaged ? undefined : {
    command: 'npm run dev -- --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
  },
})
