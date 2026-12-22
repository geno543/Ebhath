import { copy } from '@/copy';
import { metadataFor } from '@/site/document';
import { Courses } from '@/site/pages/courses';

export const metadata = metadataFor('/courses', copy.pages.courses.meta);

export default function Page() {
  return <Courses />;
}
