import { copy } from '@/copy';
import { Join } from '@/site/join';
import { PageHead, Shell } from '@/site/shell';

export function Apply() {
  return (
    <Shell path="/apply">
      <PageHead title={copy.pages.apply.title} />
      <Join />
    </Shell>
  );
}
