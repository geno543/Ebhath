import { copy, lessonCopy } from '@/copy';
import { metadataFor } from '@/site/document';
import { lessons } from '@/site/lessons';
import { LessonPage } from '@/site/pages/lesson';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => lessons.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { title, summary } = lessonCopy(slug);
  return metadataFor(`/courses/${slug}`, { title: `${title} · ${copy.brand.name}`, description: summary });
}

export default async function Page({ params }: Props) {
  return <LessonPage slug={(await params).slug} />;
}
