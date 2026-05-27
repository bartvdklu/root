'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import { useApp } from '@/contexts/AppContext';
import { t, byLang } from '@/lib/i18n';
import { getAll, remove, duplicatePost } from '@/lib/store';
import { SEED_TAGS } from '@/lib/seed';
import { Post } from '@/lib/types';
import { relativeTime } from '@/lib/utils';

type Filter = 'all' | 'published' | 'draft';
type Sort = 'newest' | 'oldest' | 'number';

export default function AdminPostsPage() {
  const { lang } = useApp();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('newest');

  const reload = () => setPosts(getAll());

  useEffect(() => {
    reload();
  }, []);

  const filtered = useMemo(() => {
    let result = [...posts];
    if (filter === 'published') result = result.filter((p) => p.status === 'published');
    if (filter === 'draft') result = result.filter((p) => p.status === 'draft');
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      result = result.filter((p) =>
        byLang(p.title, lang).toLowerCase().includes(q) ||
        p.tags.join(' ').toLowerCase().includes(q)
      );
    }
    if (sort === 'newest') result.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    if (sort === 'oldest') result.sort((a, b) => (a.updatedAt || 0) - (b.updatedAt || 0));
    if (sort === 'number') result.sort((a, b) => parseInt(b.number) - parseInt(a.number));
    return result;
  }, [posts, query, filter, sort, lang]);

  const live = posts.filter((p) => p.status === 'published').length;
  const drafts = posts.filter((p) => p.status === 'draft').length;
  const tagIds = new Set(posts.flatMap((p) => p.tags));

  function handleDelete(id: string) {
    if (!confirm(t('confirm_delete', lang))) return;
    remove(id);
    reload();
  }

  function handleDuplicate(id: string) {
    duplicatePost(id);
    reload();
  }

  return (
    <AdminShell breadcrumb="posts" livePosts={live} draftPosts={drafts} totalTags={tagIds.size}>
      <div className="admin-page">
        <div className="admin-page-head">
          <div>
            <h1>Posts</h1>
            <div className="admin-page-sub">
              {posts.length} {t('total', lang)} · {live} {t('live', lang)} · {drafts} {t('draft', lang)}
            </div>
          </div>
          <div className="admin-page-head-actions">
            <button className="btn btn-primary" onClick={() => router.push('/admin/posts/new')}>
              {t('new_post', lang)}
            </button>
          </div>
        </div>

        <div className="admin-search-row">
          <label className="root-search admin-search" aria-label="search posts">
            <span className="root-search-prompt">$</span>
            <span style={{ color: 'var(--ink-3)', fontWeight: 500 }}>find</span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search_posts', lang)}
            />
          </label>

          <div className="admin-filter-pills">
            {(['all', 'published', 'draft'] as Filter[]).map((f) => (
              <button
                key={f}
                className={filter === f ? 'is-active' : ''}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? t('filter_all', lang) : f === 'published' ? t('filter_live', lang) : t('filter_draft', lang)}
              </button>
            ))}
          </div>

          <select
            className="btn"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}
          >
            <option value="newest">{t('sort_newest', lang)}</option>
            <option value="oldest">{t('sort_oldest', lang)}</option>
            <option value="number">{t('sort_number', lang)}</option>
          </select>
        </div>

        <div className="admin-table">
          <div className="admin-tr admin-th">
            <span>{t('col_number', lang)}</span>
            <span>{t('col_title', lang)}</span>
            <span>{t('col_tags', lang)}</span>
            <span>{t('col_edited', lang)}</span>
            <span>{t('col_status', lang)}</span>
            <span></span>
          </div>

          {filtered.length === 0 && (
            <div className="admin-empty">{t('no_results', lang)}</div>
          )}

          {filtered.map((p) => {
            const tagLabels = p.tags
              .map((tg) => SEED_TAGS.find((x) => x.id === tg))
              .filter(Boolean)
              .map((tag) => byLang(tag!.label, lang))
              .join(', ');

            return (
              <div
                key={p.id}
                className="admin-tr admin-row"
                onClick={() => router.push(`/admin/posts/${p.id}`)}
              >
                <span className="admin-cell-num">{p.number}</span>
                <span className="admin-cell-title">{byLang(p.title, lang) || '(geen titel)'}</span>
                <span className="admin-cell-tags">{tagLabels}</span>
                <span className="admin-cell-date">{relativeTime(p.updatedAt, lang)}</span>
                <span className={`admin-cell-status admin-status-${p.status}`}>
                  <span className="admin-status-dot" />
                  {p.status === 'published' ? t('live', lang) : t('draft', lang)}
                </span>
                <span className="admin-cell-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    title={t('duplicate', lang)}
                    onClick={() => handleDuplicate(p.id)}
                  >⎘</button>
                  <button
                    title={t('delete', lang)}
                    onClick={() => handleDelete(p.id)}
                  >×</button>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </AdminShell>
  );
}
