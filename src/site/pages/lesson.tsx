import { Player } from '@/components/player';
import { copy as m, lessonCopy } from '@/copy';
import { SITE_URL } from '@/site/config';
import { JsonLd } from '@/site/document';
import { lessonBySlug, lessons, sheetColor } from '@/site/lessons';
import { SheetLink } from '@/site/sheet-link';
import { Shell } from '@/site/shell';

export function LessonPage({ slug }: { slug: string }) {
  const l = lessonBySlug(slug)!;
  const t = lessonCopy(slug);
  const after = Array.from({ length: 5 }, (_, i) => lessons[(l.n + 1 + i) % lessons.length]);
  return (
    <Shell path={`/courses/${slug}`}>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'VideoObject',
          name: t.title,
          description: t.summary,
          thumbnailUrl: `https://i.ytimg.com/vi/${l.id}/hqdefault.jpg`,
          uploadDate: l.date,
          embedUrl: `https://www.youtube.com/embed/${l.id}`,
          contentUrl: `https://www.youtube.com/watch?v=${l.id}`,
          inLanguage: 'ar',
          isPartOf: { '@type': 'Course', name: m.pages.courses.title, url: SITE_URL + '/courses' },
        }}
      />
      <article className="wrap lesson">
        <header className="lesson-head">
          <p className="crumbs">
            <a href="/courses">{m.lesson.in}</a>
            <a href={`/courses#${l.stage}`}>{m.stages[l.stage]}</a>
          </p>
          <h1>{t.title}</h1>
        </header>
        <Player slug={slug} id={l.id} title={t.title} label={m.lesson.play} color={sheetColor(l.n)} />
        <div className="lesson-under">
          <ul>
            {t.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <a href={`https://www.youtube.com/watch?v=${l.id}`} className="text-link">
            {m.lesson.onYoutube}
          </a>
        </div>
        <nav className="lesson-nav" aria-label={m.lesson.next}>
          <h2>{m.lesson.next}</h2>
          <ul className="sheets">
            {after.map((x) => (
              <li key={x.slug}>
                <SheetLink lesson={x} rel={x.n === l.n + 1 ? 'next' : undefined} />
              </li>
            ))}
          </ul>
        </nav>
      </article>
    </Shell>
  );
}
