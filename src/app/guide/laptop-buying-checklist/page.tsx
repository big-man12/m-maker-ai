import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Pick } from '@/components/GuidePick';
import { products, guides, priceToNumber, SITE_URL, DEFAULT_PRICE_DATE, DISCLOSURE, type Product } from '@/lib/products';

// 2026-12-21 작성. 사양은 products.json 의 specs(제조사 공식 자료)와 checkPoints 에 있는 내용만 사용.
const SLUG = 'laptop-buying-checklist';
const URL = `${SITE_URL}/guide/${SLUG}`;
const TITLE = '노트북 살 때 체크리스트 8가지: 가격 비교부터 메모리·무게까지';
const DESCRIPTION =
  '운영체제, 메모리·저장공간, 같은 이름 다른 옵션, 무게, 화면, 충전·단자, 가격 기준일, 서비스센터까지 노트북을 사기 전에 확인할 8가지를 정리했습니다.';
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

// 메모리를 나중에 늘릴 수 있는지: 공식 자료로 확인된 것만 적고 나머지는 '사양 확인'
const memoryUpgrade = (p: Product) => {
  if (p.specs?.extra?.includes('메모리 슬롯')) return `가능 (${p.specs.extra})`;
  if (p.specs?.os === 'macOS') return '불가 (구매 후 늘릴 수 없음)';
  return '제조사 사양표 확인';
};

const checklist = [
  { t: '운영체제', d: '학교·회사에서 윈도 전용 프로그램(일부 시험·실습·공공기관·회계 프로그램)을 써야 하는지 먼저 확인하세요. 한글(HWP) 문서는 맥용 한컴오피스로도 열 수 있습니다.' },
  { t: '메모리·저장공간', d: '맥북은 구매 후 메모리와 저장공간을 늘릴 수 없습니다. 윈도 노트북도 메모리가 기판에 붙어 있는 모델이 많습니다. 늘릴 수 없다면 처음부터 넉넉하게 고르세요. 4년 이상 쓰거나 영상 편집·코딩을 할 계획이면 16GB 이상을 권합니다.' },
  { t: '같은 이름, 다른 옵션', d: '같은 모델명이라도 CPU·메모리·저장공간·색상이 다른 상품이 여러 개입니다. 상품명을 끝까지 읽고, 비교하는 두 상품의 구성이 같은지 확인하세요.' },
  { t: '무게', d: '화면 크기만 보고 무게를 짐작하지 마세요. 제조사 공식 사양으로 LG 그램 16은 1,199g이라 13인치 맥북 에어(1.23kg)보다 가볍고, 같은 16인치인 갤럭시북5 프로 16은 1.56kg입니다.' },
  { t: '화면', d: '크기와 함께 해상도·주사율을 보세요. 예) LG 그램 16은 2560×1600, 갤럭시북5 프로 16은 AMOLED 2880×1800·최대 120Hz입니다(제조사 공식 사양).' },
  { t: '충전과 단자', d: '얇은 노트북은 단자가 적어 USB-C 허브가 필요할 수 있습니다. 작은 충전기를 따로 살 때는 노트북이 USB-C 충전을 지원하는지, 필요한 출력(W)이 충전기보다 높지 않은지 확인하세요.' },
  { t: '가격과 기준일', d: '온라인 가격은 자주 바뀝니다. 이 사이트의 가격도 표시된 기준일의 쿠팡 판매가입니다. 사기 직전에 다시 확인하고, 애플·삼성·LG의 학생 할인이나 신학기 행사 가격과도 비교하세요.' },
  { t: '서비스센터', d: '고장 났을 때 가까운 서비스센터가 있는지 확인하세요. 브랜드마다 국내 서비스센터 수가 다릅니다.' },
];

