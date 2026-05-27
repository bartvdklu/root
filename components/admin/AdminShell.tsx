'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import RootMark from '@/components/RootMark';
import TermToggle from '@/components/TermToggle';
import { useApp } from '@/contexts/AppContext';
import { t } from '@/lib/i18n';

type Props = {
  children: ReactNode;
  breadcrumb?: string;
  livePosts?: number;
  draftPosts?: number;
  totalTags?: number;
};

export default function AdminShell({ children, breadcrumb = 'posts', livePosts = 0, draftPosts = 0, totalTags = 0 }: Props) {
  const { lang, theme, toggleLang, toggleTheme } = useApp();
  const pathname = usePathname();

  const sideLinks = [
    { href: '/admin', label: `${t('all_posts', lang)}`, count: livePosts + draftPosts, matchFn: (p: string) => p === '/admin' || p.startsWith('/admin/posts') },
    { href: '/admin/drafts', label: t('drafts', lang), count: draftPosts, matchFn: (p: string) => p === '/admin/drafts' },
    { href: '/admin/tags', label: t('tags_title', lang), count: totalTags, matchFn: (p: string) => p === '/admin/tags' },
  ];

  const systemLinks = [
    { href: '/admin/settings', label: t('settings_link', lang), matchFn: (p: string) => p === '/admin/settings' },
  ];

  return (
    <div className="admin-shell">
      {/* TOP BAR */}
      <div className="admin-topbar">
        <Link href="/admin" className="admin-brand">
          <RootMark size={20} />
          <span>ROOT</span>
          <span className="admin-path">
            ~/admin/<span className="admin-path-cur">{breadcrumb}</span>
          </span>
        </Link>
        <div className="admin-tools">
          <Link href="/" className="admin-view-site" target="_blank">
            <span>{t('view_all_site', lang)}</span>
          </Link>
          <TermToggle
            cmd="lang"
            value={lang}
            fadeKey={lang + ':admin:lang'}
            ariaLabel={`Switch language (current: ${lang})`}
            onClick={toggleLang}
          />
          <TermToggle
            cmd="theme"
            value={theme === 'light' ? 'day' : 'night'}
            fadeKey={theme + ':admin:theme'}
            ariaLabel={`Switch theme (current: ${theme})`}
            onClick={toggleTheme}
          />
        </div>
      </div>

      {/* SIDEBAR */}
      <nav className="admin-side" aria-label="admin navigation">
        <div className="admin-side-section">
          <div className="admin-side-label">{t('posts_section', lang)}</div>
          {sideLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`admin-side-link${l.matchFn(pathname) ? ' is-active' : ''}`}
            >
              {l.label}
              <span className="admin-side-count">{l.count}</span>
            </Link>
          ))}
        </div>

        <div className="admin-side-section">
          <div className="admin-side-label">{t('system_section', lang)}</div>
          {systemLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`admin-side-link${l.matchFn(pathname) ? ' is-active' : ''}`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="admin-side-stats">
          <div className="admin-stat-row">
            <span>{t('live', lang)}</span>
            <strong>{livePosts}</strong>
          </div>
          <div className="admin-stat-row">
            <span>{t('draft', lang)}</span>
            <strong>{draftPosts}</strong>
          </div>
          <div className="admin-stat-row">
            <span>{t('tags_title', lang)}</span>
            <strong>{totalTags}</strong>
          </div>
        </div>
      </nav>

      {/* MAIN */}
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}
