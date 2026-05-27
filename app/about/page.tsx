'use client';

import { useMemo, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import RootHeader from '@/components/RootHeader';
import RootFooter from '@/components/RootFooter';
import LangFade from '@/components/LangFade';
import TagCloud from '@/components/TagCloud';
import RootMark from '@/components/RootMark';
import RevealWrapper from '@/components/RevealWrapper';
import { useApp } from '@/contexts/AppContext';
import { getPublished } from '@/lib/store';
import { SEED_TAGS } from '@/lib/seed';
import { Post } from '@/lib/types';

const COPY = {
  nl: {
    eyebrow: '/over',
    hello: 'Hoi, dit is ROOT.',
    lead: 'Random Observations Of a Tech-nerd. Een rustige hoek van het internet waar ik dingen opschrijf die blijven hangen — over code, over hoe ik werk, en soms over wat me opvalt tussendoor.',
    manifesto_eyebrow: '// manifest',
    manifest: [
      { k: 'Geen schema.', v: 'Ik schrijf wanneer er iets te zeggen valt — niet om de week te halen.' },
      { k: 'Geen newsletter funnel.', v: 'Geen "gratis e-book in ruil voor je mail". Lees of lees niet, allebei prima.' },
      { k: 'Geen analytics.', v: 'Ik weet niet of jij hier bent. Dat is rustgevend voor ons allebei.' },
      { k: 'Plain HTML, plain CSS.', v: 'Build-step van nul. Het laadt snel omdat er niks te laden valt.' },
    ],
    me_eyebrow: '// achter het toetsenbord',
    me_title: 'Over mij',
    me_body: 'Ik werk overdag als developer. \'s Avonds soms hetzelfde, maar dan voor mezelf. Lange wandelingen helpen meer dan StackOverflow. Ik hou van talen die je in je hoofd past, terminals die zwart blijven, en mensen die niet bang zijn om iets simpel te maken. Koffie ☕, oude muziek 🎧, en een toetsenbord dat klikt.',
    me_aside: 'Foto komt nog — werkt aan dat blije bureau-shot.',
    topics_eyebrow: '// onderwerpen',
    topics_title: 'Waar ik over schrijf',
    topics_lead: 'Geen vaste categorieën, maar deze tags komen vaak terug:',
    colo_eyebrow: '// colofon',
    colo_title: 'Onder de motorkap',
    colo: [
      { k: 'Gemaakt met', v: 'Next.js, plain CSS, een vleugje TypeScript.' },
      { k: 'Letters', v: 'Geist voor display & body, JetBrains Mono voor headings en meta.' },
      { k: 'Kleur', v: 'Warme cream tonen op licht; warme bijna-zwart op nacht.' },
      { k: 'Hosting', v: 'Vercel.' },
      { k: 'Cookies', v: 'Eentje — voor jouw taal- en thema-voorkeur. Verder niks.' },
    ],
    contact_eyebrow: '// contact',
    contact_title: 'Iets te zeggen?',
    contact_lead: 'Korte berichten welkom. Lange ook, ik lees ze allemaal — al duurt antwoorden soms even.',
    contact_links: [
      { k: 'mail', v: 'hallo@root.blog' },
      { k: 'mastodon', v: '@root@social.example' },
      { k: 'github', v: 'github.com/root-blog' },
    ],
    cta: 'Terug naar de posts →',
    stats_label: 'tot nu toe',
    words_label: 'woorden',
    posts_label: 'posts',
    topics_label: 'onderwerpen',
    coffee_label: 'mokken koffie',
  },
  en: {
    eyebrow: '/about',
    hello: 'Hi, this is ROOT.',
    lead: 'Random Observations Of a Tech-nerd. A quiet corner of the internet where I write down things that stick — about code, about how I work, and sometimes about whatever catches my eye in between.',
    manifesto_eyebrow: '// manifesto',
    manifest: [
      { k: 'No schedule.', v: "I write when there's something to say — not to hit a weekly quota." },
      { k: 'No newsletter funnel.', v: "No 'free e-book in exchange for your email'. Read or don't, both are fine." },
      { k: 'No analytics.', v: "I don't know if you're here. That's relaxing for both of us." },
      { k: 'Plain HTML, plain CSS.', v: "Zero build step. It loads fast because there's nothing to load." },
    ],
    me_eyebrow: '// behind the keyboard',
    me_title: 'About me',
    me_body: "Developer by day. Sometimes the same thing in the evening, but for myself. Long walks help more than Stack Overflow. I like languages that fit in your head, terminals that stay black, and people who aren't afraid to make something simple. Coffee ☕, older music 🎧, and a keyboard that clicks.",
    me_aside: 'Photo coming soon — still working on that happy-desk shot.',
    topics_eyebrow: '// topics',
    topics_title: 'What I write about',
    topics_lead: 'No fixed categories, but these tags keep coming back:',
    colo_eyebrow: '// colophon',
    colo_title: 'Under the hood',
    colo: [
      { k: 'Built with', v: 'Next.js, plain CSS, a sprinkle of TypeScript.' },
      { k: 'Type', v: 'Geist for display & body, JetBrains Mono for headings and meta.' },
      { k: 'Color', v: 'Warm cream tones in day; warm near-black at night.' },
      { k: 'Hosting', v: 'Vercel.' },
      { k: 'Cookies', v: 'Just one — for your language and theme. Nothing else.' },
    ],
    contact_eyebrow: '// contact',
    contact_title: 'Something to say?',
    contact_lead: 'Short messages welcome. Long ones too — I read all of them, even if a reply takes a while.',
    contact_links: [
      { k: 'mail', v: 'hi@root.blog' },
      { k: 'mastodon', v: '@root@social.example' },
      { k: 'github', v: 'github.com/root-blog' },
    ],
    cta: 'Back to the posts →',
    stats_label: 'so far',
    words_label: 'words',
    posts_label: 'posts',
    topics_label: 'topics',
    coffee_label: 'mugs of coffee',
  },
};

export default function AboutPage() {
  const { lang } = useApp();
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    setPosts(getPublished());
  }, []);

  const stats = useMemo(() => {
    const words = posts.reduce((n, p) => {
      const body = p.body?.nl ?? [];
      return n + body
        .filter((b) => 'text' in b)
        .reduce((m, b) => m + (('text' in b ? b.text : '') || '').split(/\s+/).filter(Boolean).length, 0);
    }, 0);
    const tagSet = new Set<string>();
    posts.forEach((p) => p.tags.forEach((tg) => tagSet.add(tg)));
    return { posts: posts.length, words, tags: tagSet.size };
  }, [posts]);

  const copy = COPY[lang];

  return (
    <div className="variant-root about-root">
      <RootHeader active="About" />
      <RevealWrapper />

      <main className="about-main">
        <section className="about-hero reveal">
          <div className="eyebrow about-eye">{copy.eyebrow}</div>
          <h1 className="display about-hello">
            <LangFade value={lang + 'hello'}>{copy.hello}</LangFade>
          </h1>
          <p className="lead about-lead">
            <LangFade value={lang + 'lead'}>{copy.lead}</LangFade>
          </p>

          <div className="about-stats">
            <div className="about-stat">
              <div className="about-stat-num">{stats.posts}</div>
              <div className="about-stat-lbl">
                <LangFade value={lang + 'spo'}>{copy.posts_label}</LangFade>
              </div>
            </div>
            <div className="about-stat">
              <div className="about-stat-num">{stats.words.toLocaleString(lang === 'nl' ? 'nl-NL' : 'en-US')}</div>
              <div className="about-stat-lbl">
                <LangFade value={lang + 'swo'}>{copy.words_label}</LangFade>
              </div>
            </div>
            <div className="about-stat">
              <div className="about-stat-num">{stats.tags}</div>
              <div className="about-stat-lbl">
                <LangFade value={lang + 'sta'}>{copy.topics_label}</LangFade>
              </div>
            </div>
            <div className="about-stat">
              <div className="about-stat-num">∞</div>
              <div className="about-stat-lbl">
                <LangFade value={lang + 'smug'}>{copy.coffee_label} ☕</LangFade>
              </div>
            </div>
          </div>
          <div className="about-stats-cap meta">
            <LangFade value={lang + 'stcap'}>{copy.stats_label}</LangFade>
          </div>
        </section>

        <hr className="about-hr" />

        <section className="about-block reveal">
          <div className="about-section-eye eyebrow">{copy.manifesto_eyebrow}</div>
          <div className="about-manifest">
            {copy.manifest.map((m, i) => (
              <div key={i} className="about-manifest-row reveal" style={{ '--reveal-delay': `${i * 60}ms` } as React.CSSProperties}>
                <h3 className="about-manifest-key">
                  <LangFade value={lang + 'mk' + i}>{m.k}</LangFade>
                </h3>
                <p className="about-manifest-val">
                  <LangFade value={lang + 'mv' + i}>{m.v}</LangFade>
                </p>
              </div>
            ))}
          </div>
        </section>

        <hr className="about-hr" />

        <section className="about-me-section reveal">
          <div className="about-section-eye eyebrow">{copy.me_eyebrow}</div>
          <div className="about-me">
            <div className="about-portrait">
              <div className="about-portrait-frame">
                <div className="about-portrait-placeholder">
                  <RootMark size={56} withCursor />
                </div>
              </div>
              <p className="meta about-portrait-cap">
                <LangFade value={lang + 'pcap'}>{copy.me_aside}</LangFade>
              </p>
            </div>
            <div className="about-me-text">
              <h2 className="about-section-title">
                <LangFade value={lang + 'mt'}>{copy.me_title}</LangFade>
              </h2>
              <p>
                <LangFade value={lang + 'mb'}>{copy.me_body}</LangFade>
              </p>
            </div>
          </div>
        </section>

        <hr className="about-hr" />

        <section className="about-block reveal">
          <div className="about-section-eye eyebrow">{copy.topics_eyebrow}</div>
          <h2 className="about-section-title">
            <LangFade value={lang + 'tt'}>{copy.topics_title}</LangFade>
          </h2>
          <p className="about-section-lead">
            <LangFade value={lang + 'tl'}>{copy.topics_lead}</LangFade>
          </p>
          <div className="about-topics">
            <TagCloud posts={posts} tags={SEED_TAGS} active={null} onToggle={() => {}} />
          </div>
        </section>

        <hr className="about-hr" />

        <section className="about-block reveal">
          <div className="about-section-eye eyebrow">{copy.colo_eyebrow}</div>
          <h2 className="about-section-title">
            <LangFade value={lang + 'ct'}>{copy.colo_title}</LangFade>
          </h2>
          <dl className="about-defs">
            {copy.colo.map((c, i) => (
              <div key={i} className="about-def-row">
                <dt><LangFade value={lang + 'ck' + i}>{c.k}</LangFade></dt>
                <dd><LangFade value={lang + 'cv' + i}>{c.v}</LangFade></dd>
              </div>
            ))}
          </dl>
        </section>

        <hr className="about-hr" />

        <section className="about-block reveal">
          <div className="about-section-eye eyebrow">{copy.contact_eyebrow}</div>
          <h2 className="about-section-title">
            <LangFade value={lang + 'cont'}>{copy.contact_title}</LangFade>
          </h2>
          <p className="about-section-lead">
            <LangFade value={lang + 'contl'}>{copy.contact_lead}</LangFade>
          </p>
          <dl className="about-defs about-contact">
            {copy.contact_links.map((c, i) => (
              <div key={i} className="about-def-row">
                <dt>{c.k}</dt>
                <dd><a className="title-link" href="#">{c.v}</a></dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="about-cta-row reveal">
          <Link href="/" className="about-cta">
            <span className="title-link">
              <LangFade value={lang + 'cta'}>{copy.cta}</LangFade>
            </span>
          </Link>
        </div>
      </main>

      <RootFooter />
    </div>
  );
}
