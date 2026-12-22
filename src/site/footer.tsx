import { copy as m, fill } from '@/copy';
import { CONTACT, DONATE, SOCIAL } from '@/site/config';

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <ul>
          <li>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </li>
          {SOCIAL.map((s) => (
            <li key={s.name}>
              <a href={s.href}>{s.name}</a>
            </li>
          ))}
          <li>
            <a href={DONATE}>{m.footer.donate}</a>
          </li>
        </ul>
        <p>
          {fill(m.footer.rights, { year: 2026 })}. {m.footer.legal}
        </p>
      </div>
    </footer>
  );
}
