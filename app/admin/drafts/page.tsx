'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import { useApp } from '@/contexts/AppContext';
import { t, byLang } from '@/lib/i18n';
import { getAll, remove } from '@/lib/store';
import { Post } from '@/lib/types';
import { relativeTime } from '@/lib/utils';

export default function DraftsPage() {
  const { lang } = useApp();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);

  const reload = () => setPosts(getAll().filter((p) => p.status === 'draft'));

  useEffect(() => { reload(); }, []);

  const allPosts = getAll();
  const live = allPosts.filter((p) => p.status === 'published').length;
  const drafts = allPosts.filter((p) => p.status === 'draft').length;
  const tagIds = new Set(allPosts.flatMap((p) => p.tags));

  function handleDelete(id: string) {
    if (!confirm(t('confirm_delete', lang))) return;
    remove(id);
    reload();
  }

  return (
    <AdminShell breadcrumb="drafts" livePosts={live} draftPosts={drafts} totalTags={tagIds.size}>
      <div className="admin-page">
        <div className="admin-page-head">
          <div>
            <h1>{t('drafts', lang)}</h1>
            <div className="admin-page-sub">{posts.length} {t('draft', lang)}</div>
          </div>
          <div className="admin-page-head-actions">
            <button className="btn btn-primary" onClick={() => router.push('/admin/posts/new')}>
              {t('new_post', lang)}
            </button>
          </div>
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

          {posts.length === 0 && (
            <div className="admin-empty">Geen concepten.</div>
          )}

          {posts.map((p) => (
            <div
              key={p.id}
              className="admin-tr admin-row"
              onClick={() => router.push(`/admin/posts/${p.id}`)}
            >
              <span className="admin-cell-num">{p.number}</span>
              <span className="admin-cell-title">{byLang(p.title, lang) || '(geen titel)'}</span>
              <span className="admin-cell-tags">{p.tags.join(', ')}</span>
              <span className="admin-cell-date">{relativeTime(p.updatedAt, lang)}</span>
              <span className="admin-cell-status admin-status-draft">
                <span className="admin-status-dot" />
                {t('draft', lang)}
              </span>
              <span className="admin-cell-actions" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => handleDelete(p.id)}>×</button>
              </span>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
