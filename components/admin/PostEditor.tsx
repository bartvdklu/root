'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import AdminShell from './AdminShell';
import LangFade from '@/components/LangFade';
import { useApp } from '@/contexts/AppContext';
import { t, byLang } from '@/lib/i18n';
import { upsert, getAll, SEED_TAGS } from '@/lib/store';
import { Post, Block, Lang } from '@/lib/types';
import { detectVideoKind, embedUrl } from '@/lib/utils';

type SaveState = 'saved' | 'dirty';

type Props = { post: Post };

export default function PostEditor({ post: initialPost }: Props) {
  const { lang } = useApp();
  const router = useRouter();
  const [post, setPost] = useState<Post>(initialPost);
  const [editorLang, setEditorLang] = useState<Lang>('nl');
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const allPosts = getAll();
  const live = allPosts.filter((p) => p.status === 'published').length;
  const drafts = allPosts.filter((p) => p.status === 'draft').length;
  const tagIds = new Set(allPosts.flatMap((p) => p.tags));

  const save = useCallback((p: Post) => {
    upsert(p);
    setSaveState('saved');
  }, []);

  function markDirty(updater: (prev: Post) => Post) {
    setPost((prev) => {
      const next = updater(prev);
      setSaveState('dirty');
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => save(next), 700);
      return next;
    });
  }

  function setTitle(v: string) {
    markDirty((p) => ({ ...p, title: { ...p.title, [editorLang]: v } }));
  }
  function setLead(v: string) {
    markDirty((p) => ({ ...p, lead: { ...p.lead, [editorLang]: v } }));
  }
  function setExcerpt(v: string) {
    markDirty((p) => ({ ...p, excerpt: { ...p.excerpt, [editorLang]: v } }));
  }

  function setBlock(i: number, block: Block) {
    markDirty((p) => {
      const body = [...(p.body[editorLang] || [])];
      body[i] = block;
      return { ...p, body: { ...p.body, [editorLang]: body } };
    });
  }

  function addBlock(type: Block['type']) {
    const blank: Block =
      type === 'code' ? { type: 'code', lang: 'js', code: '' } :
      type === 'image' ? { type: 'image', src: '', alt: '', caption: '' } :
      type === 'video' ? { type: 'video', src: '', caption: '' } :
      { type, text: '' } as Block;
    markDirty((p) => ({
      ...p,
      body: { ...p.body, [editorLang]: [...(p.body[editorLang] || []), blank] },
    }));
  }

  function removeBlock(i: number) {
    markDirty((p) => {
      const body = (p.body[editorLang] || []).filter((_, idx) => idx !== i);
      return { ...p, body: { ...p.body, [editorLang]: body } };
    });
  }

  function toggleStatus() {
    markDirty((p) => ({ ...p, status: p.status === 'published' ? 'draft' : 'published' }));
  }

  function addTag(tag: string) {
    const id = tag.trim().toLowerCase().replace(/\s+/g, '-');
    if (!id || post.tags.includes(id)) return;
    markDirty((p) => ({ ...p, tags: [...p.tags, id] }));
  }

  function removeTag(id: string) {
    markDirty((p) => ({ ...p, tags: p.tags.filter((t) => t !== id) }));
  }

  const hasNl = !!(post.title.nl || (post.body.nl || []).length > 0);
  const hasEn = !!(post.title.en || (post.body.en || []).length > 0);

  const wordCount = (post.body.nl || [])
    .filter((b) => 'text' in b)
    .reduce((n, b) => n + (('text' in b ? b.text : '') || '').split(/\s+/).filter(Boolean).length, 0);
  const readMin = Math.max(1, Math.round(wordCount / 220));

  return (
    <AdminShell breadcrumb="posts" livePosts={live} draftPosts={drafts} totalTags={tagIds.size}>
      <div className="admin-page">
        {/* TOOLBAR */}
        <div className="admin-editor-toolbar">
          <div className="left">
            <button className="admin-back" onClick={() => router.push('/admin')}>
              {t('back_posts', lang)}
            </button>
            {post.id && (
              <span className="meta" style={{ color: 'var(--ink-3)' }}>/{post.id}</span>
            )}
            <span className={`admin-save-state${saveState === 'dirty' ? ' is-dirty' : ' is-saved'}`}>
              {saveState === 'dirty' ? t('save_saving', lang) : t('save_saved', lang)}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {post.status === 'published' && post.id && (
              <a href={`/posts/${post.id}`} target="_blank" className="btn btn-ghost">
                {t('view_site', lang)}
              </a>
            )}
            <button
              className={`btn ${post.status === 'published' ? '' : 'btn-primary'}`}
              onClick={toggleStatus}
            >
              {post.status === 'published' ? t('unpublish', lang) : t('publish', lang)}
            </button>
          </div>
        </div>

        <div className="admin-editor">
          {/* MAIN COLUMN */}
          <div className="admin-editor-main">
            {/* LANG TABS */}
            <div className="admin-lang-tabs">
              {(['nl', 'en'] as Lang[]).map((l) => {
                const filled = l === 'nl' ? hasNl : hasEn;
                return (
                  <button
                    key={l}
                    className={editorLang === l ? 'is-active' : ''}
                    onClick={() => setEditorLang(l)}
                  >
                    <span className={`lang-dot${filled ? ' is-filled' : ''}`} />
                    {l.toUpperCase()}
                  </button>
                );
              })}
            </div>

            {/* TITLE */}
            <div className="admin-field">
              <input
                className="admin-input is-title"
                placeholder={t('title_label', lang)}
                value={post.title[editorLang] || ''}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus={!post.id}
              />
            </div>

            {/* LEAD */}
            <div className="admin-field">
              <div className="admin-field-label">{t('lead_label', lang)}</div>
              <textarea
                className="admin-textarea is-lead"
                rows={2}
                value={post.lead[editorLang] || ''}
                onChange={(e) => setLead(e.target.value)}
                placeholder="Lead tekst…"
              />
            </div>

            {/* EXCERPT */}
            <div className="admin-field">
              <div className="admin-field-label">{t('excerpt_label', lang)}</div>
              <textarea
                className="admin-textarea"
                rows={2}
                value={post.excerpt[editorLang] || ''}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Excerpt…"
              />
            </div>

            {/* BODY BLOCKS */}
            <div className="admin-field">
              <div className="admin-field-label">{t('body_label', lang)}</div>
              <div className="admin-blocks">
                {(post.body[editorLang] || []).map((block, i) => (
                  <BlockEditorRow
                    key={i}
                    block={block}
                    onChange={(b) => setBlock(i, b)}
                    onDelete={() => removeBlock(i)}
                  />
                ))}
              </div>
              <div className="admin-add-block" style={{ marginTop: 12 }}>
                <span className="meta" style={{ alignSelf: 'center' }}>{t('add_block', lang)}</span>
                {[
                  { type: 'p', label: '¶ paragraaf' },
                  { type: 'h2', label: '# heading' },
                  { type: 'h3', label: '## subhead' },
                  { type: 'quote', label: '" quote' },
                  { type: 'code', label: '</> code' },
                  { type: 'image', label: '▢ afbeelding' },
                  { type: 'video', label: '▷ video' },
                ].map(({ type, label }) => (
                  <button key={type} onClick={() => addBlock(type as Block['type'])}>{label}</button>
                ))}
              </div>
            </div>
          </div>

          {/* SIDEBAR */}
          <div className="admin-editor-side">
            {/* STATUS */}
            <div className="admin-meta-card">
              <h3>{t('status_label', lang)}</h3>
              <button
                className={`admin-publish-toggle ${post.status === 'published' ? 'is-published' : 'is-draft'}`}
                onClick={toggleStatus}
              >
                <div className="toggle-state">
                  <span style={{ color: post.status === 'published' ? 'var(--accent)' : 'var(--warn)' }}>●</span>
                  {' '}
                  {post.status === 'published' ? t('published_label', lang) : t('draft_label', lang)}
                </div>
                <div className="admin-toggle-switch" />
              </button>
            </div>

            {/* META */}
            <div className="admin-meta-card">
              <h3>{t('number_label', lang)}</h3>
              <input
                className="admin-input"
                value={post.number}
                onChange={(e) => markDirty((p) => ({ ...p, number: e.target.value }))}
                style={{ width: 80 }}
              />
            </div>

            {/* TAGS */}
            <div className="admin-meta-card">
              <h3>{t('tags_label', lang)}</h3>
              <div className="admin-tags-list">
                {post.tags.map((id) => {
                  const tag = SEED_TAGS.find((x) => x.id === id);
                  return (
                    <span key={id} className="admin-tag-chip">
                      {tag ? byLang(tag.label, lang) : id}
                      <button onClick={() => removeTag(id)} aria-label={`Remove ${id}`}>×</button>
                    </span>
                  );
                })}
              </div>
              <TagInput onAdd={addTag} />
              <div className="admin-tag-suggestions">
                {SEED_TAGS.filter((tg) => !post.tags.includes(tg.id)).map((tg) => (
                  <button key={tg.id} onClick={() => addTag(tg.id)}>
                    {byLang(tg.label, lang)}
                  </button>
                ))}
              </div>
            </div>

            {/* STATS */}
            <div className="admin-meta-card">
              <h3>{t('stats_label', lang)}</h3>
              <div className="admin-meta-stat">
                <span>{t('words', lang)}</span>
                <strong>{wordCount}</strong>
              </div>
              <div className="admin-meta-stat">
                <span>{t('read_time', lang)}</span>
                <strong>{readMin} {t('min_read', lang)}</strong>
              </div>
              <div className="admin-meta-stat">
                <span>{t('slug', lang)}</span>
                <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{post.id || '—'}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function TagInput({ onAdd }: { onAdd: (v: string) => void }) {
  const [val, setVal] = useState('');
  const { lang } = useApp();
  return (
    <input
      className="admin-tag-input"
      placeholder={t('tag_add_placeholder', lang)}
      value={val}
      onChange={(e) => setVal(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && val.trim()) {
          onAdd(val.trim());
          setVal('');
        }
      }}
    />
  );
}

