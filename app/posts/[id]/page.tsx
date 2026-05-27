'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import RootHeader from '@/components/RootHeader';
import RootFooter from '@/components/RootFooter';
import LangFade from '@/components/LangFade';
import BlockRenderer from '@/components/BlockRenderer';
import RevealWrapper from '@/components/RevealWrapper';
import { useApp } from '@/contexts/AppContext';
import { t, byLang } from '@/lib/i18n';
import { getPublished } from '@/lib/store';
import { SEED_TAGS } from '@/lib/seed';
import { Post } from '@/lib/types';

export default function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { lang } = useApp();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    setPosts(getPublished());
    window.scrollTo(0, 0);
  }, [id]);

  const post = posts.find((p) => p.id === id) ?? posts[0];
  const more = post ? posts.filter((p) => p.id !== post.id).slice(0, 3) : [];

  if (!post) return null;

  const body = post.body ? (lang === 'nl' ? post.body.nl : post.body.en) : null;

  return (
    <div className="variant-root art-root">
      <RootHeader active="Posts" />
      <RevealWrapper />

      <main className="art-main">
        <Link href="/" className="art-back">
          <LangFade value={lang + 'back'}>{t('back', lang)}</LangFade>
        </Link>

        <header className="art-head reveal">
          <div className="eyebrow art-eyebrow">
            <span style={{ color: 'var(--accent)' }}>●</span>
            <span>{post.number}</span>
            <span style={{ color: 'var(--ink-4)' }}>·</span>
            <LangFade value={lang + post.id + 'd'}>{byLang(post.date, lang)}</LangFade>
            <span style={{ color: 'var(--ink-4)' }}>·</span>
            <span>{post.readMin} {t('minRead', lang)}</span>
          </div>

          <h1 className="display art-title">
            <LangFade value={lang + post.id}>{byLang(post.title, lang)}</LangFade>
          </h1>

          {post.lead && byLang(post.lead, lang) && (
            <p className="lead art-lead">
              <LangFade value={lang + post.id + 'lead'}>{byLang(post.lead, lang)}</LangFade>
            </p>
          )}

          <div className="art-tags">
            {post.tags.map((tg) => {
              const tag = SEED_TAGS.find((x) => x.id === tg);
              return (
                <span key={tg} className="chip chip-mini">
                  <LangFade value={lang + tg + post.id}>
                    #{tag ? byLang(tag.label, lang) : tg}
                  </LangFade>
                </span>
              );
            })}
          </div>
        </header>

        <article className="art-body reveal">
          {body && body.length > 0 ? (
            <BlockRenderer blocks={body} />
          ) : (
            <p className="art-draft meta">
              <LangFade value={lang + 'draft'}>
                {lang === 'nl'
                  ? 'Deze post is nog een schets — het idee staat, het uittypen volgt nog.'
                  : 'This post is still a draft — the idea is there, full write-up coming.'}
              </LangFade>
            </p>
          )}
        </article>

        <hr className="art-hr" />

        <section className="art-more reveal">
          <div className="eyebrow" style={{ marginBottom: 16 }}>
            <LangFade value={lang + 'more'}>{t('article_more', lang)}</LangFade>
          </div>
          <div className="art-more-grid">
            {more.map((p) => (
              <Link key={p.id} href={`/posts/${p.id}`} className="art-more-card">
                <div className="meta art-more-meta">
                  <span style={{ color: 'var(--accent)' }}>●</span>
                  <span style={{ color: 'var(--ink-4)' }}>{p.number}</span>
                </div>
                <h4 className="art-more-title">
                  <span className="title-link">
                    <LangFade value={lang + p.id + 'more'}>{byLang(p.title, lang)}</LangFade>
                  </span>
                </h4>
                <p className="meta" style={{ color: 'var(--ink-3)', maxWidth: 'none' }}>
                  <LangFade value={lang + p.id + 'dmore'}>{byLang(p.date, lang)}</LangFade>
                  {' · '}{p.readMin} {t('minRead', lang)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <RootFooter />
    </div>
  );
}
