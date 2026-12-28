import { createContext, useEffect, useState } from 'react'

let THEME_STORAGE_KEY = 'civicpulse_theme'
let DEFAULT_THEME = 'light'
let SUPPORTED_THEMES = ['light', 'dark']

export let ThemeContext = createContext()

function getInitialTheme() {
  if (typeof localStorage === 'undefined') {
    return DEFAULT_THEME
  }

  try {
    let storedTheme = localStorage.getItem(THEME_STORAGE_KEY)

    if (SUPPORTED_THEMES.includes(storedTheme)) {
      return storedTheme
    }
  } catch {
    return DEFAULT_THEME
  }

  return DEFAULT_THEME
}

export function ThemeProvider({ children }) {
  let [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    if (typeof document === 'undefined') {
      return
    }

    let documentRoot = document.documentElement
    let previousTheme = documentRoot.getAttribute('data-theme')

    documentRoot.setAttribute('data-theme', theme)

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage errors and keep the in-memory theme active.
    }

    return () => {
      if (previousTheme === null) {
        documentRoot.removeAttribute('data-theme')
      } else {
        documentRoot.setAttribute('data-theme', previousTheme)
      }
    }
  }, [theme])

  let changeTheme = (nextTheme) => {
    if (SUPPORTED_THEMES.includes(nextTheme)) {
      setTheme(nextTheme)
    }
  }

  let toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
  }

  let themeValue = {
    theme,
    changeTheme,
    toggleTheme,
  }

  return (
    <ThemeContext.Provider value={themeValue}>
      {children}
    </ThemeContext.Provider>
  )
}
