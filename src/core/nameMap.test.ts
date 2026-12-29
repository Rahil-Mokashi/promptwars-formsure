import { describe, expect, it } from 'vitest';
import { ALL_SLOTS, fixed, patchDoc, sample, shippedAudit, withoutDoc } from '../test/docs';
import { must } from '../test/must';
import { buildNameMap } from './nameMap';
import type { DocumentsBySlot, SlotId } from './types';
import { UnionFind } from './unionFind';

const map = (docs: DocumentsBySlot, form = sample.form) => buildNameMap(form, docs, ALL_SLOTS);
const named = (docs: DocumentsBySlot, slot: SlotId, english: string) =>
  patchDoc(docs, slot, { language: 'en', applicantName: { original: english, english } });

describe('UnionFind', () => {
  it('joins items into groups, also through a chain', () => {
    const sets = new UnionFind(['a', 'b', 'c', 'd']);
    sets.union('a', 'b');
    sets.union('c', 'b');
    expect(sets.find('a')).toBe(sets.find('c'));
    expect(sets.groups()).toEqual([['a', 'b', 'c'], ['d']]);
  });
});

describe('name map of the sample applicant', () => {
  it('finds exactly the marksheet, Arav to Aarav, and names its issuing office because it was read', () => {
    const result = map(sample.errorDocuments);
    expect(result.anchor).toBe('aadhaar');
    expect(result.columns).toEqual(['Aarav', 'Sunil', 'Patil']);
    expect(result.options).toHaveLength(1);
    expect(must(result.options[0]).corrections).toHaveLength(1);
    expect(must(result.options[0]).corrections[0]).toMatchObject({
      source: 'marksheet',
      from: 'Arav Sunil Patil',
      to: 'Aarav Sunil Patil',
      issuedBy: 'Fictional University',
    });
  });
  it('has nothing to correct once the documents are fixed', () => {
    const result = map(fixed);
    expect(result.groups).toHaveLength(1);
    expect(must(result.options[0]).corrections).toEqual([]);
  });
  it('keeps the Devanagari beside its transliteration', () => {
    expect(map(fixed).entries.find((e) => e.source === 'income_certificate')).toMatchObject({
      original: 'आरव सुनील पाटील',
      transliterated: true,
      verdict: 'match',
    });
  });
});

describe('name map: grouping', () => {
  it('a Devanagari name that fits two spellings never joins them together', () => {
    const groups = map(sample.errorDocuments).groups;
    expect(groups).toHaveLength(2);
    expect(groups.find((g) => g.includes('income_certificate'))).toContain('aadhaar');
    expect(groups).toContainEqual(['marksheet']);
  });
  it('lists every wrong document at once, not only the first', () => {
    let docs = named(sample.errorDocuments, 'bank_passbook', 'Aarav Sunil Patel');
    docs = named(docs, 'domicile', 'Aarav Patil');
    expect(must(map(docs).options[0]).corrections.map((c) => c.source)).toEqual([
      'domicile',
      'marksheet',
      'bank_passbook',
    ]);
  });
  it('leaves initials and a swapped order to a person', () => {
    const docs = named(named(fixed, 'marksheet', 'A. S. Patil'), 'bonafide', 'Patil Aarav Sunil');
    const result = map(docs);
    expect(must(result.options[0]).corrections).toEqual([]);
    expect(result.entries.filter((e) => e.verdict === 'review').map((e) => e.source)).toEqual([
      'bonafide',
      'marksheet',
    ]);
    expect(result.groups.length).toBe(3);
  });
});

describe('name map: the Aadhaar as reference', () => {
  it('when the Aadhaar is the odd one out, says so and offers both ways with their corrections', () => {
    const result = map(named(fixed, 'aadhaar', 'Arav Sunil Patil'));
    expect(result.aadhaarIsOdd).toBe(true);
    const [likeAadhaar, likeOthers] = result.options;
    expect(likeAadhaar).toMatchObject({ target: 'aadhaar', spelling: 'Arav Sunil Patil' });
    expect(must(likeAadhaar).corrections.map((c) => c.source)).toContain('form');
    expect(likeOthers).toMatchObject({ target: 'majority', spelling: 'Aarav Sunil Patil' });
    expect(must(likeOthers).corrections.map((c) => c.source)).toEqual(['aadhaar']);
    expect(must(likeOthers).corrections.length).toBeLessThan(must(likeAadhaar).corrections.length);
  });
  it('uses the form when the Aadhaar name could not be read', () => {
    const result = map(patchDoc(sample.errorDocuments, 'aadhaar', { legible: false }));
    expect(result.anchor).toBe('form');
    expect(result.aadhaarIsOdd).toBe(false);
    expect(must(result.options[0]).corrections.map((c) => c.source)).toEqual(['marksheet']);
  });
  it('an Aadhaar read only in Marathi still catches two different English spellings', () => {
    const docs = patchDoc(sample.errorDocuments, 'aadhaar', {
      language: 'mr',
      applicantName: { original: 'आरव सुनील पाटील', english: 'Arav Suneel Patil' },
    });
    expect(must(map(docs).options[0]).corrections.map((c) => c.source)).toEqual(['marksheet']);
  });
});

describe('name map: names that could not be read', () => {
  it('are left out of the comparison and listed as such, apart from missing files', () => {
    const docs = withoutDoc(
      patchDoc(patchDoc(fixed, 'marksheet', { applicantName: null }), 'domicile', { legible: false }),
      'bonafide',
    );
    const result = map(docs);
    expect(result.unreadable).toEqual(['domicile', 'marksheet']);
    expect(result.absent).toEqual(['bonafide']);
    expect(result.entries.map((e) => e.source)).not.toContain('marksheet');
  });
});

it('building the map changes no document and no rule outcome', () => {
  const before = JSON.stringify([sample.errorDocuments, shippedAudit(sample.errorDocuments)]);
  map(sample.errorDocuments);
  expect(JSON.stringify([sample.errorDocuments, shippedAudit(sample.errorDocuments)])).toBe(before);
});
