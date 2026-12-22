// The two ways into Ebhath: as a student, as a mentor.
import { copy as m } from '@/copy';
import { applicationsOpen, FOUNDATIONS_FORM, mailto } from '@/site/config';

export function Join() {
  const doors = [
    { ...m.join.student, href: applicationsOpen ? FOUNDATIONS_FORM : mailto(m.programs.foundations.subject), note: applicationsOpen ? m.programs.open : m.join.student.note },
    { ...m.join.mentor, href: mailto(m.join.mentor.subject) },
  ];
  return (
    <section className="join" aria-label={m.cta.join}>
      {doors.map((d) => (
        <a key={d.title} href={d.href}>
          <strong>{d.title}</strong>
          <span>{d.note}</span>
        </a>
      ))}
    </section>
  );
}
