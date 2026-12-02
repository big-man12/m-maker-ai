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
  summary: string;
  goodFor: string[];
  checkPoints: string[];
};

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
