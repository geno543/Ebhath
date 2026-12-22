// A topic of the course as its sheet: the figure and the name.
import { lessonCopy } from '@/copy';
import type { Lesson } from '@/site/lessons';

export function SheetLink({ lesson: l, rel }: { lesson: Lesson; rel?: string }) {
  return (
    <a href={`/courses/${l.slug}`} className="sheet" rel={rel}>
      <span className="sheet-page">
        <img src={`/sheets/${l.slug}.webp`} width={680} height={960} alt="" loading="lazy" />
      </span>
      <strong>{lessonCopy(l.slug).short}</strong>
    </a>
  );
}
