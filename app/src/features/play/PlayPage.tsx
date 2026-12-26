import { SiteHeader } from '@/features/layout/SiteHeader';
import type { Locale } from '@/shared/content';
import { playText } from '@/shared/content/play';
import { PlayView } from './PlayView';
import './play.css';

export function PlayPage({ locale }: Readonly<{ locale: Locale }>) {
  return (
    <>
      <SiteHeader locale={locale} />
      <main className="home" lang={locale}>
        <h1>{playText[locale].heading}</h1>
        <PlayView locale={locale} />
      </main>
    </>
  );
}
