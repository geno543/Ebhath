// The courses, a panel for each language: its name, its teacher, where it stands.
import { copy as m, personCopy } from '@/copy';

/** `title` is the heading over the panels; without it the page’s own title covers them. */
export function PeoplePanels({ title }: { title?: string }) {
  return (
    <section className="panels">
      {title ? <h2 className="wrap">{title}</h2> : null}
      <ul>
        {m.languages.rows.map((r) => {
          const inside = (
            <>
              <strong>{r.name}</strong>
              <img src={`/people/${r.person}.webp`} width={540} height={620} alt="" loading="lazy" />
              <span>
                {personCopy(r.person).name}
                <small>{r.status}</small>
              </span>
            </>
          );
          return <li key={r.person}>{r.person === 'founder' ? <a href="/courses">{inside}</a> : <div>{inside}</div>}</li>;
        })}
      </ul>
    </section>
  );
}
