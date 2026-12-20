import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Pick } from '@/components/GuidePick';
import { products, guides, priceToNumber, SITE_URL, DEFAULT_PRICE_DATE, DISCLOSURE, type Product } from '@/lib/products';

// 2026-12-21 작성. 사양은 products.json 의 specs(제조사 공식 자료)에 있는 값만 사용. 가격은 products.json 기준일 값.
const SLUG = 'laptop-recommendation-2027';
const URL = `${SITE_URL}/guide/${SLUG}`;
const TITLE = '노트북 추천 2027: 용도별·예산별 7종 정리';
const DESCRIPTION =
  '문서·인강용, 매일 들고 다니는 용, 큰 화면, 영상 편집·코딩용으로 나눠 맥북·LG 그램·갤럭시북·레노버 7종을 쿠팡 판매가와 제조사 공식 사양으로 정리했습니다.';
const WRITTEN = '2026-12-21';
const OG = `${SITE_URL}/og/${SLUG}.png`;

export const metadata: Metadata = {
  title: `${TITLE} | Money Maker AI`,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: 'Money Maker AI', locale: 'ko_KR', type: 'article', images: [{ url: OG, width: 1200, height: 630, alt: TITLE }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [OG] },
};

const laptops = products
  .filter((p) => p.type === 'laptop')
  .sort((a, b) => priceToNumber(a.price) - priceToNumber(b.price));

const faqs = [
  {
    q: '노트북 추천을 받을 때 무엇부터 정해야 하나요?',
    a: '용도와 운영체제를 먼저 정하세요. 학교·회사에서 윈도 전용 프로그램을 써야 하면 윈도 노트북으로 범위가 줄어듭니다. 그다음 매일 들고 다닐지(무게), 집에서 주로 쓸지(화면 크기)를 정하고, 마지막에 예산 안에서 고르면 됩니다.',
  },
  {
    q: '맥북 네오와 맥북 에어 13은 무엇이 다른가요?',
    a: '애플 공식 사양 기준으로 무게는 둘 다 1.23kg입니다. 화면은 맥북 네오 13.0인치, 맥북 에어 13 M5 13.6인치이고, 배터리 용량은 네오 36.5Wh, 에어 13 53.8Wh입니다. 이 글에 넣은 네오 구성은 메모리 8GB, 에어 13 구성은 16GB입니다. 가격 차이는 위 표에서 확인하세요.',
  },
  {
    q: '윈도 노트북은 메모리를 나중에 늘릴 수 있나요?',
    a: '모델마다 다릅니다. 이 글의 레노버 아이디어패드 슬림 5 14는 레노버 공식 사양에 메모리 슬롯 2개(최대 32GB)로 나와 있어 나중에 늘릴 수 있습니다. 다른 모델은 제조사 사양표에서 메모리가 기판에 붙어 있는지 확인하세요. 맥북은 구매 후 메모리와 저장공간을 늘릴 수 없습니다.',
  },
  {
    q: '배터리 용량은 어디서 비교하나요?',
    a: '제조사 공식 사양표의 Wh(와트시) 값을 보면 됩니다. 이 글의 모델은 맥북 네오 36.5Wh, 맥북 에어 13 53.8Wh, 맥북 에어 15 66.5Wh, 맥북 프로 14 72.4Wh, LG 그램 16 77Wh, 갤럭시북5 프로 16 76.1Wh(일반값)입니다. 실제 사용 시간은 밝기와 작업에 따라 달라집니다.',
  },
];

function Row({ p }: { p: Product }) {
  return (
    <tr className="border-b border-white/5">
      <td className="p-3">
        <Link href={`/p/${p.slug}`} className="text-gray-100 hover:text-blue-400 hover:underline">{p.title}</Link>
      </td>
      <td className="p-3 font-bold text-white whitespace-nowrap">{p.price}원</td>
      <td className="p-3 whitespace-nowrap">{p.specs?.screen.split(' ')[0]}</td>
      <td className="p-3 whitespace-nowrap">{p.specs?.weight}</td>
      <td className="p-3 whitespace-nowrap">{p.specs?.os}</td>
    </tr>
  );
}

const L = ({ slug, children }: { slug: string; children: React.ReactNode }) => (
  <Link href={`/p/${slug}`} className="text-blue-400 hover:underline">{children}</Link>
);

