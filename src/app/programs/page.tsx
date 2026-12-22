import { copy } from '@/copy';
import { metadataFor } from '@/site/document';
import { ProgramsPage } from '@/site/pages/programs';

export const metadata = metadataFor('/programs', copy.pages.programs.meta);

export default function Page() {
  return <ProgramsPage />;
}
