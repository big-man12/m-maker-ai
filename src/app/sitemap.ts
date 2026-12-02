import { MetadataRoute } from 'next';
import { products, guides, SITE_URL } from '@/lib/products';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/archive`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...guides.map((g) => ({
      url: `${SITE_URL}/guide/${g.slug}`,
      lastModified: new Date(g.date),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    ...products.map((p) => ({
      url: `${SITE_URL}/p/${p.slug}`,
      lastModified: new Date(p.priceDate || '2026-11-26'),
      changeFrequency: 'monthly' as const,
      priority: p.type === 'laptop' ? 0.9 : 0.6,
    })),
  ];
}
