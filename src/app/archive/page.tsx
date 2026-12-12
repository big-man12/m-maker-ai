'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import curationData from '@/data/curation.json';
import { products, findSlug, guides } from '@/lib/products';

export default function ArchivePage() {
  const { mainProduct } = curationData;
  const mainSlug = findSlug(mainProduct);
  const theme = "추천 상품 모아보기";

  // 쿠팡 파트너스 수익 링크 우선 (검색 주소는 수수료가 붙지 않으므로 링크가 없을 때만 사용)
  const getCoupangLink = (item: { link?: string; searchKeyword?: string; title?: string }) =>
    item.link || `https://www.coupang.com/np/search?q=${encodeURIComponent(item.searchKeyword || item.title || '')}`;
  const priceDate = (curationData as { priceDate?: string }).priceDate;
  const priceNote = priceDate ? `${priceDate} 기준 쿠팡 판매가` : '등록 시점 쿠팡 판매가';

  return (
    <main className="min-h-screen bg-[#050505] text-gray-100 selection:bg-blue-500/30">
      {/* Background Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-12">
        {/* Navigation */}
        <nav className="mb-12">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition group"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            홈으로 돌아가기
          </Link>
        </nav>

        {/* Header */}
        <header className="mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="text-blue-500 font-bold tracking-[0.2em] uppercase text-sm">Curation Archive</span>
            <h1 className="text-4xl md:text-6xl font-black mt-2 tracking-tighter">
              {theme}
            </h1>
            <p className="text-gray-500 text-lg max-w-2xl mt-4">
              용도와 예산에 맞춰 비교해 볼 만한 상품을 한곳에 모았습니다. 가격은 바뀔 수 있으니 구매 전 쿠팡에서 확인하세요.
            </p>
          </motion.div>
        </header>

        {guides.map((g) => (
          <Link key={g.slug} href={`/guide/${g.slug}`} className="block glass-card p-5 mb-12 hover:border-blue-500/40 transition">
            <span className="text-xs text-blue-400 font-bold">노트북 구매 가이드</span>
            <span className="block text-lg font-bold mt-1">{g.title} →</span>
          </Link>
        ))}

        {/* Main Product Card (Hero) */}
        <section className="mb-20">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card overflow-hidden grid grid-cols-1 lg:grid-cols-2 gap-8 items-center"
          >
            <Link
              href={mainSlug ? `/p/${mainSlug}` : getCoupangLink(mainProduct)}
              aria-label={`${mainProduct.title} 상세 보기`}
              className="block aspect-square overflow-hidden bg-white/5"
            >
              <img 
                src={mainProduct.image} 
                alt={mainProduct.title}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1000";
                }}
                className="w-full h-full object-cover transition duration-700 hover:scale-110"
              />
            </Link>
            <div className="p-8 lg:p-12 space-y-6">
              <div className="inline-block px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold rounded-full">
                MAIN RECOMMENDATION
              </div>
              <h2 className="text-3xl md:text-4xl font-black">{mainProduct.title}</h2>
              <div className="text-3xl font-bold text-white">{mainProduct.price}원</div>
              <span className="text-xs text-blue-500/50 block mb-6">{priceNote}</span>
              <a 
                href={getCoupangLink(mainProduct)}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 w-full md:w-auto px-8 py-4 bg-white text-black font-black hover:bg-blue-500 hover:text-white transition-all duration-300 rounded-2xl group"
              >
                쿠팡에서 보기
                <ExternalLink size={18} className="group-hover:translate-x-1 transition-transform" />
              </a>
              {mainSlug && (
                <Link href={`/p/${mainSlug}`} className="block text-sm text-blue-400 hover:underline">
                  이 상품 정리 자세히 보기
                </Link>
              )}
            </div>
          </motion.div>
        </section>

        {/* 전체 상품 (상품별 상세 페이지로 연결) */}
        {([['laptop', '노트북'], ['accessory', '노트북 액세서리']] as const).map(([type, label]) => (
          <section key={type} className="space-y-10 mb-20">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold">{label}</h2>
              <div className="h-[1px] flex-1 bg-white/10" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {products.filter((p) => p.type === type).map((p) => (
                <Link
                  key={p.slug}
                  href={`/p/${p.slug}`}
                  className="glass-card group overflow-hidden flex flex-col hover:border-blue-500/50 transition-colors"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-white rounded-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.image}
                      alt={p.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-contain p-4 transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                    <h3 className="text-lg font-bold group-hover:text-blue-400 transition-colors tracking-tight">{p.title}</h3>
                    <p className="text-sm text-gray-400 line-clamp-2">{p.summary}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xl font-bold">{p.price}원</span>
                      <span className="text-sm text-blue-400 inline-flex items-center gap-1">
                        자세히 보기 <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <footer className="mt-32 text-center text-gray-600 pb-12">
          <p className="text-xs mb-2">이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
          <p>© 2026 Money-Maker AI</p>
        </footer>
      </div>
    </main>
  );
}
