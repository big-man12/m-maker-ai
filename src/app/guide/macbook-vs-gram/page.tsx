import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Pick } from '@/components/GuidePick';
import { getProduct, SITE_URL, DEFAULT_PRICE_DATE, DISCLOSURE, type Product } from '@/lib/products';

// 2026-12-02 작성. 사양은 제조사 공식 자료(products.json 의 specs.source)로 확인한 값만 사용.
const SLUG = 'macbook-vs-gram';
const URL = `${SITE_URL}/guide/${SLUG}`;
const TITLE = '맥북 에어 vs LG 그램 16 비교: 무게·화면·가격으로 고르는 법';
const DESCRIPTION =
  '맥북 에어 13·15(M5)와 LG 그램 16(2026)을 제조사 공식 무게·화면·배터리 용량과 쿠팡 판매가로 비교했습니다. 운영체제, 휴대성, 예산별로 어떤 쪽이 맞는지 정리합니다.';
const WRITTEN = '2026-12-02';

export const metadata: Metadata = {
  title: `${TITLE} | Money Maker AI`,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: 'Money Maker AI', locale: 'ko_KR', type: 'article', images: [{ url: `${SITE_URL}/og/${SLUG}.png`, width: 1200, height: 630, alt: TITLE }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [`${SITE_URL}/og/${SLUG}.png`] },
};

const SLUGS = ['macbook-air-13-m5', 'macbook-air-15-m5', 'lg-gram-ai-16'];

const faqs = [
  {
    q: '그램 16이 정말 맥북 에어보다 가볍나요?',
    a: '제조사 공식 사양 기준으로 그렇습니다. LG 그램 16(16ZB90S)은 1,199g, 맥북 에어 13(M5)은 1.23kg, 맥북 에어 15(M5)는 1.51kg입니다. 화면은 그램이 16인치로 가장 큽니다. 다만 두 회사 모두 구성에 따라 무게가 조금 다를 수 있다고 밝히고 있습니다.',
  },
  {
    q: '배터리 용량이 크면 더 오래 가나요?',
    a: '꼭 그렇지는 않습니다. 공식 배터리 용량은 그램 16이 77Wh, 맥북 에어 15가 66.5Wh, 맥북 에어 13이 53.8Wh로 그램이 가장 큽니다. 하지만 실제 사용 시간은 칩의 전력 효율, 화면 밝기, 쓰는 프로그램에 따라 달라지므로 용량만으로 판단하지 마세요.',
  },
  {
    q: '맥북에서 한글(HWP) 파일을 쓸 수 있나요?',
    a: '맥용 한컴오피스로 열고 편집할 수 있습니다. 다만 회사·학교에서 윈도 전용 프로그램(일부 회계·공공기관·시험 프로그램)을 써야 한다면 그램처럼 윈도 노트북이 편합니다.',
  },
  {
    q: '조용한 노트북을 원하면 어느 쪽인가요?',
    a: '맥북 에어는 애플 공식 사양상 팬이 없는 구조라 작업 중 팬 소음이 없습니다. 도서관처럼 조용한 곳에서 오래 쓴다면 이 점을 고려하세요.',
  },
];

function Cell({ children, best }: { children: React.ReactNode; best?: boolean }) {
  return <td className={`p-3 whitespace-nowrap ${best ? 'text-green-400 font-bold' : ''}`}>{children}</td>;
}

