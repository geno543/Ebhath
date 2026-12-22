import { copy } from '@/copy';
import { metadataFor } from '@/site/document';
import { Apply } from '@/site/pages/apply';

export const metadata = metadataFor('/apply', copy.pages.apply.meta);

export default function Page() {
  return <Apply />;
}
