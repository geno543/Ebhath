import { copy } from '@/copy';
import { metadataFor } from '@/site/document';
import { About } from '@/site/pages/about';

export const metadata = metadataFor('/about', copy.pages.about.meta);

export default function Page() {
  return <About />;
}
