import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import productData from '@/data/product.json';
import seo from '@/data/seo.json';

const dynamicKeywords = [
  ...seo.home.keywords, "쿠팡 파트너스",
  productData.title,
  ...(productData.searchKeyword?.split(' ') || []),
  productData.title.split(':')[0].trim() // "갤럭시 S24 울트라" 같이 핵심 모델명만 추출
];

// 질문·답변 구조 데이터(FAQPage)는 화면에 그 질문이 보이는 홈(src/app/page.tsx)에서만 넣음

export const metadata: Metadata = {
  // 홈 제목은 고정 (매주 검색어 점검 후 1위 키워드가 바뀔 때만 src/data/seo.json 수정)
  title: seo.home.title,
  description: seo.home.description,
  keywords: dynamicKeywords,
  openGraph: {
    title: seo.home.title,
    description: seo.home.description,
    url: "https://m-maker-ai.vercel.app",
    siteName: "Money Maker AI",
    locale: "ko_KR",
    type: "website",
    ...(productData.image ? { images: [{ url: productData.image, alt: productData.title }] } : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: seo.home.title,
    description: seo.home.description,
    ...(productData.image ? { images: [productData.image] } : {}),
  },
  alternates: {
    canonical: "https://m-maker-ai.vercel.app",
    types: { "application/rss+xml": [{ url: "https://m-maker-ai.vercel.app/rss.xml", title: "Money Maker AI 노트북 가이드·상품" }] },
  },
  verification: {
    google: "google4038e323a8c00bca", 
    other: {
      "naver-site-verification": "61a60bf876678950a644a32412bfe37468868ab9", 
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "Money Maker AI",
              "url": "https://m-maker-ai.vercel.app",
              "description": metadata.description
            })
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* Google AdSense (Live ID) */}
        <Script
          id="adsbygoogle-init"
          strategy="afterInteractive"
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5627765286514181`}
        />
        {children}
      </body>
    </html>
  );
}


