'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import RootHeader from '@/components/RootHeader';
import RootFooter from '@/components/RootFooter';
import LangFade from '@/components/LangFade';
import SearchBar from '@/components/SearchBar';
import TagChips from '@/components/TagChips';
import TagCloud from '@/components/TagCloud';
import AboutBlock from '@/components/AboutBlock';
import RevealWrapper from '@/components/RevealWrapper';
import { useApp } from '@/contexts/AppContext';
import { t, byLang } from '@/lib/i18n';
import { getPublished } from '@/lib/store';
import { SEED_TAGS } from '@/lib/seed';
import { Post } from '@/lib/types';

export default function HomePage() {
  const { lang } = useApp();
  const [posts, setPosts] = useState<Post[]>([]);
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    setPosts(getPublished());
  }, []);

  const featured = posts[0];
  const rest = posts.slice(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rest.filter((p) => {
      if (activeTag && !p.tags.includes(activeTag)) return false;
      if (!q) return true;
      const hay = (byLang(p.title, lang) + ' ' + byLang(p.excerpt, lang) + ' ' + p.tags.join(' ')).toLowerCase();
      return hay.includes(q);
    });
  }, [query, activeTag, lang, rest]);

  if (!featured) return null;

  return (
    <div className="variant-root va-root">
      <RootHeader active="Posts" />
      <RevealWrapper />

      <main className="va-main">
        {/* HERO */}
        <section className="va-hero reveal" style={{ gridColumn: 1 }}>
          <div className="eyebrow va-eyebrow">
            <span style={{ color: 'var(--accent)' }}>●</span>
            <LangFade value={lang + 'feat'}>{t('feat_eyebrow', lang)}</LangFade>
            <span style={{ color: 'var(--ink-4)' }}>·</span>
            <LangFade value={lang + featured.id + 'date'}>{byLang(featured.date, lang)}</LangFade>
          </div>
          <h1 className="display va-title">
            <Link href={`/posts/${featured.id}`} className="title-link">
              <LangFade value={lang + featured.id}>{byLang(featured.title, lang)}</LangFade>
            </Link>
          </h1>
          {byLang(featured.lead, lang) && (
            <p className="lead va-lead">
              <LangFade value={lang + featured.id + 'lead'}>{byLang(featured.lead, lang)}</LangFade>
            </p>
          )}
          <div className="va-hero-meta">
            <span className="meta">{featured.number}</span>
            <span className="meta">{featured.readMin} {t('minRead', lang)}</span>
            <span className="va-hero-tags">
              {featured.tags.map((tg) => {
                const tag = SEED_TAGS.find((x) => x.id === tg);
                return (
                  <span key={tg} className="meta va-mini-tag">#{tag ? byLang(tag.label, lang) : tg}</span>
                );
              })}
            </span>
          </div>
        </section>

        {/* FILTER */}
        <section className="va-filter reveal" style={{ gridColumn: 1 }}>
          <div className="va-filter-search">
            <SearchBar value={query} onChange={setQuery} />
          </div>
          <TagChips tags={SEED_TAGS} posts={rest} active={activeTag} onToggle={setActiveTag} max={8} />
        </section>

        {/* LIST */}
        <section className="va-list" style={{ gridColumn: 1 }}>
          {filtered.length === 0 && (
            <div className="va-empty meta">
              <LangFade value={lang + 'empty'}>{t('no_results', lang)}</LangFade>
            </div>
          )}
          {filtered.map((p, i) => (
            <article
              key={p.id}
              className="va-row reveal"
              style={{ '--reveal-delay': `${i * 50}ms` } as React.CSSProperties}
            >
              <div className="va-row-meta">
                <span className="meta va-row-num">{p.number}</span>
                <span className="meta va-row-date">
                  <LangFade value={lang + p.id + 'd'}>{byLang(p.date, lang)}</LangFade>
                </span>
              </div>
              <div className="va-row-body">
                <h3 className="va-row-title">
                  <Link href={`/posts/${p.id}`} className="title-link">
                    <LangFade value={lang + p.id}>{byLang(p.title, lang)}</LangFade>
                  </Link>
                </h3>
                <p className="excerpt">
                  <LangFade value={lang + p.id + 'x'}>{byLang(p.excerpt, lang)}</LangFade>
                </p>
                <div className="va-row-tags">
                  {p.tags.map((tg) => {
                    const tag = SEED_TAGS.find((x) => x.id === tg);
                    return (
                      <button
                        key={tg}
                        className={`chip chip-mini${activeTag === tg ? ' is-active' : ''}`}
                        onClick={() => setActiveTag(activeTag === tg ? null : tg)}
                      >
                        <LangFade value={lang + tg + p.id}>{tag ? byLang(tag.label, lang) : tg}</LangFade>
                      </button>
                    );
                  })}
                  <span className="meta va-readmin">· {p.readMin} {t('minRead', lang)}</span>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* SIDEBAR */}
        <aside className="va-side">
          <div className="va-side-block reveal">
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              <LangFade value={lang + 'topics'}>{t('explore_topics', lang)}</LangFade>
            </div>
            <TagCloud
              posts={posts}
              tags={SEED_TAGS}
              active={activeTag}
              onToggle={(id) => setActiveTag(activeTag === id ? null : id)}
            />
          </div>
          <div className="va-side-block reveal">
            <AboutBlock />
          </div>
        </aside>
      </main>

      <RootFooter />

      <style>{`
        .va-root { --col-main: 660px; }
        .va-main {
          max-width: 1180px; margin: 0 auto;
          display: grid;
          grid-template-columns: minmax(0, var(--col-main)) 280px;
          gap: 80px;
          padding: 64px 32px 48px;
        }
        .va-eyebrow { display: inline-flex; gap: 10px; align-items: center; margin-bottom: 18px; }
        .va-title { margin: 0 0 22px; }
        .va-lead { margin: 0 0 22px; max-width: 60ch; }
        .va-hero-meta { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; color: var(--ink-3); padding-bottom: 22px; border-bottom: 1px solid var(--paper-edge); }
        .va-hero-tags { display: inline-flex; gap: 8px; }
        .va-mini-tag { color: var(--accent); }
        .va-filter { grid-column: 1; display: grid; grid-template-columns: 1fr; gap: 14px; margin-top: 8px; }
        .va-filter-search { max-width: 520px; }
        .va-list { grid-column: 1; display: flex; flex-direction: column; }
        .va-empty { padding: 32px 0; color: var(--ink-3); }
        .va-row { display: grid; grid-template-columns: 130px 1fr; gap: 24px; padding: 28px 0; border-bottom: 1px solid var(--paper-edge); }
        .va-row-meta { display: flex; flex-direction: column; gap: 4px; padding-top: 4px; }
        .va-row-num { font-size: 11px; color: var(--ink-4); letter-spacing: 0.08em; }
        .va-row-date { color: var(--ink-3); }
        .va-row-body { min-width: 0; }
        .va-row-title { font-size: 22px; margin: 0 0 8px; letter-spacing: -0.03em; }
        .va-row-tags { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 12px; }
        .va-readmin { margin-left: 4px; }
        .va-side { grid-column: 2; grid-row: 1 / span 4; position: sticky; top: 100px; display: flex; flex-direction: column; gap: 36px; align-self: start; }
        .va-side-block { padding-top: 4px; }
      `}</style>
    </div>
  );
}