function BlockEditorRow({ block, onChange, onDelete }: { block: Block; onChange: (b: Block) => void; onDelete: () => void }) {
  const blockClass = block.type === 'h2' ? ' is-h2' : block.type === 'h3' ? ' is-h3' : block.type === 'quote' ? ' is-quote' : block.type === 'code' ? ' is-code' : '';

  return (
    <div className={`admin-block${blockClass}`}>
      <div className="admin-block-type">
        <select
          value={block.type}
          onChange={(e) => {
            const type = e.target.value as Block['type'];
            if (type === 'code') onChange({ type: 'code', lang: 'js', code: '' });
            else if (type === 'image') onChange({ type: 'image', src: '', alt: '', caption: '' });
            else if (type === 'video') onChange({ type: 'video', src: '', caption: '' });
            else onChange({ type, text: '' } as Block);
          }}
        >
          <option value="p">¶ paragraaf</option>
          <option value="h2"># heading</option>
          <option value="h3">## subhead</option>
          <option value="quote">" quote</option>
          <option value="code">&lt;/&gt; code</option>
          <option value="image">▢ afbeelding</option>
          <option value="video">▷ video</option>
        </select>
        {block.type === 'code' && (
          <input
            className="admin-input admin-block-lang"
            value={block.lang}
            onChange={(e) => onChange({ ...block, lang: e.target.value })}
            placeholder="lang"
            style={{ padding: '4px 6px', fontSize: 11, width: '100%' }}
          />
        )}
      </div>

      <div className="admin-block-input">
        {block.type === 'image' ? (
          <ImageBlockEditor block={block} onChange={onChange} />
        ) : block.type === 'video' ? (
          <VideoBlockEditor block={block} onChange={onChange} />
        ) : block.type === 'code' ? (
          <textarea
            rows={4}
            value={block.code}
            onChange={(e) => onChange({ ...block, code: e.target.value })}
            placeholder="// code…"
            style={{ fontFamily: 'var(--font-mono)', fontSize: 13, background: '#1f1e1a', color: '#e8e5d8', borderColor: '#2b2a26' }}
          />
        ) : (
          <textarea
            rows={block.type === 'p' ? 3 : 2}
            value={'text' in block ? block.text : ''}
            onChange={(e) => onChange({ ...block, text: e.target.value } as Block)}
            placeholder={block.type === 'quote' ? '"Quote…"' : block.type === 'h2' ? 'Heading…' : block.type === 'h3' ? 'Sub-heading…' : 'Paragraaf…'}
          />
        )}
      </div>

      <button className="admin-block-del" onClick={onDelete} aria-label="Delete block">×</button>
    </div>
  );
}

