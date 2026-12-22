// Every page: the bar, the page's sections in <main id="content">, the footer.
import type { ReactNode } from 'react';
import { Footer } from '@/site/footer';
import { Header } from '@/site/header';

export function Shell({ path, children }: { path: string; children: ReactNode }) {
  return (
    <>
      <Header path={path} />
      <main id="content">{children}</main>
      <Footer />
    </>
  );
}

/** The title an inner page opens with. */
export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="wrap page-head">
      <h1>{title}</h1>
      {children}
    </div>
  );
}
