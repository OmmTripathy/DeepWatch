import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Activity,
  ArrowUpRight,
  Cable,
  ChevronRight,
  Globe2,
  LayoutDashboard,
  Map,
  Orbit,
  RadioTower,
} from 'lucide-react'
import ThemeSwitch from '../shared/ThemeSwitch'

const navigation = [
  { to: '/', title: 'Overview', icon: LayoutDashboard },
  { to: '/map', title: 'Map Explorer', icon: Map },
  { to: '/cables', title: 'Cable Explorer', icon: Cable },
  { to: '/ml', title: 'ML Insights', icon: Activity },
]

export default function Layout() {
  const { pathname } = useLocation()
  const active = navigation.find(({ to }) => to === pathname)?.title ?? 'Workspace'

  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = `${active} | DeepWatch`
  }, [active])

  return (
    <div className="min-h-screen bg-abyss lg:grid lg:grid-cols-[226px_minmax(0,1fr)]">
      <aside className="flex flex-col border-b border-line bg-sidebar lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
        <Link to="/" className="flex w-fit items-center gap-3 px-5 py-4 lg:px-5 lg:pt-7 lg:pb-8" aria-label="DeepWatch overview">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-signal/35 bg-selected text-signal shadow-[0_0_24px_-12px_var(--dw-star)]">
            <Orbit size={25} strokeWidth={1.8} />
          </span>
          <span>
            <span className="block font-display text-[23px] leading-tight font-bold tracking-[-.05em]">DeepWatch</span>
            <span className="mt-0.5 block text-sm font-medium text-muted">Maritime Intelligence</span>
          </span>
        </Link>
        <div className="hidden px-6 pb-3 font-display text-sm font-semibold tracking-[.15em] text-muted lg:block">
          WORKSPACE
        </div>
        <nav className="grid grid-cols-2 gap-1 px-3 pb-3 sm:grid-cols-4 lg:grid-cols-1 lg:px-3.5" aria-label="Main navigation">
          {navigation.map(({ to, title, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `group flex min-h-11 min-w-0 items-center gap-2 rounded-xl border px-2 text-sm font-semibold transition-colors sm:gap-3 lg:px-3 ${
                  isActive
                    ? 'border-signal/35 bg-selected text-signal'
                    : 'border-transparent text-muted hover:bg-selected hover:text-ink'
                }`
              }
            >
              <Icon size={18} className="shrink-0" strokeWidth={1.8} />
              <span>{title}</span>
              <ChevronRight size={15} className="ml-auto hidden group-aria-[current=page]:lg:block" />
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto hidden px-3.5 pb-5 lg:block">
          <Link
            to="/map"
            className="mb-5 flex min-h-16 items-center gap-2.5 rounded-xl border border-line bg-panel p-2.5 transition-colors hover:border-signal"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-selected text-signal">
              <Globe2 size={17} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm text-muted">Study region</span>
              <span className="block text-sm font-semibold">Indian Ocean</span>
            </span>
            <ArrowUpRight size={15} className="ml-auto shrink-0 text-muted" />
          </Link>
          <div className="flex items-center gap-2 border-t border-line pt-4 pl-2 text-sm text-muted">
            <RadioTower size={15} className="text-signal" /> Research workspace
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex min-h-[67px] flex-wrap items-center justify-between gap-3 border-b border-line bg-sidebar px-4 py-2.5 sm:px-7 xl:px-8">
          <div className="flex items-center gap-2.5 text-sm">
            <span className="text-muted">Workspace</span>
            <ChevronRight size={14} className="text-muted" />
            <span className="font-medium">{active}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 rounded-full border border-healthy/30 bg-healthy/8 px-3 py-1.5 text-sm font-semibold text-healthy">
              <span className="size-1.5 rounded-full bg-healthy" />
              Connected dataset
            </div>
            <ThemeSwitch />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1660px] px-4 pt-6 pb-8 sm:px-7 xl:px-8 xl:pt-7">
          <div className="page-content">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
