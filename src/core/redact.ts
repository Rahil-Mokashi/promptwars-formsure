/**
 * Redaction of Aadhaar numbers (12 digits) and Virtual IDs (VID, 16 digits) in text.
 *
 * Dependency-free on purpose so the offline eval harness (`eval/`) can import this exact file.
 * Both identifiers end in a Verhoeff check digit; the checksum is reported for every match, and can optionally be
 * required before redacting (`requireChecksum`) to cut false positives on other long numbers.
 *
 * Scope: this works on TEXT only. It cannot see inside a scanned image or a compressed PDF stream; see SECURITY.md.
 */

/** Verhoeff multiplication, permutation and inverse tables. */
const D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
] as const;
const P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
] as const;
const INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9] as const;

const at = (row: readonly number[] | undefined, i: number): number => row?.[i] ?? 0;

/** Digits of an ASCII digit string, last digit first. */
const reversedDigits = (digits: string): number[] => digits.split('').reverse().map(Number);

/** True when `digits` (ASCII digits only) passes the Verhoeff checksum. */
export function verhoeffValid(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;
  let c = 0;
  reversedDigits(digits).forEach((d, i) => {
    c = at(D[c], at(P[i % 8], d));
  });
  return c === 0;
}

/** The Verhoeff check digit to append to `payload` (ASCII digits) so that the result is valid. */
export function verhoeffCheckDigit(payload: string): number {
  let c = 0;
  reversedDigits(payload).forEach((d, i) => {
    c = at(D[c], at(P[(i + 1) % 8], d));
  });
  return INV[c] ?? 0;
}

/** What kind of identifier a match is. */
export type IdKind = 'aadhaar' | 'vid';

/** One identifier found in a text. */
export interface IdMatch {
  kind: IdKind;
  start: number;
  end: number;
  /** ASCII digits, separators removed. */
  digits: string;
  /** Whether the Verhoeff checksum (and, for Aadhaar, the "first digit is 2-9" rule) holds. */
  checksumValid: boolean;
}

/** Options for {@link redactText}. */
export interface RedactOptions {
  /** Redact only numbers whose checksum is valid. Default false: recall first, since OCR can corrupt a digit. */
  requireChecksum?: boolean;
}

const DEVANAGARI_ZERO = 0x0966;
const DIGIT = '[0-9\\u0966-\\u096F]';
const SEP = '[ \\-\\u00A0]?';
const group = `(${DIGIT}{4})`;
const VID_RE = new RegExp(`(?<!${DIGIT})${group}${SEP}${group}${SEP}${group}${SEP}${group}(?!${DIGIT})`, 'g');
const AADHAAR_RE = new RegExp(`(?<!${DIGIT})${group}${SEP}${group}${SEP}${group}(?!${DIGIT})`, 'g');

/** Devanagari digits to ASCII, so that `१२३४` is read like `1234`. */
const toAscii = (s: string): string =>
  s.replace(/[\u0966-\u096F]/g, (ch) => String(ch.charCodeAt(0) - DEVANAGARI_ZERO)).replace(/\D/g, '');

/** Finds every Aadhaar-like (12 digit) and VID-like (16 digit) number, with its position. */
export function findIdentifiers(text: string): IdMatch[] {
  const out: IdMatch[] = [];
  const scan = (re: RegExp, kind: IdKind): void => {
    for (const m of text.matchAll(re)) {
      const digits = toAscii(m[0]);
      const firstOk = kind === 'vid' || /^[2-9]/.test(digits);
      out.push({
        kind,
        start: m.index,
        end: m.index + m[0].length,
        digits,
        checksumValid: firstOk && verhoeffValid(digits),
      });
    }
  };
  scan(VID_RE, 'vid');
  const vids = out.slice();
  scan(AADHAAR_RE, 'aadhaar');
  // "1234 5678 9012 3456" is one VID, not an Aadhaar number followed by four stray digits.
  const kept = out.filter((m) => m.kind === 'vid' || !vids.some((v) => m.start < v.end && v.start < m.end));
  return kept.sort((a, b) => a.start - b.start);
}

/** `XXXX XXXX 1234` for an Aadhaar number, `XXXX XXXX XXXX 1234` for a VID. Only the last four digits survive. */
export function maskIdentifier(digits: string, kind: IdKind): string {
  const tail = digits.slice(-4);
  return kind === 'vid' ? `XXXX XXXX XXXX ${tail}` : `XXXX XXXX ${tail}`;
}

/** Result of {@link redactText}. */
export interface RedactResult {
  text: string;
  /** Number of identifiers replaced. */
  count: number;
  matches: IdMatch[];
}

/** Replaces every Aadhaar / VID in `text` with its masked form. */
export function redactText(text: string, options: RedactOptions = {}): RedactResult {
  const matches = findIdentifiers(text).filter((m) => !options.requireChecksum || m.checksumValid);
  let result = '';
  let cursor = 0;
  for (const m of matches) {
    result += text.slice(cursor, m.start) + maskIdentifier(m.digits, m.kind);
    cursor = m.end;
  }
  return { text: result + text.slice(cursor), count: matches.length, matches };
}
