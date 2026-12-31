import { createContext, useCallback, useContext, useLayoutEffect, useState } from 'react'
import { ThemeProvider, createTheme } from '@mui/material/styles'

const storageKey = 'deepwatch-appearance'
const AppearanceContext = createContext(null)

const themes = Object.fromEntries(
  ['night', 'day'].map((mode) => {
    const night = mode === 'night'
    return [
      mode,
      createTheme({
        palette: {
          mode: night ? 'dark' : 'light',
          primary: {
            main: night ? '#F2F4F1' : '#1C1D20',
            contrastText: night ? '#1C1D20' : '#F2F4F1',
          },
          background: {
            default: night ? '#1C1D20' : '#F2F4F1',
            paper: night ? '#1C1D20' : '#F2F4F1',
          },
          text: {
            primary: night ? '#F2F4F1' : '#1C1D20',
            secondary: night ? 'rgba(242, 244, 241, 0.56)' : 'rgba(28, 29, 32, 0.58)',
          },
          divider: night ? 'rgba(242, 244, 241, 0.12)' : 'rgba(28, 29, 32, 0.14)',
        },
        typography: {
          fontFamily: '"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif',
          button: { textTransform: 'none', fontWeight: 500, fontSize: 13 },
        },
        shape: { borderRadius: 6 },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                minHeight: 36,
                paddingLeft: 12,
                paddingRight: 12,
                boxShadow: 'none',
                borderColor: 'var(--dw-line-strong)',
                color: 'var(--dw-ink)',
                backgroundColor: 'var(--dw-panel)',
                transition:
                  'background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1)',
                '&:hover': {
                  boxShadow: 'none',
                  borderColor: 'var(--dw-ink)',
                  backgroundColor: 'var(--dw-raised)',
                },
                '&.Mui-focusVisible': { outline: '2px solid var(--dw-ink)', outlineOffset: 2 },
                '&.Mui-disabled': {
                  borderColor: 'var(--dw-line)',
                  color: 'var(--dw-muted)',
                },
              },
            },
          },
        },
      }),
    ]
  }),
)

function initialMode() {
  try {
    return localStorage.getItem(storageKey) === 'day' ? 'day' : 'night'
  } catch {
    return 'night'
  }
}

function applyModeToDom(mode) {
  document.documentElement.dataset.appearance = mode
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', themes[mode].palette.background.default)
  try {
    localStorage.setItem(storageKey, mode)
  } catch {
    return
  }
}

export function AppearanceProvider({ children }) {
  const [mode, setMode] = useState(initialMode)

  useLayoutEffect(() => {
    applyModeToDom(mode)
  }, [mode])

  const toggle = useCallback(() => {
    setMode((current) => {
      const next = current === 'night' ? 'day' : 'night'
      // Apply synchronously so Leaflet and CSS custom properties never lag a render frame.
      applyModeToDom(next)
      return next
    })
  }, [])

  return (
    <AppearanceContext.Provider value={{ mode, toggle }}>
      <ThemeProvider theme={themes[mode]}>{children}</ThemeProvider>
    </AppearanceContext.Provider>
  )
}

export const useAppearance = () => useContext(AppearanceContext)