export default function LaptopRecommendationGuide() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: TITLE,
    description: DESCRIPTION,
    image: OG,
    datePublished: WRITTEN,
    dateModified: WRITTEN,
    mainEntityOfPage: URL,
    author: { '@type': 'Organization', name: 'Money Maker AI' },
  };
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  const sources = laptops.filter((p) => p.specs).map((p) => ({ title: p.title, url: p.specs!.source }));
  const others = guides.filter((g) => g.slug !== SLUG);

  return (
    <main className="min-h-screen p-4 md:p-12 max-w-4xl mx-auto space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <nav className="pt-6 text-sm text-gray-500">
        <Link href="/" className="hover:text-white inline-flex items-center gap-1">
          <ArrowLeft size={14} aria-hidden="true" /> 홈
        </Link>
      </nav>

      <header className="space-y-4">
        <span className="text-blue-400 text-sm font-bold">노트북 구매 가이드</span>
        <h1 className="text-3xl md:text-5xl font-black leading-tight">{TITLE}</h1>
        <p className="text-gray-400">작성 {WRITTEN} · 가격은 각 상품의 기준일 쿠팡 판매가, 무게·화면·배터리는 제조사 공식 사양입니다.</p>
        <p className="text-xs text-gray-500 border border-white/10 rounded-xl p-3">{DISCLOSURE}</p>
      </header>

      <section className="space-y-4 text-gray-300 leading-loose">
        <h2 className="text-2xl font-bold text-white">먼저 결론</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><b className="text-white">문서·인터넷 강의 위주, 예산이 적다면:</b> <L slug="macbook-neo">맥북 네오</L> 또는 <L slug="lenovo-ideapad-slim5-14">레노버 아이디어패드 슬림 5</L></li>
          <li><b className="text-white">매일 들고 다닌다면:</b> <L slug="macbook-air-13-m5">맥북 에어 13</L>(1.23kg) 또는 <L slug="lg-gram-ai-16">LG 그램 16</L>(16인치인데 1,199g)</li>
          <li><b className="text-white">큰 화면이 필요하다면:</b> <L slug="lg-gram-ai-16">LG 그램 16</L>, <L slug="galaxy-book5-pro-16">갤럭시북5 프로 16</L>, <L slug="macbook-air-15-m5">맥북 에어 15</L></li>
          <li><b className="text-white">영상 편집·코딩처럼 오래 무거운 작업이라면:</b> 냉각 팬이 있는 <L slug="macbook-pro-14-m5">맥북 프로 14</L></li>
        </ul>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold">용도별 추천</h2>

        <h3 className="text-xl font-bold text-blue-400">문서·인터넷 강의 위주</h3>
        <Pick slug="macbook-neo" why="이 사이트에서 가장 낮은 가격대의 맥북입니다. 무게 1.23kg, 13.0인치 화면입니다. 메모리 8GB 구성이라 문서·웹·강의처럼 가벼운 작업에 맞습니다." />
        <Pick slug="lenovo-ideapad-slim5-14" why="이 사이트의 윈도 노트북 중 가장 낮은 가격대입니다. 14인치, 무게 1.34~1.47kg(구성별)이고, 레노버 공식 사양에 메모리 슬롯 2개(최대 32GB)로 나와 있어 나중에 메모리를 늘릴 수 있습니다." />

        <h3 className="text-xl font-bold text-blue-400">매일 들고 다닌다면</h3>
        <Pick slug="macbook-air-13-m5" why="무게 1.23kg, 13.6인치입니다. 팬이 없는 구조라 도서관·카페에서도 조용합니다. 메모리와 저장공간은 나중에 늘릴 수 없으니 구성을 먼저 확인하세요." />
        <Pick slug="lg-gram-ai-16" why="16인치 화면(2560×1600)인데 LG 공식 사양 무게가 1,199g으로 13인치 맥북 에어보다 가볍습니다. 큰 화면의 윈도 노트북을 들고 다닐 사람에게 맞습니다." />

        <h3 className="text-xl font-bold text-blue-400">큰 화면이 필요하다면</h3>
        <Pick slug="galaxy-book5-pro-16" why="16인치 AMOLED 화면(2880×1800, 최대 120Hz)입니다. 갤럭시 스마트폰을 쓰면 연동이 편합니다. 무게는 1.56kg이라 휴대보다는 큰 화면이 우선인 사람에게 맞습니다." />
        <Pick slug="macbook-air-15-m5" why="맥북을 쓰면서 화면을 나눠 쓰는 작업이 많다면 15.3인치 에어가 맞습니다. 무게는 1.51kg으로 13인치보다 무겁습니다." />

        <h3 className="text-xl font-bold text-blue-400">영상 편집·코딩</h3>
        <Pick slug="macbook-pro-14-m5" why="에어와 달리 냉각 팬이 있어 오래 무거운 작업에 유리합니다. 14.2인치, 무게 1.55kg, 배터리 72.4Wh(애플 공식 사양)입니다. 문서 위주라면 에어로도 충분합니다." />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">예산별 한눈에 보기 (가격 낮은 순)</h2>
        <div className="overflow-x-auto glass-card p-0">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="text-gray-400 border-b border-white/10">
              <tr>
                <th className="p-3 font-medium">모델</th>
                <th className="p-3 font-medium whitespace-nowrap">쿠팡 판매가</th>
                <th className="p-3 font-medium">화면</th>
                <th className="p-3 font-medium">무게</th>
                <th className="p-3 font-medium">운영체제</th>
              </tr>
            </thead>
            <tbody>{laptops.map((p) => <Row key={p.slug} p={p} />)}</tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500">
          판매가 기준일: {[...new Set(laptops.map((p) => p.priceDate || DEFAULT_PRICE_DATE))].join(', ')}. 현재 가격은 쿠팡에서 확인하세요. 무게는 구성에 따라 조금씩 다릅니다.
        </p>
      </section>

      <section className="space-y-4 text-gray-300 leading-loose">
        <h2 className="text-2xl font-bold text-white">고르는 순서</h2>
        <ol className="list-decimal pl-6 space-y-2">
          <li><b className="text-white">운영체제:</b> 윈도 전용 프로그램이 필요한지 확인합니다.</li>
          <li><b className="text-white">무게와 화면:</b> 매일 들고 다니면 무게, 집에서 주로 쓰면 화면 크기를 우선합니다.</li>
          <li><b className="text-white">메모리·저장공간:</b> 나중에 늘릴 수 있는 모델인지 보고, 늘릴 수 없다면 처음부터 넉넉하게 고릅니다.</li>
          <li><b className="text-white">예산:</b> 위 표에서 예산 안의 모델을 추립니다.</li>
          <li><b className="text-white">가격 확인:</b> 표의 가격은 기준일 가격입니다. 사기 직전에 쿠팡 가격과 제조사 학생 할인·행사 가격을 비교하세요.</li>
        </ol>
        <p>
          더 자세한 확인 항목은 <Link href="/guide/laptop-buying-checklist" className="text-blue-400 hover:underline">노트북 살 때 체크리스트 8가지</Link>에 정리했습니다.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold">자주 묻는 질문</h2>
        {faqs.map((f) => (
          <div key={f.q} className="space-y-2">
            <h3 className="text-lg font-bold text-white">Q. {f.q}</h3>
            <p className="text-gray-400 leading-relaxed pl-6 border-l-2 border-white/10">{f.a}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">다른 가이드</h2>
        <ul className="space-y-2">
          {others.map((g) => (
            <li key={g.slug}>
              <Link href={`/guide/${g.slug}`} className="text-blue-400 hover:underline">{g.title} →</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2 text-sm text-gray-500">
        <h2 className="text-base font-bold text-gray-400">사양 출처 (제조사 공식 자료)</h2>
        <ul className="space-y-1">
          {sources.map((s) => (
            <li key={s.url}>
              {s.title}: <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline break-all">{s.url}</a>
            </li>
          ))}
        </ul>
        <p>LG 그램은 같은 16ZB90S 시리즈의 공식 페이지 기준입니다. 색상·세부 모델에 따라 차이가 있을 수 있습니다.</p>
      </section>

      <footer className="text-center py-10 border-t border-white/5 text-gray-600 text-xs space-y-2">
        <p>{DISCLOSURE}</p>
        <p>&copy; 2026 Money Maker AI</p>
      </footer>
    </main>
  );
}
