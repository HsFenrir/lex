import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { Archive, BookOpen, Building2, ChartColumn, ClipboardList, CalendarCheck, LayoutDashboard, Menu, Package, TrendingDown, UserRound, X } from 'lucide-react'
import { Button, Dialog, Logo } from '../components/ui'
import { useSession } from '../features/auth/session'
import { ContextPicker } from '../features/companies/Calendar'

const operations = [
  ['/estoque', 'Estoque', Package], ['/patrimonio', 'Patrimônio', Archive],
  ['/depreciacao', 'Depreciação', TrendingDown], ['/fechamento', 'Fechamento', CalendarCheck],
  ['/auditoria', 'Auditoria', ClipboardList],
] as const

function SidebarNavigation({ onNavigate }: { onNavigate?: () => void }) {
  return <>
      <div className="sidebar-brand"><Logo surface="dark" /></div>
      <nav aria-label="Navegação principal">
        <ul className="nav-list">
          <li><NavLink end to="/" onClick={onNavigate}><LayoutDashboard aria-hidden />Visão geral</NavLink></li>
          <li><NavLink to="/empresas" onClick={onNavigate}><Building2 aria-hidden />Empresas</NavLink></li>
          <li><NavLink to="/plano-contas" onClick={onNavigate}><BookOpen aria-hidden />Plano de contas</NavLink></li>
          <li><NavLink to="/lancamentos" onClick={onNavigate}><ClipboardList aria-hidden />Lançamentos</NavLink></li>
          <li><NavLink to="/relatorios" onClick={onNavigate}><ChartColumn aria-hidden />Relatórios</NavLink></li>
        </ul>
        <ul className="nav-list account-nav">
          {operations.map(([to, label, Icon]) => <li key={to}><NavLink to={to} onClick={onNavigate}><Icon aria-hidden />{label}</NavLink></li>)}
        </ul>
        <ul className="nav-list account-nav">
          <li><NavLink to="/conta" onClick={onNavigate}><UserRound aria-hidden />Minha conta</NavLink></li>
        </ul>
      </nav>
  </>
}

export function AppShell() {
  const { user } = useSession()
  const location = useLocation()
  const main = useRef<HTMLElement>(null)
  const [menu, setMenu] = useState(false)
  useLayoutEffect(() => { main.current?.focus() }, [location.key])
  useEffect(() => {
    if (!menu) return
    const wide = window.matchMedia('(width > 850px)')
    const closeOnDesktop = () => { if (wide.matches) setMenu(false) }
    wide.addEventListener('change', closeOnDesktop)
    return () => wide.removeEventListener('change', closeOnDesktop)
  }, [menu])

  return <div className="shell">
    <a className="skip" href="#conteudo">Pular para o conteúdo</a>
    <header className="mobile-bar">
      <strong>Área contábil</strong>
      <Button variant="icon" aria-label="Abrir navegação" aria-haspopup="dialog"
        aria-expanded={menu} onClick={() => setMenu(true)}><Menu aria-hidden /></Button>
    </header>
    <aside className="sidebar"><SidebarNavigation /></aside>
    {menu && <Dialog title="Navegação" className="navigation-drawer" onClose={() => setMenu(false)}
      headerAction={<Button variant="icon" autoFocus aria-label="Fechar navegação" onClick={() => setMenu(false)}><X aria-hidden /></Button>}>
      <SidebarNavigation onNavigate={() => setMenu(false)} />
    </Dialog>}
    <div className="workspace">
      <div className="topbar"><span>Área contábil</span><NavLink to="/conta"><UserRound size={16} aria-hidden />{user?.nome}</NavLink></div>
      <div className="workspace-inner">
        <ContextPicker />
        <main ref={main} id="conteudo" tabIndex={-1}><Outlet /></main>
      </div>
    </div>
  </div>
}
