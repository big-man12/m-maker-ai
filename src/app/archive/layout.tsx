import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "추천 상품 모아보기 | Money Maker AI",
  description: "용도와 예산에 맞춰 비교해 볼 만한 맥북과 IT 기기를 한곳에 모았습니다.",
  alternates: { canonical: "https://m-maker-ai.vercel.app/archive" },
  openGraph: {
    title: "추천 상품 모아보기 | Money Maker AI",
    description: "용도와 예산에 맞춰 비교해 볼 만한 맥북과 IT 기기를 한곳에 모았습니다.",
    url: "https://m-maker-ai.vercel.app/archive",
    siteName: "Money Maker AI",
    locale: "ko_KR",
    type: "website",
  },
};

export default function ArchiveLayout({ children }: { children: React.ReactNode }) {
  return children;
}
