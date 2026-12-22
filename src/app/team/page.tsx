import { copy } from '@/copy';
import { metadataFor } from '@/site/document';
import { Team } from '@/site/pages/team';

export const metadata = metadataFor('/team', copy.pages.team.meta);

export default function Page() {
  return <Team />;
}
