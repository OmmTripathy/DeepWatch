import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Activity,
  ArrowUpRight,
  Cable,
  ChevronRight,
  Compass,
  LayoutDashboard,
  Map,
} from 'lucide-react'
import ThemeSwitch from '../shared/ThemeSwitch'

const navigation = [
  { to: '/', title: 'Overview', icon: LayoutDashboard },
  { to: '/map', title: 'Map explorer', icon: Map },
  { to: '/cables', title: 'Cable explorer', icon: Cable },
  { to: '/ml', title: 'ML insights', icon: Activity },
]

function BrandMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-ink"
    >
      <path
        d="M2.5 14C5.5 14 6.5 6 10 6C13.5 6 14.5 14 17.5 14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="2.5" cy="14" r="1.5" fill="currentColor" />
      <circle cx="10" cy="6" r="1.5" fill="var(--dw-shell)" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17.5" cy="14" r="1.5" fill="currentColor" />
    </svg>
  )
}

export default function Layout() {
  const { pathname } = useLocation()
  const active = navigation.find(({ to }) => to === pathname)?.title ?? 'Workspace'

  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = `${active} | DeepWatch`
  }, [active])

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="flex flex-col border-b border-line bg-sidebar lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
        <Link
          to="/"
          className="flex h-[60px] w-full items-center gap-2.5 px-4 lg:border-b lg:border-line"
          aria-label="DeepWatch overview"
        >
          <BrandMark />
          <span className="text-[16px] leading-none font-medium text-ink">DeepWatch</span>
        </Link>

        <div className="px-4 pt-6 pb-2 text-[12px] text-muted lg:block">
          Workspace
        </div>

        <nav className="grid grid-cols-2 gap-1 px-3 pb-3 sm:grid-cols-4 lg:grid-cols-1 lg:gap-0.5 lg:px-3" aria-label="Main navigation">
          {navigation.map(({ to, title, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `relative flex h-9 min-w-0 items-center gap-2.5 rounded-md px-2.5 text-[14px] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? 'bg-inverse font-medium text-inverse-ink'
                    : 'font-normal text-secondary hover:bg-raised hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={16}
                    strokeWidth={1.5}
                    className={`shrink-0 ${isActive ? 'text-inverse-ink' : 'text-muted'}`}
                  />
                  <span className="truncate">{title}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto hidden px-3 pb-4 lg:block">
          <div className="mb-4 h-px w-full bg-line" aria-hidden="true" />
          <Link
            to="/map"
            className="flex items-center gap-2.5 rounded-md border border-line bg-panel px-3 py-2.5 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-line-strong hover:bg-raised"
          >
            <Compass size={16} strokeWidth={1.5} className="shrink-0 text-muted" />
            <span className="min-w-0">
              <span className="block text-[12px] leading-tight text-muted">Study region</span>
              <span className="mt-0.5 block text-[13px] leading-tight font-medium text-ink">Indian Ocean</span>
            </span>
            <ArrowUpRight size={16} strokeWidth={1.5} className="ml-auto shrink-0 text-muted" />
          </Link>
          <div className="mt-3 flex items-center gap-2 px-2 text-[12px] text-muted">
            <span className="h-px w-3 bg-ink/40" aria-hidden="true" />
            <span>Subsea monitoring workspace</span>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex h-[60px] items-center justify-between gap-3 border-b border-line bg-sidebar px-4 sm:px-5 lg:px-6">
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <span className="text-muted">Workspace</span>
            <ChevronRight size={14} strokeWidth={1.5} className="shrink-0 text-muted" />
            <span className="truncate font-medium text-ink">{active}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 font-mono text-[12px] text-muted sm:inline-flex">
              <span className="size-1.5 rounded-full bg-healthy" aria-hidden="true" />
              2024 dataset
            </span>
            <ThemeSwitch />
          </div>
        </header>

        <main className="w-full px-4 py-5 sm:px-5 lg:px-6 lg:py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
