import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { products, getProduct, priceToNumber, SITE_URL, DEFAULT_PRICE_DATE, DISCLOSURE, type Product } from '@/lib/products';

// 2026-12-02 작성. 사양은 제조사 공식 자료(products.json 의 specs.source)로 확인한 값만 사용.
const SLUG = 'student-laptop-2026';
const URL = `${SITE_URL}/guide/${SLUG}`;
const TITLE = '2026 대학생 노트북 추천: 예산별 7종 가격·무게 비교';
const DESCRIPTION =
  '맥북 네오, 맥북 에어 13·15, 맥북 프로 14, LG 그램 16, 갤럭시북5 프로 16, 레노버 아이디어패드 슬림 5를 쿠팡 판매가와 제조사 공식 무게·화면 크기로 비교했습니다.';
const WRITTEN = '2026-12-02';

export const metadata: Metadata = {
  title: `${TITLE} | Money Maker AI`,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: 'Money Maker AI', locale: 'ko_KR', type: 'article' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

const laptops = products
  .filter((p) => p.type === 'laptop')
  .sort((a, b) => priceToNumber(a.price) - priceToNumber(b.price));

const faqs = [
  {
    q: '대학생 노트북, 맥북과 윈도 노트북 중 무엇을 사야 하나요?',
    a: '학과나 수업에서 윈도 전용 프로그램을 쓰는지 먼저 확인하세요. 한글(HWP) 문서는 맥용 한컴오피스로도 열고 편집할 수 있지만, 일부 시험·실습 프로그램은 윈도에서만 돌아갑니다. 이미 아이폰을 쓰고 있고 학교 프로그램 제약이 없다면 맥북, 그렇지 않다면 윈도 노트북이 무난합니다.',
  },
  {
    q: '메모리 8GB로 4년 동안 쓸 수 있을까요?',
    a: '문서, 웹, 인터넷 강의 위주라면 8GB로도 쓸 수 있습니다. 다만 메모리를 나중에 늘릴 수 없는 모델이 많아서(이 글의 레노버 모델처럼 슬롯이 있는 경우는 예외), 4년 이상 쓰거나 영상 편집·코딩을 할 계획이면 16GB 이상을 권합니다.',
  },
  {
    q: '16인치는 너무 무겁지 않나요?',
    a: '모델마다 다릅니다. 제조사 공식 사양 기준으로 LG 그램 16(16ZB90S)은 1,199g이라 13인치 맥북 에어(1.23kg)보다 가볍습니다. 반면 갤럭시북5 프로 16은 1.56kg입니다. 화면 크기만 보지 말고 무게를 같이 확인하세요.',
  },
  {
    q: '쿠팡 가격이 학생 할인보다 싼가요?',
    a: '항상 그렇지는 않습니다. 애플, 삼성, LG는 학생 할인이나 신학기 행사를 하는 경우가 있으니, 아래 쿠팡 판매가와 각 제조사 학생 할인 가격을 비교해 보고 사세요.',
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

function Pick({ slug, why }: { slug: string; why: string }) {
  const p = getProduct(slug);
  if (!p) return null;
  return (
    <div className="glass-card p-6 flex flex-col sm:flex-row gap-5 items-start">
      <div className="w-full sm:w-32 aspect-square rounded-xl bg-white overflow-hidden flex-shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.image} alt={p.title} referrerPolicy="no-referrer" loading="lazy" className="w-full h-full object-contain p-2" />
      </div>
      <div className="space-y-2 flex-1">
        <h3 className="text-lg font-bold">
          <Link href={`/p/${p.slug}`} className="hover:text-blue-400 hover:underline">{p.title}</Link>
        </h3>
        <p className="text-gray-300 leading-relaxed">{why}</p>
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <span className="text-xl font-black text-white">{p.price}원</span>
          <a href={p.link} target="_blank" rel="sponsored noopener noreferrer" className="text-sm font-bold text-blue-400 hover:underline inline-flex items-center gap-1">
            쿠팡에서 보기 <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default function StudentLaptopGuide() {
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
  const sources = laptops.filter((p) => p.specs).map((p) => ({ title: p.title, url: p.specs!.source }));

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
        <p className="text-gray-400">작성 {WRITTEN} · 가격은 각 상품의 기준일 쿠팡 판매가, 무게·화면은 제조사 공식 사양입니다.</p>
        <p className="text-xs text-gray-500 border border-white/10 rounded-xl p-3">{DISCLOSURE}</p>
      </header>

      <section className="space-y-4 text-gray-300 leading-loose">
        <h2 className="text-2xl font-bold text-white">먼저 정할 세 가지</h2>
        <ol className="list-decimal pl-6 space-y-2">
          <li><b className="text-white">맥이냐 윈도냐:</b> 학과에서 윈도 전용 프로그램을 쓰는지 선배나 학과 공지로 먼저 확인하세요.</li>
          <li><b className="text-white">화면 크기와 무게:</b> 매일 들고 다니면 무게가, 집·기숙사에서 주로 쓰면 화면 크기가 중요합니다.</li>
          <li><b className="text-white">예산:</b> 아래 7개 모델은 100만 원대 초반부터 300만 원대까지 있습니다.</li>
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">한눈에 비교 (가격 낮은 순)</h2>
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
          판매가 기준일: {[...new Set(laptops.map((p) => p.priceDate || DEFAULT_PRICE_DATE))].join(', ')}. 현재 가격은 쿠팡에서 확인하세요.
          무게는 구성에 따라 조금씩 다릅니다.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold">예산별 추천</h2>
        <h3 className="text-xl font-bold text-blue-400">100만 원대 초중반</h3>
        <Pick slug="macbook-neo" why="이 목록에서 가장 저렴한 맥북입니다. 무게 1.23kg으로 가볍지만 메모리가 8GB라, 문서·웹·인터넷 강의 위주로 쓸 사람에게 맞습니다." />
        <Pick slug="lenovo-ideapad-slim5-14" why="가장 저렴한 윈도 노트북입니다. 레노버 공식 사양에 메모리 슬롯 2개(최대 32GB)로 나와 있어, 나중에 메모리를 늘릴 수 있습니다. 대신 국내 서비스센터 위치는 미리 확인하세요." />
        <h3 className="text-xl font-bold text-blue-400">200만 원 전후</h3>
        <Pick slug="macbook-air-13-m5" why="가볍게 들고 다니는 맥북을 원하면 기본 선택지입니다. 팬이 없어 도서관에서도 조용합니다." />
        <Pick slug="lg-gram-ai-16" why="16인치인데 무게가 1,199g(16ZB90S 공식 사양)으로 13인치 맥북 에어보다 가볍습니다. 큰 화면의 윈도 노트북을 매일 들고 다닐 사람에게 맞습니다." />
        <Pick slug="galaxy-book5-pro-16" why="16인치 AMOLED 화면(2880×1800, 최대 120Hz)이 장점입니다. 갤럭시 스마트폰을 쓴다면 연동이 편합니다. 무게는 1.56kg입니다." />
        <Pick slug="macbook-air-15-m5" why="맥북을 쓰면서 화면을 나눠 쓰는 작업이 많다면 15.3인치 에어가 맞습니다. 무게는 1.51kg입니다." />
        <h3 className="text-xl font-bold text-blue-400">300만 원대</h3>
        <Pick slug="macbook-pro-14-m5" why="영상 편집이나 코딩처럼 오래 무거운 작업을 할 전공이라면 냉각 팬이 있는 프로가 낫습니다. 문서 위주라면 에어로 충분합니다." />
      </section>

      <section className="space-y-4 text-gray-300 leading-loose">
        <h2 className="text-2xl font-bold text-white">같이 사면 좋은 것</h2>
        <p>
          맥북 에어처럼 단자가 적은 노트북은{' '}
          <Link href="/p/belkin-4in1-usb-c-hub" className="text-blue-400 hover:underline">USB-C 허브</Link>가 있으면 편하고,
          강의실을 옮겨 다니면 작은{' '}
          <Link href="/p/anker-nano2-65w-charger" className="text-blue-400 hover:underline">65W 충전기</Link>와{' '}
          <Link href="/p/economicus-laptop-pouch" className="text-blue-400 hover:underline">노트북 파우치</Link>가 쓸모 있습니다.
          파우치는 노트북 화면 크기에 맞는 사이즈를 고르세요.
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
