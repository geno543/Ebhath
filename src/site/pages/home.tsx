import { copy as m } from '@/copy';
import { CONTACT, SITE_URL, SOCIAL } from '@/site/config';
import { JsonLd } from '@/site/document';
import { PeoplePanels } from '@/site/people-panels';
import { Fields } from '@/site/fields';
import { Join } from '@/site/join';
import { Programs } from '@/site/programs';
import { Quote } from '@/site/quote';
import { Shell } from '@/site/shell';
import { StairHero } from '@/site/stair-hero';

export function Home() {
  return (
    <Shell path="/">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'EducationalOrganization',
          name: 'Ebhath',
          url: SITE_URL,
          logo: `${SITE_URL}/icon-512.png`,
          description: m.meta.description,
          foundingDate: '2023',
          email: CONTACT.email,
          sameAs: SOCIAL.map((s) => s.href),
        }}
      />
      <StairHero />
      <Programs />
      <Fields />
      <PeoplePanels title={m.languages.title} />
      <Quote />
      <Join />
    </Shell>
  );
}
