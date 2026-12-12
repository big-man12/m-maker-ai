import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getProduct } from '@/lib/products';

// 가이드 글에서 쓰는 추천 상품 카드
export function Pick({ slug, why }: { slug: string; why: string }) {
  const p = getProduct(slug);
  if (!p) return null;
  return (
    <div className="glass-card p-6 flex flex-col sm:flex-row gap-5 items-start">
      <Link href={`/p/${p.slug}`} aria-label={`${p.title} 상세 보기`} className="block w-full sm:w-32 aspect-square rounded-xl bg-white overflow-hidden flex-shrink-0 hover:opacity-90 transition">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.image} alt={p.title} referrerPolicy="no-referrer" loading="lazy" className="w-full h-full object-contain p-2" />
      </Link>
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
