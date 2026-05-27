'use client';

import LangFade from './LangFade';
import { useApp } from '@/contexts/AppContext';
import { t } from '@/lib/i18n';

type Props = {
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
};

export default function SearchBar({ value, onChange, autoFocus }: Props) {
  const { lang } = useApp();

  return (
    <label className="root-search" aria-label="search">
      <span className="root-search-prompt">$</span>
      <span style={{ color: 'var(--ink-3)', fontWeight: 500 }}>find</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t('search_placeholder', lang)}
        autoFocus={autoFocus}
      />
      {value && (
        <button className="root-search-clear" onClick={() => onChange('')} aria-label="clear">
          ×
        </button>
      )}
    </label>
  );
}
