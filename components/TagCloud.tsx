'use client';

import { useMemo } from 'react';
import LangFade from './LangFade';
import { useApp } from '@/contexts/AppContext';
import { byLang } from '@/lib/i18n';
import { Post, Tag } from '@/lib/types';

type Props = {
  posts: Post[];
  tags: Tag[];
  active: string | null;
  onToggle: (id: string) => void;
};

export default function TagCloud({ posts, tags, active, onToggle }: Props) {
  const { lang } = useApp();

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    posts.forEach((p) => p.tags.forEach((tag) => { c[tag] = (c[tag] || 0) + 1; }));
    return c;
  }, [posts]);

  const max = Math.max(...Object.values(counts), 1);
  const min = Math.min(...Object.values(counts), 1);

  const sized = tags
    .filter((tg) => counts[tg.id])
    .map((tg) => {
      const n = counts[tg.id];
      const ratio = max === min ? 0.5 : (n - min) / (max - min);
      const fs = 13 + ratio * 8;
      return { tg, n, fs };
    })
    .sort((a, b) => b.n - a.n);

  return (
    <div className="tag-cloud">
      {sized.map(({ tg, n, fs }) => (
        <button
          key={tg.id}
          className={`chip${active === tg.id ? ' is-active' : ''}`}
          onClick={() => onToggle(tg.id)}
          style={{ fontSize: fs, padding: `${4 + (fs - 13) * 0.4}px ${10 + (fs - 13) * 0.6}px` }}
        >
          <LangFade value={lang + tg.id + 'cloud'}>{byLang(tg.label, lang)}</LangFade>
          <span className="chip-count" style={{ fontSize: fs - 4 }}>{n}</span>
        </button>
      ))}
    </div>
  );
}
