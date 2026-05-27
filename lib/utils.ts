import { Lang } from './types';

export function relativeTime(ms: number, lang: Lang): string {
  const diff = Date.now() - ms;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  const weeks = Math.floor(diff / 604800000);

  if (lang === 'nl') {
    if (mins < 1) return 'zojuist';
    if (mins < 60) return `${mins} min geleden`;
    if (hours < 24) return `${hours} u geleden`;
    if (days < 7) return `${days} d geleden`;
    return `${weeks} w geleden`;
  } else {
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins} min ago`;
    if (hours < 24) return `${hours} h ago`;
    if (days < 7) return `${days} d ago`;
    return `${weeks} w ago`;
  }
}

export type VideoKind = 'youtube' | 'vimeo' | 'mp4' | null;

export function detectVideoKind(src: string): VideoKind {
  if (!src) return null;
  if (/youtu\.be\/|youtube\.com\/(watch|embed|shorts)/.test(src)) return 'youtube';
  if (/vimeo\.com/.test(src)) return 'vimeo';
  if (/\.mp4(\?|$)/i.test(src)) return 'mp4';
  return null;
}

export function embedUrl(src: string, kind: VideoKind): string {
  if (kind === 'youtube') {
    const m = src.match(/(?:v=|youtu\.be\/|embed\/)([^&?/]+)/);
    const id = m ? m[1] : '';
    return `https://www.youtube.com/embed/${id}`;
  }
  if (kind === 'vimeo') {
    const m = src.match(/vimeo\.com\/(\d+)/);
    const id = m ? m[1] : '';
    return `https://player.vimeo.com/video/${id}`;
  }
  return src;
}
