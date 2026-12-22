// sitemap.xml for the static export: every page and every lesson.
import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/site/config';
import { lessons } from '@/site/lessons';
import { pages } from '@/site/pages';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', ...pages.map((p) => `/${p}`), ...lessons.map((l) => `/courses/${l.slug}`)];
  return paths.map((path) => ({ url: SITE_URL + path }));
}
