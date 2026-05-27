'use client';

import { useMemo } from 'react';
import LangFade from './LangFade';
import { useApp } from '@/contexts/AppContext';
import { t, byLang } from '@/lib/i18n';
import { Post, Tag } from '@/lib/types';

type Props = {
  tags: Tag[];
  posts: Post[];
  active: string | null;
  onToggle: (id: string | null) => void;
  showAll?: boolean;
  max?: number;
};

export default function TagChips({ tags, posts, active, onToggle, showAll = true, max }: Props) {
  const { lang } = useApp();

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    posts.forEach((p) => p.tags.forEach((tag) => { c[tag] = (c[tag] || 0) + 1; }));
    return c;
  }, [posts]);

  const sorted = [...tags].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));
  const visible = max ? sorted.slice(0, max) : sorted;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
      {showAll && (
        <button
          className={`chip${active === null ? ' is-active' : ''}`}
          onClick={() => onToggle(null)}
        >
          <LangFade value={lang + 'all'}>{t('all', lang)}</LangFade>
          <span className="chip-count">{posts.length}</span>
        </button>
      )}
      {visible.filter((tg) => counts[tg.id]).map((tg) => (
        <button
          key={tg.id}
          className={`chip${active === tg.id ? ' is-active' : ''}`}
          onClick={() => onToggle(tg.id)}
        >
          <LangFade value={lang + tg.id}>{byLang(tg.label, lang)}</LangFade>
          <span className="chip-count">{counts[tg.id] || 0}</span>
        </button>
      ))}
    </div>
  );
}
