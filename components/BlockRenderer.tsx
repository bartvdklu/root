import { Block } from '@/lib/types';
import { detectVideoKind, embedUrl } from '@/lib/utils';

type Props = { blocks: Block[] };

export default function BlockRenderer({ blocks }: Props) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.type === 'p') return <p key={i}>{b.text}</p>;

        if (b.type === 'h2') return <h2 key={i} className="art-h2">{b.text}</h2>;

        if (b.type === 'h3') return <h3 key={i}>{b.text}</h3>;

        if (b.type === 'code') return (
          <pre key={i} className="art-code"><code>{b.code}</code></pre>
        );

        if (b.type === 'quote') return (
          <blockquote key={i} className="art-quote">{b.text}</blockquote>
        );

        if (b.type === 'image' && b.src) return (
          <figure key={i} className="art-figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.src} alt={b.alt || ''} loading="lazy" />
            {b.caption && <figcaption>{b.caption}</figcaption>}
          </figure>
        );

        if (b.type === 'video' && b.src) {
          const kind = detectVideoKind(b.src);
          return (
            <figure key={i} className="art-figure art-video">
              {kind === 'youtube' || kind === 'vimeo' ? (
                <div className="art-video-frame">
                  <iframe
                    src={embedUrl(b.src, kind)}
                    title="video"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : kind === 'mp4' ? (
                <video src={b.src} controls playsInline />
              ) : (
                <a href={b.src} target="_blank" rel="noreferrer" className="art-video-fallback">
                  {b.src}
                </a>
              )}
              {b.caption && <figcaption>{b.caption}</figcaption>}
            </figure>
          );
        }

        return null;
      })}
    </>
  );
}
