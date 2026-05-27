export type Lang = 'nl' | 'en';
export type Theme = 'light' | 'dark';

export type BilingualString = { nl: string; en: string };

export type TextBlock = { type: 'p' | 'h2' | 'h3' | 'quote'; text: string };
export type CodeBlock = { type: 'code'; lang: string; code: string };
export type ImageBlock = { type: 'image'; src: string; alt: string; caption: string };
export type VideoBlock = { type: 'video'; src: string; caption: string };

export type Block = TextBlock | CodeBlock | ImageBlock | VideoBlock;

export type Post = {
  id: string;
  number: string;
  date: BilingualString;
  readMin: number;
  tags: string[];
  title: BilingualString;
  lead: BilingualString;
  excerpt: BilingualString;
  body: { nl: Block[]; en: Block[] };
  status: 'draft' | 'published';
  updatedAt: number;
};

export type Tag = {
  id: string;
  label: BilingualString;
};
