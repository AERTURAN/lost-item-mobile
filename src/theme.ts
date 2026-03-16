import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from './config/constants';

// Light mode color palette
export const lightTheme = {
  background: '#FFFFFF',
  surface: '#F7F7F9',
  textPrimary: '#0F1724',
  textSecondary: '#6B7280',
  border: '#E6E7EA',
  primary: '#0066FF',
  primary700: '#0052CC',
  primary300: '#4DA3FF',
  overlay: 'rgba(0,0,0,0.35)',
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
};

// Dark mode color palette
export const darkTheme = {
  background: '#0B1220',
  surface: '#0F1724',
  textPrimary: '#E6EEF8',
  textSecondary: '#A0AEC0',
  border: '#1F2937',
  primary: '#66A3FF',
  primary700: '#0052CC',
  primary300: '#9FCBFF',
  overlay: 'rgba(255,255,255,0.12)',
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#FF6B6B',
};

export type Theme = typeof lightTheme;

type Mode = 'system' | 'light' | 'dark';

interface ThemeContextValue {
  mode: Mode;
  setMode: (m: Mode) => void;
  toggleTheme: () => void;
  theme: Theme;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

// Theme provider wrapper - manages light/dark mode state
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [mode, setMode] = useState<Mode>('system');

  useEffect(() => {
    (async () => {
      try {
        const v = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
        if (v === 'light' || v === 'dark' || v === 'system') setMode(v as Mode);
      } catch (error) {}
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEYS.THEME, mode);
      } catch (error) {}
    })();
  }, [mode]);

  const effectiveTheme = useMemo(() => {
    const useDark = mode === 'system' ? system === 'dark' : mode === 'dark';
    return useDark ? darkTheme : lightTheme;
  }, [mode, system]);

  const toggleTheme = () => {
    setMode(prev => {
      if (prev === 'system') {
        return system === 'dark' ? 'light' : 'dark';
      }
      return prev === 'dark' ? 'light' : 'dark';
    });
  };

  const value = useMemo(
    () => ({
      mode,
      setMode,
      toggleTheme,
      theme: effectiveTheme,
    }),
    [mode, effectiveTheme, toggleTheme],
  );

  return React.createElement(ThemeContext.Provider, { value }, children);
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

export function useAppTheme() {
  try {
    return useTheme().theme;
  } catch (e) {
    const scheme = useColorScheme();
    return scheme === 'dark' ? darkTheme : lightTheme;
  }
}
