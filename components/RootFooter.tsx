'use client';

import LangFade from './LangFade';
import { useApp } from '@/contexts/AppContext';
import { t } from '@/lib/i18n';

export default function RootFooter() {
  const { lang } = useApp();

  return (
    <footer className="root-footer">
      <div className="root-footer-inner">
        <div>
          <span style={{ color: 'var(--ink-2)' }}>ROOT</span>
          {' — '}
          <LangFade value={lang + 'tagline'}>{t('type_on_brand', lang)}</LangFade>
        </div>
        <div>
          © 2026 ·{' '}
          <a href="#" className="title-link" style={{ fontFamily: 'var(--font-mono)' }}>
            Mastodon
          </a>{' '}
          ·{' '}
          <a href="#" className="title-link" style={{ fontFamily: 'var(--font-mono)' }}>
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
