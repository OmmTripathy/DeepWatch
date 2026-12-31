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
            duration: 420,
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
      aria-label={night ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-checked={night}
      onClick={handleToggle}
      title={night ? 'Switch to light theme' : 'Switch to dark theme'}
      className="inline-flex h-8 shrink-0 items-center gap-2 rounded-md border border-line-strong bg-panel px-2.5 text-[13px] font-medium text-ink transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-inverse hover:text-inverse-ink"
    >
      {night ? (
        <>
          <Moon size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>Dark</span>
        </>
      ) : (
        <>
          <Sun size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>Light</span>
        </>
      )}
    </button>
  )
}