const faqs = [
  { q: '노트북 가격은 언제 비교해야 하나요?', a: '사기 직전에 다시 비교하세요. 온라인 판매가는 자주 바뀌고, 제조사가 학생 할인이나 신학기 행사를 하는 경우도 있습니다. 비교할 때는 CPU·메모리·저장공간이 같은 구성끼리 비교해야 정확합니다.' },
  { q: '노트북 충전기를 다른 것으로 바꿔 써도 되나요?', a: '노트북이 USB-C 충전을 지원하고, 노트북에 필요한 출력(W)을 충전기가 낼 수 있어야 합니다. 둘 중 하나라도 맞지 않으면 충전이 느리거나 되지 않을 수 있으니 노트북 사양표를 먼저 확인하세요.' },
  { q: '노트북 거치대가 꼭 필요한가요?', a: '꼭 필요하지는 않지만, 책상에서 오래 쓴다면 화면 높이를 올려 목과 어깨 부담을 줄이는 데 도움이 될 수 있습니다. 거치대를 쓰면 키보드가 높아지므로 외장 키보드와 함께 쓰는 것이 편합니다.' },
];

export default function LaptopChecklistGuide() {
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
        <p className="text-gray-400">작성 {WRITTEN} · 예로 든 사양은 제조사 공식 자료, 가격은 기준일 쿠팡 판매가입니다.</p>
        <p className="text-xs text-gray-500 border border-white/10 rounded-xl p-3">{DISCLOSURE}</p>
      </header>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold">사기 전에 확인할 8가지</h2>
        <ol className="space-y-5">
          {checklist.map((c, i) => (
            <li key={c.t} className="glass-card p-5 space-y-2">
              <h3 className="text-lg font-bold text-white"><span className="text-blue-400 mr-2">{i + 1}</span>{c.t}</h3>
              <p className="text-gray-300 leading-relaxed">{c.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">체크리스트로 본 7종 (가격 낮은 순)</h2>
        <div className="overflow-x-auto glass-card p-0">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="text-gray-400 border-b border-white/10">
              <tr>
                <th className="p-3 font-medium">모델</th>
                <th className="p-3 font-medium whitespace-nowrap">쿠팡 판매가</th>
                <th className="p-3 font-medium">운영체제</th>
                <th className="p-3 font-medium">무게</th>
                <th className="p-3 font-medium whitespace-nowrap">메모리 나중에 늘리기</th>
              </tr>
            </thead>
            <tbody>
              {laptops.map((p) => (
                <tr key={p.slug} className="border-b border-white/5">
                  <td className="p-3"><Link href={`/p/${p.slug}`} className="text-gray-100 hover:text-blue-400 hover:underline">{p.title}</Link></td>
                  <td className="p-3 font-bold text-white whitespace-nowrap">{p.price}원</td>
                  <td className="p-3 whitespace-nowrap">{p.specs?.os}</td>
                  <td className="p-3 whitespace-nowrap">{p.specs?.weight}</td>
                  <td className="p-3">{memoryUpgrade(p)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500">
          판매가 기준일: {[...new Set(laptops.map((p) => p.priceDate || DEFAULT_PRICE_DATE))].join(', ')}. 현재 가격은 쿠팡에서 확인하세요.
          &lsquo;제조사 사양표 확인&rsquo;은 이 사이트에서 공식 자료로 확인하지 못한 항목입니다.
        </p>
        <p className="text-gray-300">
          용도별로 고르려면 <Link href="/guide/laptop-recommendation-2027" className="text-blue-400 hover:underline">노트북 추천 2027: 용도별·예산별 7종 정리</Link>를 보세요.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold">충전·단자 문제를 줄여 주는 것</h2>
        <Pick slug="belkin-4in1-usb-c-hub" why="USB-C 단자 하나를 여러 단자로 늘려 줍니다. 허브에 어떤 단자(HDMI 포함 여부 등)가 있는지 상품 상세에서 확인하세요." />
        <Pick slug="anker-nano2-65w-charger" why="65W 출력의 작은 C타입 충전기입니다. 쓰는 노트북이 USB-C 충전을 지원하는지, 필요한 출력이 65W 이하인지 먼저 확인하세요." />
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
      </section>

      <footer className="text-center py-10 border-t border-white/5 text-gray-600 text-xs space-y-2">
        <p>{DISCLOSURE}</p>
        <p>&copy; 2026 Money Maker AI</p>
      </footer>
    </main>
  );
}
