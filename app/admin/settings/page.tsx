'use client';

import { useState, useEffect } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { useApp } from '@/contexts/AppContext';
import { t } from '@/lib/i18n';
import { getAll, reset, exportJson } from '@/lib/store';
import { Post } from '@/lib/types';

export default function SettingsPage() {
  const { lang } = useApp();
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => { setPosts(getAll()); }, []);

  const allPosts = getAll();
  const live = allPosts.filter((p) => p.status === 'published').length;
  const drafts = allPosts.filter((p) => p.status === 'draft').length;
  const tagIds = new Set(allPosts.flatMap((p) => p.tags));

  function handleExport() {
    const json = exportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'root-posts.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleReset() {
    if (!confirm(t('confirm_reset', lang))) return;
    reset();
    setPosts(getAll());
  }

  return (
    <AdminShell breadcrumb="settings" livePosts={live} draftPosts={drafts} totalTags={tagIds.size}>
      <div className="admin-page">
        <div className="admin-page-head">
          <h1>{t('settings_title', lang)}</h1>
        </div>

        <div className="admin-meta-card" style={{ maxWidth: 480 }}>
          <h3>Data</h3>
          <p style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 16, maxWidth: '50ch' }}>
            {lang === 'nl'
              ? `${posts.length} posts opgeslagen in localStorage. Exporteer als JSON backup of reset naar de demo-data.`
              : `${posts.length} posts stored in localStorage. Export as JSON backup or reset to demo data.`}
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={handleExport}>
              {t('export_json', lang)}
            </button>
            <button className="btn btn-danger" onClick={handleReset}>
              {t('reset_demo', lang)}
            </button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
