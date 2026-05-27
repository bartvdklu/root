'use client';

import { useState, useEffect } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { useApp } from '@/contexts/AppContext';
import { t, byLang } from '@/lib/i18n';
import { getAll, SEED_TAGS } from '@/lib/store';
import { Post } from '@/lib/types';

export default function TagsPage() {
  const { lang } = useApp();
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => { setPosts(getAll()); }, []);

  const allPosts = getAll();
  const live = allPosts.filter((p) => p.status === 'published').length;
  const drafts = allPosts.filter((p) => p.status === 'draft').length;

  const counts: Record<string, number> = {};
  posts.forEach((p) => p.tags.forEach((tg) => { counts[tg] = (counts[tg] || 0) + 1; }));

  const tagRows = SEED_TAGS
    .map((tg) => ({ ...tg, count: counts[tg.id] || 0 }))
    .sort((a, b) => b.count - a.count);

  return (
    <AdminShell breadcrumb="tags" livePosts={live} draftPosts={drafts} totalTags={SEED_TAGS.length}>
      <div className="admin-page">
        <div className="admin-page-head">
          <div>
            <h1>{t('tags_title', lang)}</h1>
            <div className="admin-page-sub">{SEED_TAGS.length} tags</div>
          </div>
        </div>

        <div className="admin-table">
          <div className="admin-tr admin-th" style={{ gridTemplateColumns: '1fr 160px 80px' }}>
            <span>label</span>
            <span>#id</span>
            <span>{t('tag_usage', lang)}</span>
          </div>
          {tagRows.map((tg) => (
            <div
              key={tg.id}
              className="admin-tr"
              style={{ gridTemplateColumns: '1fr 160px 80px' }}
            >
              <span className="admin-cell-title">{byLang(tg.label, lang)}</span>
              <span className="admin-cell-tags">#{tg.id}</span>
              <span className="admin-cell-num">{tg.count}</span>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
