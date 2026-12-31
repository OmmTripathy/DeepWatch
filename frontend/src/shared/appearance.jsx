import { createContext, useContext, useLayoutEffect, useState } from 'react'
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
          primary: { main: night ? '#c5adff' : '#5934ab', contrastText: night ? '#22153b' : '#ffffff' },
          background: { default: night ? '#0c0a15' : '#f4f2fa', paper: night ? '#171326' : '#ffffff' },
          text: { primary: night ? '#f5f0ff' : '#231933', secondary: night ? '#b8afce' : '#5c5370' },
        },
        typography: {
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          button: { textTransform: 'none', fontWeight: 700, fontSize: 14 },
        },
        shape: { borderRadius: 10 },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                minHeight: 44,
                boxShadow: 'none',
                '&.Mui-focusVisible': { outline: '2px solid var(--dw-signal)', outlineOffset: 2 },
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

export function AppearanceProvider({ children }) {
  const [mode, setMode] = useState(initialMode)

  useLayoutEffect(() => {
    document.documentElement.dataset.appearance = mode
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themes[mode].palette.background.default)
    try {
      localStorage.setItem(storageKey, mode)
    } catch {
      return
    }
  }, [mode])

  return (
    <AppearanceContext.Provider value={{ mode, toggle: () => setMode((current) => (current === 'night' ? 'day' : 'night')) }}>
      <ThemeProvider theme={themes[mode]}>{children}</ThemeProvider>
    </AppearanceContext.Provider>
  )
}

export const useAppearance = () => useContext(AppearanceContext)
