import { afterEach, describe, expect, it, vi } from 'vitest';
import { align, distance, letters } from './align';
import { compareLetters, compareParts } from './nameParts';

const kinds = (a: string, b: string) => align(letters(a), letters(b)).map((s) => s.kind);

afterEach(() => vi.unstubAllGlobals());

describe('align: cheapest edits between two sequences', () => {
  it('finds an insert, a delete and a substitution', () => {
    expect(kinds('Aarav', 'Aarav').every((k) => k === 'same')).toBe(true);
    expect(kinds('patl', 'patil')).toEqual(['same', 'same', 'same', 'insert', 'same']);
    expect(kinds('patiil', 'patil').filter((k) => k !== 'same')).toEqual(['delete']);
    expect(kinds('patel', 'patil')).toEqual(['same', 'same', 'same', 'change', 'same']);
  });
  it('handles empty input on either side', () => {
    expect(align([], [])).toEqual([]);
    expect(kinds('', 'ab')).toEqual(['insert', 'insert']);
    expect(kinds('ab', '')).toEqual(['delete', 'delete']);
  });
  it('the edits rebuild the target, and their number is the edit distance', () => {
    for (const [a, b, d] of [
      ['kitten', 'sitting', 3],
      ['sunil', 'suneel', 2],
      ['', 'x', 1],
    ] as const) {
      const steps = align(letters(a), letters(b));
      expect(steps.map((s) => s.to ?? '').join('')).toBe(b);
      expect(steps.map((s) => s.from ?? '').join('')).toBe(a);
      expect(distance(letters(a), letters(b))).toBe(d);
    }
  });
  it('treats a Devanagari letter and its vowel sign as one letter, with or without Intl.Segmenter', () => {
    expect(letters('पाटील')).toEqual(['पा', 'टी', 'ल']);
    expect(kinds('पाटिल', 'पाटील')).toEqual(['same', 'change', 'same']);
    vi.stubGlobal('Intl', { ...Intl, Segmenter: undefined });
    expect(letters('पाटील')).toEqual(['पा', 'टी', 'ल']);
  });
});

describe('compareLetters and compareParts', () => {
  it('marks the missing letter and keeps the original capitals', () => {
    const marked = compareLetters('Arav', 'Aarav');
    expect(marked.filter((l) => l.kind === 'missing')).toHaveLength(1);
    expect(
      marked
        .filter((l) => l.kind !== 'missing')
        .map((l) => l.text)
        .join(''),
    ).toBe('Arav');
  });
  it('lines up a missing middle name as a gap, not as two changes', () => {
    expect(compareParts('Aarav Patil', 'Aarav Sunil Patil', false).cells.map((c) => c.kind)).toEqual([
      'same',
      'missing',
      'same',
    ]);
  });
  it('sets aside a part the reference name does not have', () => {
    expect(compareParts('Aarav Sunil Kumar Patil', 'Aarav Sunil Patil', false)).toMatchObject({ extra: ['Kumar'] });
  });
  it('puts swapped parts back in order and recognises initials', () => {
    expect(compareParts('Patil Aarav Sunil', 'Aarav Sunil Patil', false).cells.every((c) => c.kind === 'same')).toBe(
      true,
    );
    expect(compareParts('Aarav S. Patil', 'Aarav Sunil Patil', false).cells.map((c) => c.kind)).toEqual([
      'same',
      'initial',
      'same',
    ]);
  });
  it('compares transliterations by sound', () => {
    expect(compareParts('Arav Suneel Patil', 'Aarav Sunil Patil', true).cells.every((c) => c.kind === 'same')).toBe(
      true,
    );
  });
});
