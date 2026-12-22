import type { ReactNode } from 'react';
import { copy } from '@/copy';
import { SiteDocument, metadataFor } from '@/site/document';
import './globals.css';

export { viewport } from '@/site/document';
export const metadata = metadataFor('/', copy.meta);

export default function Root({ children }: { children: ReactNode }) {
  return <SiteDocument>{children}</SiteDocument>;
}