function ImageBlockEditor({ block, onChange }: { block: Extract<Block, { type: 'image' }>; onChange: (b: Block) => void }) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      onChange({ ...block, src: e.target?.result as string });
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="media-block">
      {block.src ? (
        <div className="media-preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.src} alt={block.alt || ''} />
          <button className="media-replace" onClick={() => onChange({ ...block, src: '' })}>vervang</button>
        </div>
      ) : (
        <div
          className={`media-drop${drag ? ' is-drag' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
          onClick={() => inputRef.current?.click()}
        >
          <div className="media-drop-icon">▢</div>
          <div className="media-drop-label">Sleep een afbeelding hier of klik om te kiezen</div>
          <div className="media-drop-hint">of plak een URL hieronder</div>
          <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        </div>
      )}
      <div className="media-fields">
        <input className="media-input" placeholder="URL" value={block.src} onChange={(e) => onChange({ ...block, src: e.target.value })} />
        <input className="media-input" placeholder="Alt tekst" value={block.alt} onChange={(e) => onChange({ ...block, alt: e.target.value })} />
        <input className="media-input" placeholder="Bijschrift" value={block.caption} onChange={(e) => onChange({ ...block, caption: e.target.value })} />
      </div>
    </div>
  );
}

function VideoBlockEditor({ block, onChange }: { block: Extract<Block, { type: 'video' }>; onChange: (b: Block) => void }) {
  const kind = detectVideoKind(block.src);

  return (
    <div className="media-block">
      {block.src && kind ? (
        <div className="media-preview">
          {kind === 'youtube' || kind === 'vimeo' ? (
            <iframe src={embedUrl(block.src, kind)} title="video preview" allowFullScreen />
          ) : kind === 'mp4' ? (
            <video src={block.src} controls playsInline />
          ) : null}
          <button className="media-replace" onClick={() => onChange({ ...block, src: '' })}>vervang</button>
        </div>
      ) : (
        <div className="media-drop is-video">
          <div className="media-drop-icon">▷</div>
          <div className="media-drop-label">Plak een YouTube, Vimeo of .mp4 URL</div>
        </div>
      )}
      <div className="media-fields">
        <input className="media-input" placeholder="Video URL (YouTube / Vimeo / .mp4)" value={block.src} onChange={(e) => onChange({ ...block, src: e.target.value })} />
        <input className="media-input" placeholder="Bijschrift" value={block.caption} onChange={(e) => onChange({ ...block, caption: e.target.value })} />
      </div>
    </div>
  );
}
