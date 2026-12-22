// Every word on the site is in messages/en.json; nothing else spells copy (alt and aria-label included).
import en from '../messages/en.json';

export type LessonCopy = { short: string; title: string; summary: string; points: string[] };

export const copy = en;
export const lessonCopy = (slug: string): LessonCopy => (en.lessons as Record<string, LessonCopy>)[slug];
export const personCopy = (id: string) => (en.people as Record<string, { name: string; role: string }>)[id];

/** `{name}` substitution; format numbers before passing them in. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (key in values ? String(values[key]) : `{${key}}`));
}
