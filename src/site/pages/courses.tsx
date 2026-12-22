import { copy as m } from '@/copy';
import { PLAYLIST, SITE_URL } from '@/site/config';
import { JsonLd } from '@/site/document';
import { byStage, stages } from '@/site/lessons';
import { SheetLink } from '@/site/sheet-link';
import { PageHead, Shell } from '@/site/shell';

export function Courses() {
  const c = m.pages.courses;
  return (
    <Shell path="/courses">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: c.meta.title,
          description: c.meta.description,
          url: SITE_URL + '/courses',
          inLanguage: 'ar',
          isAccessibleForFree: true,
          provider: { '@type': 'EducationalOrganization', name: 'Ebhath', url: SITE_URL },
          sameAs: PLAYLIST,
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free' },
          hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
        }}
      />
      <PageHead title={c.title}>
        <p>{c.what}</p>
      </PageHead>
      <div className="wrap wall">
        {stages.map((s) => (
          <section key={s}>
            <h2 id={s}>{m.stages[s]}</h2>
            <ol start={byStage(s)[0].n}>
              {byStage(s).map((l) => (
                <li key={l.slug}>
                  <SheetLink lesson={l} />
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </Shell>
  );
}
