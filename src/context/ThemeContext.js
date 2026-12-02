import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme } from '../theme';
import {
  getThemePreference,
  setThemePreference as persistThemePreference,
} from '../utils/storage';

const ThemeContext = createContext(undefined);

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themePreference, setThemePreferenceState] = useState(() =>
    getThemePreference()
  );

  const setThemePreference = useCallback((nextPreference) => {
    setThemePreferenceState(nextPreference);
    persistThemePreference(nextPreference);
  }, []);

  const isDark =
    themePreference === 'dark' ||
    (themePreference === 'system' && systemColorScheme === 'dark');

  const toggleTheme = useCallback(() => {
    setThemePreference(isDark ? 'light' : 'dark');
  }, [isDark, setThemePreference]);

  const theme = isDark ? darkTheme : lightTheme;

  const value = useMemo(
    () => ({
      theme,
      isDark,
      themePreference,
      setThemePreference,
      toggleTheme,
      colors: theme.colors,
      spacing: theme.spacing,
      typography: theme.typography,
    }),
    [theme, isDark, themePreference, setThemePreference, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
