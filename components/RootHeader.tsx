'use client';

import Link from 'next/link';
import RootMark from './RootMark';
import LangFade from './LangFade';
import TermToggle from './TermToggle';
import { useApp } from '@/contexts/AppContext';
import { t } from '@/lib/i18n';

type Props = {
  active?: 'Posts' | 'About';
};

export default function RootHeader({ active = 'Posts' }: Props) {
  const { lang, theme, toggleLang, toggleTheme } = useApp();

  return (
    <header className="root-header">
      <div className="root-header-inner">
        <Link href="/" className="root-brand" aria-label="ROOT home">
          <RootMark size={26} />
          <span className="root-word">ROOT</span>
          <span className="root-tilde">~/</span>
        </Link>

        <nav className="root-nav" aria-label="primary">
          <Link
            href="/"
            className={`root-nav-link${active === 'Posts' ? ' is-active' : ''}`}
          >
            <LangFade value={lang + 'Posts'}>{t('nav_posts', lang)}</LangFade>
          </Link>
          <Link
            href="/about"
            className={`root-nav-link${active === 'About' ? ' is-active' : ''}`}
          >
            <LangFade value={lang + 'About'}>{t('nav_about', lang)}</LangFade>
          </Link>
        </nav>

        <div className="root-toolbar no-theme-tx">
          <TermToggle
            cmd="lang"
            value={lang}
            fadeKey={lang + ':lang'}
            ariaLabel={`Switch language (current: ${lang})`}
            onClick={toggleLang}
          />
          <TermToggle
            cmd="theme"
            value={theme === 'light' ? 'day' : 'night'}
            fadeKey={theme + ':theme'}
            ariaLabel={`Switch theme (current: ${theme})`}
            onClick={toggleTheme}
          />
        </div>
      </div>
    </header>
  );
}
