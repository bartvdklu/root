'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Lang, Theme } from '@/lib/types';

type AppContextValue = {
  lang: Lang;
  theme: Theme;
  setLang: (l: Lang) => void;
  setTheme: (t: Theme) => void;
  toggleLang: () => void;
  toggleTheme: () => void;
};

const AppContext = createContext<AppContextValue>({
  lang: 'nl',
  theme: 'light',
  setLang: () => {},
  setTheme: () => {},
  toggleLang: () => {},
  toggleTheme: () => {},
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('nl');
  const [theme, setThemeState] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedLang = localStorage.getItem('root-lang') as Lang | null;
    const storedTheme = localStorage.getItem('root-theme') as Theme | null;
    const browserLang = (navigator.language || 'en').toLowerCase().startsWith('nl') ? 'nl' : 'en';
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    setLangState(storedLang ?? browserLang);
    setThemeState(storedTheme ?? systemTheme);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('root-theme', theme);
  }, [theme, mounted]);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.setAttribute('lang', lang);
    localStorage.setItem('root-lang', lang);
  }, [lang, mounted]);

  const setLang = (l: Lang) => setLangState(l);
  const setTheme = (t: Theme) => setThemeState(t);
  const toggleLang = () => setLangState((l) => (l === 'nl' ? 'en' : 'nl'));
  const toggleTheme = () => setThemeState((t) => (t === 'light' ? 'dark' : 'light'));

  return (
    <AppContext.Provider value={{ lang, theme, setLang, setTheme, toggleLang, toggleTheme }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
