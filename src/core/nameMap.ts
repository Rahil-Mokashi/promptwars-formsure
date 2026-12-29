import { compareNames, nameParts, type NameVerdict } from './nameMatch';
import { compareParts, type PartComparison } from './nameParts';
import type { ApplicationForm, DocumentsBySlot, ExtractedDocument, SlotId } from './types';
import { UnionFind } from './unionFind';

/** Where a name was read: the form or one of the documents. */
export type NameSource = 'form' | SlotId;

/** A value on a document and whether it agrees with the form. */
interface FieldCell {
  value: string;
  agrees: boolean;
}

/** One name that could be read. */
export interface NameEntry {
  source: NameSource;
  /** As printed, for example in Devanagari. */
  original: string;
  /** In Latin letters. */
  english: string;
  /** The Latin spelling is a transliteration, so it is compared by a phonetic key. */
  transliterated: boolean;
  /** `match`, `mismatch`, or `review` (initials or another order: a person decides) against the reference name. */
  verdict: NameVerdict;
  comparison: PartComparison;
  dateOfBirth: FieldCell | null;
  category: FieldCell | null;
}

/** One document to correct, with what is on it now and what it should say. */
export interface Correction {
  source: NameSource;
  from: string;
  to: string;
  comparison: PartComparison;
  /** The office printed on the document, if one was read. Never guessed. */
  issuedBy: string | null;
}

/** One way to make every name agree. */
export interface RepairOption {
  target: 'aadhaar' | 'form' | 'majority';
  /** The spelling everything should have. */
  spelling: string;
  corrections: Correction[];
}

/** Every spelling of the applicant's name in one place, and the fewest corrections that make them agree. */
export interface NameMap {
  /** The parts of the reference name: the table's columns. */
  columns: string[];
  /** Where the reference name comes from: the Aadhaar when its name could be read, else the form. */
  anchor: 'aadhaar' | 'form';
  entries: NameEntry[];
  /** Slots with a file whose name could not be read, and slots without a file. Never counted as a match. */
  unreadable: SlotId[];
  absent: SlotId[];
  /** Sources that share one spelling. */
  groups: NameSource[][];
  /** More sources agree on another spelling than on the Aadhaar's. */
  aadhaarIsOdd: boolean;
  /** The first option is the recommended one. */
  options: RepairOption[];
}

interface ReadName {
  source: NameSource;
  original: string;
  english: string;
  transliterated: boolean;
  doc: ExtractedDocument | null;
}

/** The verdict between two names; a phonetic key is used as soon as one of them is a transliteration. */
const verdictOf = (a: ReadName, b: ReadName): NameVerdict =>
  compareNames(a.english, b.english, a.transliterated || b.transliterated);

/** Every document name that could be read. */
function readDocuments(docs: DocumentsBySlot, slots: readonly SlotId[]): ReadName[] {
  const names: ReadName[] = [];
  for (const slot of slots) {
    const doc = docs[slot];
    if (!doc?.legible || !doc.applicantName || nameParts(doc.applicantName.english).length === 0) continue;
    names.push({ source: slot, ...doc.applicantName, transliterated: doc.language !== 'en', doc });
  }
  return names;
}

/**
 * Groups names with the same spelling. Names in Latin letters are joined only when they match exactly. A transliterated
 * name joins one of those groups by its phonetic key but never bridges two of them: आरव fits both Aarav and Arav, and
 * that must not make Aarav and Arav the same.
 */
function groupNames(names: readonly ReadName[], preferred: ReadName): NameSource[][] {
  const sets = new UnionFind(names.map((n) => n.source));
  const latin = names.filter((n) => !n.transliterated);
  latin.forEach((a, i) => {
    for (const b of latin.slice(i + 1)) if (verdictOf(a, b) === 'match') sets.union(a.source, b.source);
  });
  const settled = [...latin];
  for (const name of names.filter((n) => n.transliterated)) {
    const fits = settled.filter((other) => verdictOf(name, other) === 'match');
    const home = fits.find((other) => sets.find(other.source) === sets.find(preferred.source)) ?? fits[0];
    if (home) sets.union(home.source, name.source);
    settled.push(name);
  }
  return sets.groups();
}

/** The name everything is compared with: the Aadhaar's, in the form's spelling when the Aadhaar is a transliteration. */
function referenceOf(names: readonly ReadName[], form: ReadName): { anchor: 'aadhaar' | 'form'; name: ReadName } {
  const aadhaar = names.find((n) => n.source === 'aadhaar');
  if (!aadhaar) return { anchor: 'form', name: form };
  const formSpelling = aadhaar.transliterated && verdictOf(aadhaar, form) === 'match';
  return { anchor: 'aadhaar', name: formSpelling ? form : aadhaar };
}

/** What has to change for every name to read like `target`. Initials and swapped order are left to a person. */
function optionFor(target: RepairOption['target'], reference: ReadName, names: readonly ReadName[]): RepairOption {
  const corrections = names
    .filter((n) => verdictOf(n, reference) === 'mismatch')
    .map((n) => ({
      source: n.source,
      from: n.english,
      to: reference.english,
      comparison: compareParts(n.english, reference.english, n.transliterated || reference.transliterated),
      issuedBy: n.doc?.issuingAuthority ?? null,
    }));
  return { target, spelling: reference.english, corrections };
}

const field = (value: string | null | undefined, onForm: string): FieldCell | null =>
  value ? { value, agrees: value.trim().toUpperCase() === onForm.trim().toUpperCase() } : null;

/**
 * Builds the name map and the repair plan from the form and the documents. It explains the report; it never changes a
 * rule's outcome or the readiness score.
 */
export function buildNameMap(form: ApplicationForm, docs: DocumentsBySlot, slots: readonly SlotId[]): NameMap {
  const typed = form.fullName;
  const formName: ReadName = { source: 'form', original: typed, english: typed, transliterated: false, doc: null };
  const names = [formName, ...readDocuments(docs, slots)];
  const { anchor, name: reference } = referenceOf(names, formName);
  const groups = groupNames(names, reference);
  const largest = groups.reduce((a, b) => (b.length > a.length ? b : a));
  const aadhaarGroup = groups.find((g) => g.includes('aadhaar'));
  const primary = optionFor(anchor, reference, names);
  const outvoted = aadhaarGroup !== undefined && largest.length > aadhaarGroup.length;
  const aadhaarIsOdd = outvoted && primary.corrections.length > 0; // initials alone are left to a person
  const majority = names.find((n) => largest.includes(n.source) && !n.transliterated) ?? formName;

  const read = new Set(names.map((n) => n.source));
  return {
    columns: nameParts(reference.english),
    anchor,
    entries: names.map((n) => ({
      source: n.source,
      original: n.original,
      english: n.english,
      transliterated: n.transliterated,
      verdict: verdictOf(n, reference),
      comparison: compareParts(n.english, reference.english, n.transliterated || reference.transliterated),
      dateOfBirth: field(n.doc ? n.doc.dateOfBirth : form.dateOfBirth, form.dateOfBirth),
      category: field(n.doc ? n.doc.category : form.category, form.category),
    })),
    unreadable: slots.filter((s) => docs[s] && !read.has(s)),
    absent: slots.filter((s) => !docs[s]),
    groups,
    aadhaarIsOdd,
    options: [optionFor(anchor, reference, names), ...(aadhaarIsOdd ? [optionFor('majority', majority, names)] : [])],
  };
}
