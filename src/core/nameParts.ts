import { align, distance, letters } from './align';
import { nameParts } from './nameMatch';
import { phonetic } from './names';

/** One letter of a name part as shown: the same, wrong or extra on the document, or missing from it. */
export interface Letter {
  text: string;
  kind: 'same' | 'wrong' | 'missing';
}

/** How one part of the name on a document compares with the same part of the reference name. */
export interface PartCell {
  kind: 'same' | 'initial' | 'changed' | 'missing';
  /** The part as written on the document; empty when it is missing. */
  found: string;
  expected: string;
  /** Letter by letter, for a changed part. */
  letters: Letter[];
}

/** A whole name compared part by part with the reference name. */
export interface PartComparison {
  /** One cell per part of the reference name. */
  cells: PartCell[];
  /** Parts on the document that the reference name does not have. */
  extra: string[];
}

/** An insert or delete of a whole part costs a little more than half a change, so a missing middle name stays a gap. */
const PART_GAP = 0.6;

/** The letters of `found`, marked against `expected`. Case is ignored when comparing and kept when showing. */
export function compareLetters(found: string, expected: string): Letter[] {
  const from = letters(found);
  const shown = letters(expected);
  const steps = align(
    from.map((l) => l.toLowerCase()),
    shown.map((l) => l.toLowerCase()),
  );
  let i = 0;
  let j = 0;
  return steps.map((step): Letter => {
    if (step.kind === 'insert') return { text: shown[j++] ?? '', kind: 'missing' };
    if (step.kind !== 'delete') j++;
    return { text: from[i++] ?? '', kind: step.kind === 'same' ? 'same' : 'wrong' };
  });
}

/** Moves the parts of `found` into the order of `expected` when both have exactly the same parts. */
function inOrder(found: string[], expected: string[], key: (part: string) => string): string[] {
  const left = [...found];
  const ordered = expected.map((part) => {
    const at = left.findIndex((f) => key(f) === key(part));
    return at >= 0 ? left.splice(at, 1)[0] : undefined;
  });
  return left.length === 0 && ordered.every((p) => p !== undefined) ? ordered : found;
}

const isInitial = (a: string, b: string): boolean =>
  a !== b && ((a.length === 1 && b.startsWith(a)) || (b.length === 1 && a.startsWith(b)));

/**
 * Lines the parts of a document's name up with the reference name.
 * @param byKey compare phonetic keys (for the transliteration of a Devanagari name)
 */
export function compareParts(documentName: string, reference: string, byKey: boolean): PartComparison {
  const key = (part: string): string => (byKey ? phonetic(part) : part.toLowerCase());
  const expected = nameParts(reference);
  const found = inOrder(nameParts(documentName), expected, key);
  const cost = (a: string, b: string): number => {
    if (key(a) === key(b)) return 0;
    if (isInitial(key(a), key(b))) return PART_GAP / 2;
    return distance(letters(key(a)), letters(key(b))) / Math.max(letters(a).length, letters(b).length);
  };

  const cells: PartCell[] = [];
  const extra: string[] = [];
  for (const step of align(found, expected, { change: cost, gap: PART_GAP })) {
    if (step.kind === 'delete') extra.push(step.from);
    else if (step.kind === 'insert') cells.push({ kind: 'missing', found: '', expected: step.to, letters: [] });
    else if (step.kind === 'same') cells.push({ kind: 'same', found: step.from, expected: step.to, letters: [] });
    else if (isInitial(key(step.from), key(step.to)))
      cells.push({ kind: 'initial', found: step.from, expected: step.to, letters: [] });
    else
      cells.push({
        kind: 'changed',
        found: step.from,
        expected: step.to,
        letters: compareLetters(step.from, step.to),
      });
  }
  return { cells, extra };
}
