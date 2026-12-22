import { copy } from '@/copy';
import { Join } from '@/site/join';
import { Quote } from '@/site/quote';
import { Shell } from '@/site/shell';

export function About() {
  const a = copy.pages.about;
  return (
    <Shell path="/about">
      <section className="origin">
        <div className="origin-face">
          <img src="/people/founder.webp" width={539} height={841} alt={copy.people.founder.name} />
        </div>
        <div className="origin-words">
          <h1>{a.title}</h1>
          <p>{a.body}</p>
        </div>
      </section>
      <Quote />
      <Join />
    </Shell>
  );
}
