// The <html>/<body> shell and the metadata every page shares.
import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { copy } from '@/copy';
import { fontVariables } from '@/fonts';
import { SITE_URL } from '@/site/config';

// Before the first paint: a reader who does not prefer reduced motion gets `html.motion`.
const MOTION_FLAG =
  "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')";

export const viewport: Viewport = { themeColor: '#ffffff' };

export function SiteDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_FLAG }} />
      </head>
      <body>
        <a href="#content" className="skip-link">
          {copy.nav.skip}
        </a>
        {children}
      </body>
    </html>
  );
}

/** Title, description, canonical and the share picture of one page. */
export function metadataFor(path: string, meta: { title: string; description: string }): Metadata {
  const image = { url: '/og.png', width: 1200, height: 630, alt: copy.hero.title };
  return {
    metadataBase: new URL(SITE_URL),
    title: meta.title,
    description: meta.description,
    alternates: { canonical: path },
    icons: { icon: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }], apple: '/apple-icon.png' },
    manifest: '/manifest.json',
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: path,
      locale: 'en_US',
      type: 'website',
      siteName: copy.brand.name,
      images: [image],
    },
    twitter: { card: 'summary_large_image', images: [image.url] },
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
