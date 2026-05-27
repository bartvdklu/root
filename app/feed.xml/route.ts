import { SEED_POSTS } from '@/lib/seed';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://root.blog';
  const posts = SEED_POSTS.filter((p) => p.status === 'published');

  const items = posts
    .map((p) => `
    <item>
      <title><![CDATA[${p.title.nl}]]></title>
      <link>${baseUrl}/posts/${p.id}</link>
      <guid>${baseUrl}/posts/${p.id}</guid>
      <pubDate>${new Date(p.updatedAt).toUTCString()}</pubDate>
      <description><![CDATA[${p.excerpt.nl}]]></description>
    </item>`)
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>ROOT — Random Observations Of a Tech-nerd</title>
    <link>${baseUrl}</link>
    <description>Korte stukken over code, kleine ergernissen en dingen die opvallen tussendoor.</description>
    <language>nl</language>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml"/>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
