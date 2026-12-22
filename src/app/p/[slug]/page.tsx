import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle, AlertCircle, ShoppingCart, Users } from 'lucide-react';
import {
  products,
  getProduct,
  priceToNumber,
  SITE_URL,
  DEFAULT_PRICE_DATE,
  DISCLOSURE,
  guides,
  type Product,
} from '@/lib/products';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const url = `${SITE_URL}/p/${p.slug}`;
  const title = `${p.title} 가격·추천 대상 정리 | Money Maker AI`;
  return {
    title,
    description: p.summary,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: p.summary,
      url,
      siteName: 'Money Maker AI',
      locale: 'ko_KR',
      type: 'article',
      images: [{ url: p.image, alt: p.title }],
    },
    twitter: { card: 'summary_large_image', title, description: p.summary, images: [p.image] },
  };
}

// 같은 종류 상품 중 가격이 가까운 순 (비교용)
function similar(p: Product, count: number) {
  const base = priceToNumber(p.price);
  return products
    .filter((o) => o.type === p.type && o.slug !== p.slug)
    .sort((a, b) => Math.abs(priceToNumber(a.price) - base) - Math.abs(priceToNumber(b.price) - base))
    .slice(0, count);
}

function BuyButton({ p, label }: { p: Product; label: string }) {
  return (
    <a href={p.link} target="_blank" rel="sponsored noopener noreferrer" className="premium-button w-full">
      <ShoppingCart size={20} aria-hidden="true" />
      {label}
      <ArrowRight size={18} aria-hidden="true" />
    </a>
  );
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();

  const priceDate = p.priceDate || DEFAULT_PRICE_DATE;
  const compare = similar(p, 3);
  const pairWith = p.type === 'laptop'
    ? products.filter((o) => o.type === 'accessory')
    : products.filter((o) => o.type === 'laptop').slice(0, 3);
  const compareRows = [p, ...compare].sort((a, b) => priceToNumber(a.price) - priceToNumber(b.price));

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '홈', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: '추천 상품 모아보기', item: `${SITE_URL}/archive` },
      { '@type': 'ListItem', position: 3, name: p.title, item: `${SITE_URL}/p/${p.slug}` },
    ],
  };

  return (
    <main className="min-h-screen p-4 md:p-12 max-w-5xl mx-auto space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      {/* 대가성 문구: 구매 버튼보다 먼저 보이도록 맨 위 (홈과 같은 모양) */}
      <p className="text-center text-xs text-gray-400 border border-gray-700 rounded-lg px-4 py-2">{DISCLOSURE}</p>

      <nav aria-label="breadcrumb" className="pt-6 text-sm text-gray-500 flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-white inline-flex items-center gap-1">
          <ArrowLeft size={14} aria-hidden="true" /> 홈
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/archive" className="hover:text-white">추천 상품 모아보기</Link>
      </nav>

      {/* 상품 요약 + 가격 */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="rounded-[24px] bg-white overflow-hidden aspect-square flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.image} alt={p.title} referrerPolicy="no-referrer" className="w-full h-full object-contain p-6" />
        </div>
        <div className="space-y-6">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold">
            {p.type === 'laptop' ? '노트북' : '노트북 액세서리'}
          </span>
          <h1 className="text-3xl md:text-4xl font-black leading-tight">{p.title}</h1>
          <p className="text-gray-300 leading-relaxed text-lg">{p.summary}</p>

          <div className="glass-card space-y-3">
            <span className="text-gray-400 text-sm">쿠팡 판매가</span>
            {p.originalPrice && <div className="text-sm text-gray-500 line-through">{p.originalPrice}원</div>}
            <div className="flex items-center gap-2">
              {p.discountRate && <span className="text-2xl font-black text-orange-500">{p.discountRate}</span>}
              <span className="text-4xl font-black text-white">{p.price}원</span>
            </div>
            <p className="text-xs text-blue-400/70">{priceDate} 기준 쿠팡 판매가 · 현재 가격은 쿠팡에서 확인하세요</p>
            <BuyButton p={p} label="쿠팡에서 가격 확인하기" />
          </div>
        </div>
      </section>

      {/* 공식 사양 (출처 확인한 값만) */}
      {p.specs && (
        <section className="glass-card space-y-4">
          <h2 className="text-xl font-bold">주요 사양</h2>
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[['운영체제', p.specs.os], ['화면', p.specs.screen], ['무게', p.specs.weight], ['참고', p.specs.extra]]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="space-y-1">
                  <dt className="text-gray-500 text-xs">{k}</dt>
                  <dd className="text-white font-medium">{v}</dd>
                </div>
              ))}
          </dl>
          <p className="text-xs text-gray-500">
            출처: <a href={p.specs.source} target="_blank" rel="noopener noreferrer" className="underline">제조사 공식 사양</a> ({p.specs.checked} 확인). 구성에 따라 다를 수 있습니다.
          </p>
        </section>
      )}

      {guides.filter((g) => g.products.includes(p.slug)).map((g) => (
        <Link key={g.slug} href={`/guide/${g.slug}`} className="block glass-card p-5 hover:border-blue-500/40 transition">
          <span className="text-xs text-blue-400 font-bold">이 상품이 포함된 비교 가이드</span>
          <span className="block text-lg font-bold mt-1">{g.title} →</span>
        </Link>
      ))}

      {/* 이런 분께 / 사기 전에 확인 */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-8">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-green-400">
            <Users size={22} aria-hidden="true" /> 이런 분께 맞아요
          </h2>
          <ul className="space-y-4">
            {p.goodFor.map((t) => (
              <li key={t} className="flex items-start gap-3 text-gray-300">
                <CheckCircle size={18} className="text-green-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass-card p-8">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-orange-400">
            <AlertCircle size={22} aria-hidden="true" /> 사기 전에 확인하세요
          </h2>
          <ul className="space-y-4">
            {p.checkPoints.map((t) => (
              <li key={t} className="flex items-start gap-3 text-gray-300">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-orange-500 flex-shrink-0" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 가격대 비교표 */}
      {compare.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">비슷한 가격대 {p.type === 'laptop' ? '노트북' : '상품'}과 비교</h2>
          <div className="overflow-x-auto glass-card p-0">
            <table className="w-full text-left text-sm">
              <thead className="text-gray-400 border-b border-white/10">
                <tr>
                  <th className="p-4 font-medium">상품</th>
                  <th className="p-4 font-medium whitespace-nowrap">쿠팡 판매가</th>
                  <th className="p-4 font-medium whitespace-nowrap">기준일</th>
                </tr>
              </thead>
              <tbody>
                {compareRows.map((o) => (
                  <tr key={o.slug} className={`border-b border-white/5 ${o.slug === p.slug ? 'bg-blue-500/10' : ''}`}>
                    <td className="p-4">
                      {o.slug === p.slug ? (
                        <span className="font-bold text-white">{o.title} (이 상품)</span>
                      ) : (
                        <Link href={`/p/${o.slug}`} className="text-gray-200 hover:text-blue-400 hover:underline">
                          {o.title}
                        </Link>
                      )}
                    </td>
                    <td className="p-4 font-bold text-white whitespace-nowrap">{o.price}원</td>
                    <td className="p-4 text-gray-500 whitespace-nowrap">{o.priceDate || DEFAULT_PRICE_DATE}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500">가격은 기준일의 쿠팡 판매가이며, 지금은 다를 수 있습니다.</p>
        </section>
      )}

      {/* 함께 보면 좋은 상품 */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">{p.type === 'laptop' ? '함께 쓰면 좋은 액세서리' : '이 액세서리와 쓰기 좋은 노트북'}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {pairWith.map((o) => (
            <Link key={o.slug} href={`/p/${o.slug}`} className="glass-card p-4 space-y-3 hover:border-blue-500/40 transition">
              <div className="aspect-square rounded-xl bg-white overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={o.image} alt={o.title} referrerPolicy="no-referrer" loading="lazy" className="w-full h-full object-contain p-2" />
              </div>
              <h3 className="text-sm font-bold text-gray-100 line-clamp-2">{o.title}</h3>
              <p className="text-white font-black">{o.price}원</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-md mx-auto text-center space-y-3 pb-8">
        <BuyButton p={p} label={`${p.type === 'laptop' ? '이 노트북' : '이 상품'} 쿠팡에서 보기`} />
        <p className="text-[11px] text-gray-500">* {DISCLOSURE}</p>
      </section>

      <footer className="text-center py-10 border-t border-white/5 text-gray-600 text-xs">
        &copy; 2026 Money Maker AI. 상품 정보와 가격은 쿠팡 기준이며 바뀔 수 있습니다.
      </footer>
    </main>
  );
}
