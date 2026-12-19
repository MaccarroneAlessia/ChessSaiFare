import { notFound } from 'next/navigation';
import { buildWalkthrough } from '@/domain/lessons/walkthrough';
import { SiteHeader } from '@/features/layout/SiteHeader';
import { LessonPlayer } from '@/features/lessons/LessonPlayer';
import { readLessons } from '@/infrastructure/content/publicLessons';
import { contentFor } from '@/shared/content';

type Props = Readonly<{ params: Promise<{ id: string }> }>;

// One static page for each lesson; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return readLessons().map(({ id }) => ({ id }));
}

async function lessonFor(params: Props['params']) {
  const { id } = await params;
  return readLessons().find((lesson) => lesson.id === id) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const { name } = await lessonFor(params);
  return { title: `${name} – ChessSaiFare` };
}

export default async function Page({ params }: Props) {
  const lesson = await lessonFor(params);
  const content = contentFor('it');
  return (
    <>
      <SiteHeader locale="it" />
      <main className="home">
        <p>
          <a href="/#lezioni">← {content.player.back}</a>
        </p>
        <h1>{lesson.name}</h1>
        <p className="status">
          {content.lessons.levels[lesson.level]} · {content.lessons.sides[lesson.side]}
        </p>
        <LessonPlayer
          intro={lesson.intro}
          steps={buildWalkthrough(lesson.steps)}
          flipped={lesson.side === 'nero'}
          text={content.player}
        />
      </main>
    </>
  );
}
