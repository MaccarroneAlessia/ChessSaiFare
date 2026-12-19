'use client';

import { useEffect, useState } from 'react';
import { placementOf } from '@/domain/board/placement';
import { START_FEN } from '@/domain/chess/rules';
import type { WalkthroughStep } from '@/domain/lessons/walkthrough';
import { StaticBoard } from '@/features/board/StaticBoard';
import { useHydrated } from '@/features/shared/useHydrated';
import type { SiteContent } from '@/shared/content';

type LessonPlayerProps = Readonly<{
  intro: string;
  steps: readonly WalkthroughStep[];
  flipped: boolean;
  text: SiteContent['player'];
}>;

/**
 * Walks through a lesson one move at a time. Position 0 is the introduction, position n shows the
 * board after move n. The arrow keys move back and forth.
 */
export function LessonPlayer({ intro, steps, flipped, text }: LessonPlayerProps) {
  const [position, setPosition] = useState(0);
  const [voice, setVoice] = useState(false);
  const ready = useHydrated();

  const step = steps[position - 1];
  const comment = step?.comment ?? intro;
  const last = steps.length;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft') setPosition((value) => Math.max(0, value - 1));
      if (event.key === 'ArrowRight') setPosition((value) => Math.min(last, value + 1));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [last]);

  useEffect(() => {
    if (!voice || !('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(comment);
    utterance.lang = 'it-IT';
    window.speechSynthesis.speak(utterance);
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [voice, comment]);

  const controls = [
    { label: text.start, target: 0 },
    { label: text.previous, target: Math.max(0, position - 1) },
    { label: text.next, target: Math.min(last, position + 1) },
    { label: text.end, target: last },
  ];

  return (
    <div className="lesson-player">
      <StaticBoard
        placement={placementOf(step?.fen ?? START_FEN)}
        label={step === undefined ? text.boardLabel : `${text.boardLabel}: ${step.label}`}
        highlighted={step === undefined ? [] : [step.from, step.to]}
        flipped={flipped}
      />
      <div className="board-toolbar">
        {controls.map((control) => (
          <button
            key={control.label}
            type="button"
            className="filter-button"
            disabled={!ready || control.target === position}
            onClick={() => {
              setPosition(control.target);
            }}
          >
            {control.label}
          </button>
        ))}
        <button
          type="button"
          className="filter-button"
          aria-pressed={voice}
          disabled={!ready}
          onClick={() => {
            setVoice(!voice);
          }}
        >
          {text.voice}
        </button>
      </div>
      <div className="lesson-comment" aria-live="polite">
        {step !== undefined && <h2>{step.label}</h2>}
        <p>{comment}</p>
      </div>
      <ol className="lesson-moves" aria-label={text.moves}>
        {steps.map((move, index) => (
          <li key={move.label}>
            <button
              type="button"
              className="filter-button"
              aria-current={position === index + 1 ? 'step' : undefined}
              aria-pressed={position === index + 1}
              disabled={!ready}
              onClick={() => {
                setPosition(index + 1);
              }}
            >
              {move.label}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
