/** One step of turning `from` into `to`: keep, change, delete (only in `from`) or insert (only in `to`). */
export type Step<T> =
  | { kind: 'same' | 'change'; from: T; to: T }
  | { kind: 'delete'; from: T; to: null }
  | { kind: 'insert'; from: null; to: T };

/** What each step costs. The cheapest total wins. */
interface Costs<T> {
  /** 0 when the two are equal. */
  change: (from: T, to: T) => number;
  /** Cost of one insert or delete. */
  gap: number;
}

const unitCosts = <T>(): Costs<T> => ({ change: (a, b) => (a === b ? 0 : 1), gap: 1 });

/** The cheapest way to reach a point of the table: its total cost, its last step and the point before that step. */
interface Cell<T> {
  cost: number;
  step: Step<T> | null;
  before: Cell<T> | null;
}

/** Extends `before` by one step. */
const extend = <T>(before: Cell<T>, step: Step<T>, cost: number): Cell<T> => ({
  cost: before.cost + cost,
  step,
  before,
});

/** The cheapest cell; the first one wins a tie. Gaps come first, so Arav against Aarav reads A-(a)-r-a-v. */
const cheapest = <T>(...cells: Cell<T>[]): Cell<T> => cells.reduce((best, c) => (c.cost < best.cost ? c : best));

/**
 * Edit-distance (Levenshtein) alignment: the cheapest steps that turn `from` into `to`, in order.
 * Dynamic programming, row by row; time and memory are proportional to `from.length × to.length`, tiny for names.
 */
export function align<T>(from: readonly T[], to: readonly T[], costs: Costs<T> = unitCosts<T>()): Step<T>[] {
  const { change, gap } = costs;
  let last: Cell<T> = { cost: 0, step: null, before: null };
  let row: Cell<T>[] = [last];
  for (const b of to) {
    last = extend<T>(last, { kind: 'insert', from: null, to: b }, gap);
    row.push(last);
  }
  for (const a of from) {
    let diagonal = row[0] ?? last;
    let left = extend<T>(diagonal, { kind: 'delete', from: a, to: null }, gap);
    const next = [left];
    to.forEach((b, j) => {
      const above = row[j + 1] ?? left;
      const cost = change(a, b);
      left = cheapest(
        extend<T>(left, { kind: 'insert', from: null, to: b }, gap),
        extend<T>(above, { kind: 'delete', from: a, to: null }, gap),
        extend<T>(diagonal, { kind: cost === 0 ? 'same' : 'change', from: a, to: b }, cost),
      );
      next.push(left);
      diagonal = above;
    });
    row = next;
    last = left;
  }
  const steps: Step<T>[] = [];
  for (let cell: Cell<T> | null = last; cell?.step; cell = cell.before) steps.push(cell.step);
  return steps.reverse();
}

/** Number of single-letter edits between two lists of letters. */
export const distance = (from: readonly string[], to: readonly string[]): number =>
  align(from, to).filter((step) => step.kind !== 'same').length;

/**
 * Splits text into letters as a reader sees them, so a Devanagari consonant stays with its vowel sign (`पा` is one).
 * Browsers without `Intl.Segmenter` fall back to a base character plus the combining marks after it.
 */
export function letters(text: string): string[] {
  const normal = text.normalize('NFC');
  if (typeof Intl.Segmenter === 'function')
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(normal), (s) => s.segment);
  return normal.match(/\P{M}\p{M}*/gu) ?? [];
}
