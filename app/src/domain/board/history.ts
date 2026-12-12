/** Undo and redo of the positions shown on the board. */
export type History = Readonly<{
  past: readonly string[];
  present: string;
  future: readonly string[];
  /** True while the last change came from the text field, so that typing is one undo step. */
  typing: boolean;
}>;

export const MAX_HISTORY = 200;

export function createHistory(present: string): History {
  return { past: [], present, future: [], typing: false };
}

export function record(history: History, next: string, { typed = false } = {}): History {
  if (next === history.present) return history;
  const past =
    typed && history.typing ? history.past : [...history.past, history.present].slice(-MAX_HISTORY);
  return { past, present: next, future: [], typing: typed };
}

export function undo(history: History): History {
  const previous = history.past.at(-1);
  if (previous === undefined) return history;
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
    typing: false,
  };
}

export function redo(history: History): History {
  const [next, ...future] = history.future;
  if (next === undefined) return history;
  return { past: [...history.past, history.present], present: next, future, typing: false };
}
