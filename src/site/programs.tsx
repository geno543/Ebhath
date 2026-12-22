import { copy as m } from '@/copy';
import { applicationsOpen, mailto } from '@/site/config';

/** The programs' own mark: one rounded square, turned and drawn again. */
function Mark({ turns, id }: { turns: number; id: string }) {
  return (
    <svg viewBox="0 0 400 400" className="mark-lines" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0.4">
          <stop offset="0" stopColor="var(--mark-a)" />
          <stop offset="1" stopColor="var(--mark-b)" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`}>
        {Array.from({ length: turns }, (_, i) => (
          <rect key={i} x="62" y="62" width="276" height="276" rx="66" style={{ '--i': i } as React.CSSProperties} />
        ))}
      </g>
    </svg>
  );
}

/** The two programs, a panel each, with their real status. */
export function Programs() {
  return (
    <section className="programs" aria-label={m.pages.programs.nav}>
      {(['foundations', 'research'] as const).map((id) => {
        const p = m.programs[id];
        const open = id === 'foundations' && applicationsOpen;
        return (
          <article key={id} id={id}>
            <Mark id={`${id}-ink`} turns={id === 'foundations' ? 4 : 18} />
            <div>
              <h2>{p.name}</h2>
              <ul>
                {p.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <a href={open ? '/apply' : mailto(p.subject)} className="button">
                {open ? m.cta.apply : m.programs.notify}
              </a>
              {open ? null : <p>{m.programs.closed}</p>}
            </div>
          </article>
        );
      })}
    </section>
  );
}
