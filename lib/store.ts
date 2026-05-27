'use client';

import { Post } from './types';
import { SEED_POSTS, SEED_TAGS } from './seed';

const POSTS_KEY = 'root-posts-v1';

function clone<T>(o: T): T {
  return JSON.parse(JSON.stringify(o));
}

function seedFromBuiltins(): Post[] {
  return SEED_POSTS.map((p, i) => ({
    ...clone(p),
    status: 'published' as const,
    updatedAt: 1746500000000 - i * 86400000 * 7,
  }));
}

function load(): Post[] {
  try {
    const raw = localStorage.getItem(POSTS_KEY);
    if (!raw) {
      const seed = seedFromBuiltins();
      localStorage.setItem(POSTS_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return seedFromBuiltins();
  }
}

function save(posts: Post[]) {
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
}

function genId(title: string): string {
  const base = (title || 'untitled')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 40) || 'post';
  let id = base;
  let n = 2;
  const posts = load();
  while (posts.some((p) => p.id === id)) {
    id = base + '-' + n++;
  }
  return id;
}

export function nextNumber(): string {
  const posts = load();
  const nums = posts.map((p) => parseInt(p.number, 10)).filter((n) => !isNaN(n));
  const max = nums.length ? Math.max(...nums) : 0;
  return String(max + 1).padStart(3, '0');
}

export function todayDate(): { nl: string; en: string } {
  const d = new Date();
  const nlMonths = ['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
  const enMonths = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return {
    nl: `${String(d.getDate()).padStart(2, '0')} ${nlMonths[d.getMonth()]} ${d.getFullYear()}`,
    en: `${enMonths[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`,
  };
}

export function blankPost(): Post {
  return {
    id: '',
    number: nextNumber(),
    date: todayDate(),
    readMin: 1,
    tags: [],
    title: { nl: '', en: '' },
    lead: { nl: '', en: '' },
    excerpt: { nl: '', en: '' },
    body: { nl: [], en: [] },
    status: 'draft',
    updatedAt: Date.now(),
  };
}

export function getAll(): Post[] {
  return load();
}

export function getPublished(): Post[] {
  return load()
    .filter((p) => p.status === 'published')
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export function getById(id: string): Post | null {
  return load().find((p) => p.id === id) ?? null;
}

export function upsert(post: Post): Post {
  const posts = load();
  if (!post.id) post.id = genId(post.title.nl || post.title.en);
  post.updatedAt = Date.now();
  const words = (post.body.nl || [])
    .filter((b) => b.type === 'p' || b.type === 'h2' || b.type === 'h3' || b.type === 'quote')
    .reduce((n, b) => n + (('text' in b ? b.text : '') || '').split(/\s+/).length, 0);
  post.readMin = Math.max(1, Math.round(words / 220));
  const idx = posts.findIndex((p) => p.id === post.id);
  if (idx >= 0) posts[idx] = post;
  else posts.unshift(post);
  save(posts);
  return post;
}

export function remove(id: string): void {
  const posts = load().filter((p) => p.id !== id);
  save(posts);
}

export function reset(): Post[] {
  localStorage.removeItem(POSTS_KEY);
  return load();
}

export function duplicatePost(id: string): Post | null {
  const original = getById(id);
  if (!original) return null;
  const num = nextNumber();
  const newPost: Post = {
    ...clone(original),
    id: genId(original.title.nl || original.title.en),
    number: num,
    status: 'draft',
    updatedAt: Date.now(),
    date: todayDate(),
  };
  upsert(newPost);
  return newPost;
}

export function exportJson(): string {
  return JSON.stringify(load(), null, 2);
}

export { SEED_TAGS };
