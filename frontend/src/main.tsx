import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import '@fontsource-variable/inter'
import '@fontsource/dm-serif-display/latin-400.css'
import './styles/tokens.css'
import './styles/app.css'
import { App } from './app/App'
import { createQueryClient } from './app/query'
import { SessionProvider } from './features/auth/SessionProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={createQueryClient()}>
      <BrowserRouter><SessionProvider><App /></SessionProvider></BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
