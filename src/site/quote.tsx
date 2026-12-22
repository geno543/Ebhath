import { copy } from '@/copy';

export function Quote() {
  return (
    <section className="quote" id="voices">
      <figure className="wrap">
        <blockquote>{copy.voices.text}</blockquote>
        <figcaption>{copy.voices.by}</figcaption>
      </figure>
    </section>
  );
}
