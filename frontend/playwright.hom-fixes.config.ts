import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { defineConfig } from '@playwright/test'

const https = process.env.LEX_E2E_HOMOLOG_HTTPS === '1'
execFileSync('powershell.exe', [
  '-NoProfile', '-NonInteractive', '-File',
  fileURLToPath(new URL('../scripts/preflight-homolog.ps1', import.meta.url)), ...(https ? ['-Https'] : []),
], { stdio: 'inherit' })

export default defineConfig({
  testDir: './e2e',
  testMatch: https ? ['**/hom-fixes.spec.ts', '**/security.homolog.spec.ts'] : '**/hom-fixes.spec.ts',
  workers: 1,
  timeout: 90000,
  use: { channel: 'msedge', baseURL: https ? 'https://lex.tailb867df.ts.net' : 'http://127.0.0.1:18082' },
})
