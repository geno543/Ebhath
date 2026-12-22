import { copy } from '@/copy';
import { CONTACT, mailto, SOCIAL } from '@/site/config';
import { PageHead, Shell } from '@/site/shell';

export function Contact() {
  const c = copy.pages.contact;
  return (
    <Shell path="/contact">
      <PageHead title={c.title} />
      <section className="reach">
        <div className="wrap reach-grid">
          <ul className="reasons">
            {c.reasons.map((r) => (
              <li key={r.label}>
                <a href={mailto(r.subject)}>{r.label}</a>
              </li>
            ))}
          </ul>
          <dl>
            <div>
              <dt>{c.email}</dt>
              <dd>
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </dd>
            </div>
            <div>
              <dt>{c.phone}</dt>
              <dd>
                <a href={`tel:${CONTACT.tel}`} dir="ltr">
                  {CONTACT.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt>{c.place}</dt>
              <dd>{c.placeText}</dd>
            </div>
            <div>
              <dt>{c.follow}</dt>
              <dd className="reach-social">
                {SOCIAL.map((s) => (
                  <a key={s.name} href={s.href}>
                    {s.name}
                  </a>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </Shell>
  );
}
