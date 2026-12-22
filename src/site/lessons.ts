// The Arabic course, exactly as published on YouTube (the channel’s playlist, read 2026-12-22).
// Titles and summaries live in messages/en.json under `lessons.<slug>`.
export const stages = ['before', 'parts', 'citing', 'integrity', 'sources', 'publishing'] as const;
export type Stage = (typeof stages)[number];

export type Lesson = { n: number; slug: string; id: string; stage: Stage; date: string };

const row = (n: number, slug: string, id: string, stage: Stage, date: string): Lesson => ({ n, slug, id, stage, date });

export const lessons: Lesson[] = [
  row(0, 'introduction-to-the-course', 'ahwqZhdNVI4', 'before', '2024-01-04'),
  row(1, 'scientific-method', '7SgK6z_MhQU', 'before', '2024-01-04'),
  row(2, 'types-of-research', '1y5XUCfm2pk', 'before', '2024-01-04'),
  row(3, 'research-question', 'SLLnC2I1u8I', 'before', '2024-01-04'),
  row(4, 'outline', 'BN4T8dBrULA', 'before', '2024-01-06'),
  row(5, 'abstract', 'PM1uaLiFNsY', 'parts', '2024-01-06'),
  row(6, 'introduction', 'fWxIvguLeiA', 'parts', '2024-01-06'),
  row(7, 'literature-review', 'c3TR_Va3SHA', 'parts', '2024-01-06'),
  row(8, 'methods', 'DfpvDvLEwVU', 'parts', '2024-01-06'),
  row(9, 'results', 'eH45elDCgYI', 'parts', '2024-01-06'),
  row(10, 'discussion', 'wPZ7ruI0-cs', 'parts', '2024-01-06'),
  row(11, 'conclusion', 'ra_MM1unTDo', 'parts', '2024-01-07'),
  row(12, 'acknowledgements', 'DrTjnVCihkQ', 'parts', '2024-01-06'),
  row(13, 'citations', '5a69QJ8PB-8', 'citing', '2024-01-06'),
  row(14, 'apa', 'qFZ7ae7YZH8', 'citing', '2024-01-06'),
  row(15, 'mla', 'gcYxgMXsipA', 'citing', '2024-01-07'),
  row(16, 'ama', 'KXhQlQ_dXjw', 'citing', '2024-01-07'),
  row(17, 'vancouver', 'ty7jExZYVoU', 'citing', '2024-01-07'),
  row(18, 'plagiarism', 'vHBE29N_uu0', 'integrity', '2024-01-07'),
  row(19, 'paraphrasing', 'gAyPK5DrckY', 'integrity', '2024-01-07'),
  row(20, 'bias', 'HsJ5F4xvc4M', 'integrity', '2024-01-07'),
  row(21, 'finding-sources', '4S5pR900nPM', 'sources', '2024-01-07'),
  row(22, 'craap-test', 'AjZBLPGcdN4', 'sources', '2024-01-07'),
  row(23, 'reading-papers', 'P6wHyUJnltw', 'sources', '2024-01-07'),
  row(24, 'publishing', 'XJCvDSoBgYM', 'publishing', '2024-01-07'),
  row(25, 'high-school-journals', 'uVUFoeDvyqM', 'publishing', '2024-01-07'),
  row(26, 'programs-and-competitions', 'B_XwmWSqVSY', 'publishing', '2024-01-07'),
  row(27, 'tools-and-ai', 'L5txNhOM_GM', 'publishing', '2024-01-07'),
  row(28, 'closing', '22Ifz_e4Yy8', 'publishing', '2024-01-07'),
];

/** The colour of the sheet, from the logo's cyan to its indigo; the same steps as 3d/textures.mjs. */
export const sheetColor = (n: number) => {
  const t = (n / (lessons.length - 1)) * 2;
  const [from, to, k] = t < 1 ? [[74, 164, 246], [34, 109, 237], t] : [[34, 109, 237], [58, 47, 210], t - 1];
  return `rgb(${(from as number[]).map((x, i) => Math.round(x + ((to as number[])[i] - x) * (k as number))).join(' ')})`;
};

export const lessonBySlug = (slug: string) => lessons.find((l) => l.slug === slug);
export const byStage = (stage: Stage) => lessons.filter((l) => l.stage === stage);
