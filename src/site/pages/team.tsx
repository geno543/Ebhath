import { copy as m, fill, personCopy } from '@/copy';
import { mailto } from '@/site/config';
import { people } from '@/site/people';
import { PeoplePanels } from '@/site/people-panels';
import { PageHead, Shell } from '@/site/shell';

export function Team() {
  const t = m.pages.team;
  return (
    <Shell path="/team">
      <PageHead title={t.title} />
      <PeoplePanels />
      <section className="crew">
        <h2 className="sr">{t.run}</h2>
        <ul>
          {people.filter((p) => p.group === 'run').map((p) => {
            const c = personCopy(p.id);
            return (
              <li key={p.id}>
                <img src={`/team/${p.id}.webp`} width={600} height={800} alt="" loading="lazy" />
                <div>
                  <h3>{c.name}</h3>
                  <p>{c.role}</p>
                  {p.link ? (
                    <a href={p.link} aria-label={fill(t.profile, { name: c.name })}>
                      LinkedIn
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
          <li className="crew-join">
            <h3>{t.join}</h3>
            <a href={mailto(t.joinSubject)} className="button" data-cta>
              {t.joinCta}
            </a>
          </li>
        </ul>
      </section>
    </Shell>
  );
}
