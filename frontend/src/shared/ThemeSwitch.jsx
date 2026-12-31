import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'
import { useAppearance } from './appearance'

export default function ThemeSwitch() {
  const { mode, toggle } = useAppearance()
  const night = mode === 'night'

  const handleToggle = (event) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (typeof document === 'undefined' || !document.startViewTransition || prefersReduced) {
      toggle()
      return
    }

    const rect = event.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )

    const root = document.documentElement
    root.dataset.themeTransition = 'active'

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        toggle()
      })
    })

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 550,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        )
      })
      .catch(() => {})

    transition.finished.finally(() => {
      delete root.dataset.themeTransition
    })
  }

  return (
    <button
      type="button"
      role="switch"
      aria-label={night ? 'Switch to day mode' : 'Switch to night mode'}
      aria-checked={night}
      onClick={handleToggle}
      title={night ? 'Switch to day mode' : 'Switch to night mode'}
      className="relative inline-flex h-11 w-[104px] shrink-0 items-center overflow-hidden rounded-full border border-line bg-panel text-sm font-bold text-ink transition-colors duration-300 hover:border-signal"
    >
      {/* Night label on the left when Night mode is active */}
      <span
        aria-hidden={!night}
        className={`pointer-events-none absolute left-3.5 select-none transition-all duration-300 ease-out ${
          night ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
        }`}
      >
        Night
      </span>

      {/* Day label on the right when Day mode is active */}
      <span
        aria-hidden={night}
        className={`pointer-events-none absolute right-4 select-none transition-all duration-300 ease-out ${
          night ? 'translate-x-2 opacity-0' : 'translate-x-0 opacity-100'
        }`}
      >
        Day
      </span>

      {/* Sliding circular icon knob: left in Day, right in Night */}
      <span
        aria-hidden="true"
        style={{ transform: night ? 'translateX(60px)' : 'translateX(0px)' }}
        className="pointer-events-none absolute top-1 bottom-1 left-1 grid aspect-square place-items-center rounded-full bg-signal text-abyss shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        <Sun
          size={17}
          strokeWidth={2.2}
          className={`col-start-1 row-start-1 transition-all duration-300 ease-out ${
            night ? 'scale-50 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100'
          }`}
        />
        <Moon
          size={16}
          strokeWidth={2.2}
          className={`col-start-1 row-start-1 transition-all duration-300 ease-out ${
            night ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-90 opacity-0'
          }`}
        />
      </span>
    </button>
  )
}
