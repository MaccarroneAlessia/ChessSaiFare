import { describe, expect, it } from 'vitest';
import { MAX_HISTORY, createHistory, record, redo, undo } from './history';

describe('history', () => {
  it('goes back and forward', () => {
    const history = record(record(createHistory('a'), 'b'), 'c');
    expect(undo(history).present).toBe('b');
    expect(redo(undo(history)).present).toBe('c');
  });

  it('does nothing at both ends', () => {
    const history = createHistory('a');
    expect(undo(history)).toBe(history);
    expect(redo(history)).toBe(history);
  });

  it('forgets the redo steps after a new change', () => {
    const history = record(undo(record(createHistory('a'), 'b')), 'c');
    expect(redo(history).present).toBe('c');
  });

  it('ignores a change to the same position', () => {
    const history = createHistory('a');
    expect(record(history, 'a')).toBe(history);
  });

  it('treats consecutive typed changes as one step', () => {
    let history = record(createHistory('a'), 'b', { typed: true });
    history = record(history, 'c', { typed: true });
    expect(undo(history).present).toBe('a');
  });

  it('keeps a bounded number of steps', () => {
    let history = createHistory('start');
    for (let i = 0; i <= MAX_HISTORY; i++) history = record(history, String(i));
    expect(history.past).toHaveLength(MAX_HISTORY);
  });
});
