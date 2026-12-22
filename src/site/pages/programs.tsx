import { copy } from '@/copy';
import { Fields } from '@/site/fields';
import { Join } from '@/site/join';
import { Programs } from '@/site/programs';
import { PageHead, Shell } from '@/site/shell';

export function ProgramsPage() {
  return (
    <Shell path="/programs">
      <PageHead title={copy.pages.programs.title} />
      <Programs />
      <Fields />
      <Join />
    </Shell>
  );
}
