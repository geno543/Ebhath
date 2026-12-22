import type { Metadata } from 'next';
import { copy } from '@/copy';
import { Shell } from '@/site/shell';

const t = copy.notFound;
export const metadata: Metadata = { title: `${t.title} · 404`, robots: { index: false } };

export default function NotFound() {
  return (
    <Shell path="/404">
      <div className="wrap missing">
        <h1>{t.title}</h1>
        <a href="/courses" className="button" data-cta>
          {t.cta}
        </a>
      </div>
    </Shell>
  );
}
