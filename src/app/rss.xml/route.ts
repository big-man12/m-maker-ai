import { guides, products, SITE_URL, DEFAULT_PRICE_DATE } from '@/lib/products';

// RSS: 새 글(가이드)과 상품 페이지 목록을 검색 엔진에 알리는 주소 (/rss.xml)
// 네이버 서치어드바이저 '요청 → RSS 제출'에 이 주소를 넣으면 새 글을 더 빨리 가져갑니다.
export const dynamic = 'force-static';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const date = (d: string) => new Date(`${d}T09:00:00+09:00`).toUTCString();

export function GET() {
  const items = [
    ...guides.map((g) => ({
      title: g.title,
      link: `${SITE_URL}/guide/${g.slug}`,
      description: g.description,
      pubDate: g.date,
      category: '노트북 구매 가이드',
    })),
    ...products.map((p) => ({
      title: `${p.title} 가격·추천 대상 정리`,
      link: `${SITE_URL}/p/${p.slug}`,
      description: p.summary,
      pubDate: p.priceDate || DEFAULT_PRICE_DATE,
      category: p.type === 'laptop' ? '노트북' : '노트북 액세서리',
    })),
  ].sort((a, b) => b.pubDate.localeCompare(a.pubDate));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Money Maker AI · 노트북 추천·가격 비교</title>
<link>${SITE_URL}</link>
<description>노트북 구매 가이드와 상품별 쿠팡 판매가(기준일 표시)·제조사 공식 사양 정리. 쿠팡 파트너스 활동으로 수수료를 받습니다.</description>
<language>ko</language>
<lastBuildDate>${date(items[0].pubDate)}</lastBuildDate>
<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${items
  .map(
    (i) => `<item>
<title>${esc(i.title)}</title>
<link>${i.link}</link>
<guid isPermaLink="true">${i.link}</guid>
<description>${esc(i.description)}</description>
<category>${esc(i.category)}</category>
<pubDate>${date(i.pubDate)}</pubDate>
</item>`
  )
  .join('\n')}
</channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
