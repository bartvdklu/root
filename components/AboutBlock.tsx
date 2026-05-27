'use client';

import RootMark from './RootMark';
import LangFade from './LangFade';
import { useApp } from '@/contexts/AppContext';
import { t } from '@/lib/i18n';

export default function AboutBlock() {
  const { lang } = useApp();

  return (
    <aside className="about-block-aside reveal">
      <div className="about-mark">
        <span style={{ color: 'var(--ink-2)' }}>
          <RootMark size={28} />
        </span>
      </div>
      <div>
        <div className="eyebrow" style={{ marginBottom: 4 }}>
          <LangFade value={lang + 'about'}>{t('about_title', lang)}</LangFade>
        </div>
        <p>
          <LangFade value={lang + 'aboutbody'}>{t('about_body', lang)}</LangFade>
        </p>
      </div>
    </aside>
  );
}