export default function MacbookVsGram() {
  const items = SLUGS.map((s) => getProduct(s)).filter((p): p is Product => !!p);
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: TITLE,
    description: DESCRIPTION,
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
        <span className="text-blue-400 text-sm font-bold">노트북 비교</span>
        <h1 className="text-3xl md:text-5xl font-black leading-tight">{TITLE}</h1>
        <p className="text-gray-400">작성 {WRITTEN} · 가격은 각 상품의 기준일 쿠팡 판매가, 무게·화면·배터리는 제조사 공식 사양입니다.</p>
        <p className="text-xs text-gray-500 border border-white/10 rounded-xl p-3">{DISCLOSURE}</p>
      </header>

      <section className="glass-card space-y-3 text-gray-300 leading-relaxed">
        <h2 className="text-xl font-bold text-white">결론부터</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><b className="text-white">아이폰을 쓰고, 윈도 전용 프로그램이 필요 없다</b> → 맥북 에어</li>
          <li><b className="text-white">윈도가 꼭 필요하거나, 큰 화면을 가볍게 들고 다니고 싶다</b> → 그램 16</li>
          <li><b className="text-white">예산을 가장 적게 쓰고 싶다</b> → 맥북 에어 13 (이 세 모델 중 쿠팡 판매가가 가장 낮음)</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">사양·가격 비교</h2>
        <div className="overflow-x-auto glass-card p-0">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="text-gray-400 border-b border-white/10">
              <tr>
                <th className="p-3 font-medium">항목</th>
                {items.map((p) => (
                  <th key={p.slug} className="p-3 font-medium">
                    <Link href={`/p/${p.slug}`} className="hover:text-blue-400 hover:underline">
                      {p.slug === 'lg-gram-ai-16' ? 'LG 그램 16' : p.slug === 'macbook-air-13-m5' ? '맥북 에어 13' : '맥북 에어 15'}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-white/5"><td className="p-3 text-gray-400">운영체제</td>{items.map((p) => <Cell key={p.slug}>{p.specs?.os}</Cell>)}</tr>
              <tr className="border-b border-white/5"><td className="p-3 text-gray-400">화면</td><Cell>13.6인치</Cell><Cell>15.3인치</Cell><Cell best>16인치</Cell></tr>
              <tr className="border-b border-white/5"><td className="p-3 text-gray-400">무게</td><Cell>1.23kg</Cell><Cell>1.51kg</Cell><Cell best>1,199g</Cell></tr>
              <tr className="border-b border-white/5"><td className="p-3 text-gray-400">배터리 용량</td><Cell>53.8Wh</Cell><Cell>66.5Wh</Cell><Cell best>77Wh</Cell></tr>
              <tr className="border-b border-white/5"><td className="p-3 text-gray-400">냉각</td><Cell best>팬 없음</Cell><Cell best>팬 없음</Cell><Cell>공식 자료 미확인</Cell></tr>
              <tr className="border-b border-white/5">
                <td className="p-3 text-gray-400">쿠팡 판매가</td>
                {items.map((p, i) => <Cell key={p.slug} best={i === 0}>{p.price}원</Cell>)}
              </tr>
              <tr>
                <td className="p-3 text-gray-400">가격 기준일</td>
                {items.map((p) => <Cell key={p.slug}>{p.priceDate || DEFAULT_PRICE_DATE}</Cell>)}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500">초록색은 해당 항목에서 유리한 쪽입니다. 무게는 구성에 따라 조금씩 다르고, 가격은 기준일 이후 바뀌었을 수 있습니다.</p>
      </section>

      <section className="space-y-4 text-gray-300 leading-loose">
        <h2 className="text-2xl font-bold text-white">하나씩 비교</h2>
        <h3 className="text-xl font-bold text-blue-400">1. 운영체제가 먼저입니다</h3>
        <p>
          무게나 화면보다 먼저 볼 것은 맥OS냐 윈도냐입니다. 회사나 학교에서 윈도 전용 프로그램을 쓴다면 고민할 필요 없이 그램 쪽입니다.
          반대로 아이폰을 쓰고 있다면 사진·파일 공유, 메시지 연동 같은 애플 기기끼리의 편의 기능 때문에 맥북 쪽 만족도가 높은 편입니다.
        </p>
        <h3 className="text-xl font-bold text-blue-400">2. 휴대성: 큰 화면이 꼭 무거운 건 아닙니다</h3>
        <p>
          공식 사양만 보면 그램 16은 1,199g으로, 화면이 더 작은 맥북 에어 13(1.23kg)보다도 가볍습니다. 맥북 에어 15(1.51kg)와 비교하면 300g 이상 가볍습니다.
          큰 화면이 필요한데 매일 들고 다녀야 한다면 그램 16의 가장 큰 장점입니다.
        </p>
        <h3 className="text-xl font-bold text-blue-400">3. 조용함: 맥북 에어는 팬이 없습니다</h3>
        <p>
          맥북 에어는 팬이 없는 구조라 작업 중 소음이 없습니다. 대신 영상 편집처럼 오래 무거운 작업을 하면 열 때문에 성능이 낮아질 수 있습니다.
          그런 작업이 많다면 에어 대신{' '}
          <Link href="/p/macbook-pro-14-m5" className="text-blue-400 hover:underline">맥북 프로 14</Link>를 보는 것이 맞습니다.
        </p>
        <h3 className="text-xl font-bold text-blue-400">4. 가격</h3>
        <p>
          세 모델 중 쿠팡 판매가는 맥북 에어 13이 가장 낮고, 그램 16이 가장 높았습니다(각 기준일). 그램 16의 쿠팡 상품은 메모리 16GB·저장공간 512GB 구성이고,
          맥북 에어는 상품명에 메모리 용량이 없으니 구매 전에 쿠팡 상품 페이지에서 메모리와 저장공간을 꼭 확인하세요. 같은 이름이라도 구성에 따라 가격 차이가 큽니다.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold">이런 분께 추천</h2>
        <Pick slug="macbook-air-13-m5" why="아이폰 사용자, 가볍고 조용한 노트북이 필요한 학생·직장인. 세 모델 중 가장 저렴합니다." />
        <Pick slug="macbook-air-15-m5" why="맥북을 쓰면서 화면을 나눠 쓰는 작업이 많은 사람. 무게(1.51kg)는 감안해야 합니다." />
        <Pick slug="lg-gram-ai-16" why="윈도 프로그램이 필요하거나, 16인치 큰 화면을 1.2kg 안팎으로 들고 다니고 싶은 사람." />
      </section>

      <section className="space-y-4 text-gray-300">
        <h2 className="text-2xl font-bold text-white">다른 선택지도 보고 싶다면</h2>
        <p>
          100만 원대 맥북이나 다른 윈도 노트북까지 함께 비교하려면{' '}
          <Link href="/guide/student-laptop-2026" className="text-blue-400 hover:underline">2026 대학생 노트북 추천: 예산별 7종 비교</Link>를 보세요.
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

      <section className="space-y-2 text-sm text-gray-500">
        <h2 className="text-base font-bold text-gray-400">사양 출처 (제조사 공식 자료, {WRITTEN} 확인)</h2>
        <ul className="space-y-1">
          {items.map((p) => (
            <li key={p.slug}>
              {p.title}: <a href={p.specs?.source} target="_blank" rel="noopener noreferrer" className="underline break-all">{p.specs?.source}</a>
            </li>
          ))}
        </ul>
        <p>LG 그램은 같은 16ZB90S 시리즈의 공식 페이지 기준입니다. 그램의 냉각 방식은 공식 자료에서 확인하지 못해 비교하지 않았습니다.</p>
      </section>

      <footer className="text-center py-10 border-t border-white/5 text-gray-600 text-xs space-y-2">
        <p>{DISCLOSURE}</p>
        <p>&copy; 2026 Money Maker AI</p>
      </footer>
    </main>
  );
}
