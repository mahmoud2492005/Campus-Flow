import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { patchProfile } from '../api/profile.js';

const STORAGE_KEY = 'campus-flow:theme';
const ThemeContext = createContext(null);

function readStoredTheme() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return null;
}

/**
 * ThemeContext - the user's theme preference.
 *
 * The theme is applied to <html data-theme="...">, which switches the CSS
 * variables, cached in localStorage so the choice survives a refresh, and also
 * saved on the profile through PATCH /profile. The header toggle and the
 * buttons on the settings page both go through here, so the two stay in sync.
 */
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => readStoredTheme() || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const persistTheme = useCallback(async (nextTheme) => {
    try {
      await patchProfile({ preferences: { theme: nextTheme } });
    } catch (error) {
      // The theme still applies locally; only the saved preference failed.
      console.warn('[theme] could not save the preference:', error?.message);
    }
  }, []);

  const setTheme = useCallback(
    (nextTheme) => {
      const value = nextTheme === 'dark' ? 'dark' : 'light';
      setThemeState(value);
      persistTheme(value);
    },
    [persistTheme]
  );

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setThemeState(next);
    persistTheme(next);
  }, [theme, persistTheme]);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside <ThemeProvider>');
  return context;
}
