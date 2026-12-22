import { copy } from '@/copy';
import { metadataFor } from '@/site/document';
import { Contact } from '@/site/pages/contact';

export const metadata = metadataFor('/contact', copy.pages.contact.meta);

export default function Page() {
  return <Contact />;
}
