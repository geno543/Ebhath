// The research areas a student chooses from in the application, a drawing each (3d/fields.mjs).
import { copy as m } from '@/copy';

export function Fields() {
  return (
    <section className="fields">
      <h2 className="wrap">{m.fields.title}</h2>
      <ul>
        {Object.entries(m.fields.names).map(([id, name]) => (
          <li key={id}>
            <img src={`/fields/${id}.webp`} width={960} height={720} alt="" loading="lazy" />
            <strong>{name}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
