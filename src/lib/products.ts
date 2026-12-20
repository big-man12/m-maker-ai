import productsData from '@/data/products.json';

// 상품 목록 (src/data/products.json). 월간 자동 생성 스크립트와 같은 파일을 씁니다.
export type Product = {
  slug: string;
  type: 'laptop' | 'accessory';
  title: string;
  originalPrice: string;
  discountRate: string;
  price: string;
  searchKeyword: string;
  link: string;
  image: string;
  priceDate?: string;
  soldOut?: boolean; // 갱신할 때 쿠팡에서 일시품절이었던 상품
  summary: string;
  goodFor: string[];
  checkPoints: string[];
  // 제조사 공식 자료로 확인한 사양만 넣음 (source: 출처 주소, checked: 확인한 날)
  specs?: { os: string; screen: string; weight: string; extra?: string; source: string; checked: string };
};

// 가이드 글 목록 (sitemap, 홈·상품 페이지 링크에 사용)
export const guides = [
  {
    slug: 'laptop-recommendation-2027',
    title: '노트북 추천 2027: 용도별·예산별 7종 정리',
    description: '문서·인강용, 매일 들고 다니는 용, 큰 화면, 영상 편집·코딩용으로 나눠 맥북·LG 그램·갤럭시북·레노버 7종을 쿠팡 판매가와 제조사 공식 사양으로 정리했습니다.',
    date: '2026-12-21',
    products: ['macbook-neo', 'lenovo-ideapad-slim5-14', 'macbook-air-13-m5', 'lg-gram-ai-16', 'galaxy-book5-pro-16', 'macbook-air-15-m5', 'macbook-pro-14-m5'],
  },
  {
    slug: 'laptop-buying-checklist',
    title: '노트북 살 때 체크리스트 8가지: 가격 비교부터 메모리·무게까지',
    description: '운영체제, 메모리·저장공간, 같은 이름 다른 옵션, 무게, 화면, 충전·단자, 가격 기준일, 서비스센터까지 노트북을 사기 전에 확인할 8가지를 정리했습니다.',
    date: '2026-12-21',
    products: ['lenovo-ideapad-slim5-14', 'macbook-air-13-m5', 'lg-gram-ai-16', 'galaxy-book5-pro-16', 'belkin-4in1-usb-c-hub', 'anker-nano2-65w-charger'],
  },
  {
    slug: 'macbook-vs-gram',
    title: '맥북 에어 vs LG 그램 16 비교: 무게·화면·가격으로 고르는 법',
    description: '맥북 에어 13·15(M5)와 LG 그램 16(2026)을 제조사 공식 무게·화면·배터리 용량과 쿠팡 판매가로 비교했습니다.',
    date: '2026-12-02',
    products: ['macbook-air-13-m5', 'macbook-air-15-m5', 'lg-gram-ai-16'],
  },
  {
    slug: 'student-laptop-2026',
    title: '2026 대학생 노트북 추천: 예산별 7종 가격·무게 비교',
    description: '맥북 네오, 맥북 에어 13·15, 맥북 프로 14, LG 그램 16, 갤럭시북5 프로 16, 레노버 아이디어패드 슬림 5를 쿠팡 판매가와 제조사 공식 무게·화면으로 비교했습니다.',
    date: '2026-12-02',
    products: ['macbook-neo', 'lenovo-ideapad-slim5-14', 'macbook-air-13-m5', 'lg-gram-ai-16', 'galaxy-book5-pro-16', 'macbook-air-15-m5', 'macbook-pro-14-m5'],
  },
];

export const SITE_URL = 'https://m-maker-ai.vercel.app';
export const DEFAULT_PRICE_DATE = '2026-11-26';
export const DISCLOSURE = '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

export const products = productsData as Product[];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const priceToNumber = (price: string) => Number(price.replace(/[^0-9]/g, '')) || 0;

// 홈/모아보기의 추천 상품(curation.json)에서 상품 페이지를 찾을 때 사용 (slug가 없던 예전 데이터는 링크·이름으로 찾음)
export const findSlug = (item: { slug?: string; link?: string; title?: string }) =>
  item.slug ||
  products.find((p) => (item.link && p.link === item.link) || (item.title && p.title === item.title))?.slug;
