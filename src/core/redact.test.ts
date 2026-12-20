import { describe, expect, it } from 'vitest';
import { findIdentifiers, maskIdentifier, redactText, verhoeffCheckDigit, verhoeffValid } from './redact';

/** Synthetic only: a valid Aadhaar-shaped number is 11 digits (first 2-9) plus the Verhoeff check digit. */
const synthAadhaar = (seed: number): string => {
  const payload = `${2 + (seed % 8)}${String(seed * 7919 + 12345678901).slice(0, 10)}`;
  return `${payload}${verhoeffCheckDigit(payload)}`;
};
const synthVid = (seed: number): string => {
  const payload = `${1000000000 + seed * 104729}`.padEnd(15, '3');
  return `${payload}${verhoeffCheckDigit(payload)}`;
};
const spaced = (d: string): string => d.replace(/(\d{4})(?=\d)/g, '$1 ');
const bump = (d: string): string => d.slice(0, -1) + String((Number(d.slice(-1)) + 1) % 10);

describe('verhoeff', () => {
  it('matches the published reference vector (236 -> check digit 3)', () => {
    expect(verhoeffCheckDigit('236')).toBe(3);
    expect(verhoeffValid('2363')).toBe(true);
    expect(verhoeffValid('2364')).toBe(false);
  });
  it('accepts generated numbers and rejects every single-digit change', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const n = synthAadhaar(seed);
      expect(n).toHaveLength(12);
      expect(verhoeffValid(n)).toBe(true);
      for (let i = 0; i < n.length; i++) {
        const changed = n.slice(0, i) + String((Number(n[i]) + 1) % 10) + n.slice(i + 1);
        expect(verhoeffValid(changed)).toBe(false);
      }
    }
  });
  it('rejects non-digit input', () => {
    expect(verhoeffValid('')).toBe(false);
    expect(verhoeffValid('12a4')).toBe(false);
  });
});

describe('findIdentifiers', () => {
  it('flags checksum validity for 12-digit numbers', () => {
    const good = synthAadhaar(3);
    const [a, b] = findIdentifiers(`${spaced(good)} / ${spaced(bump(good))}`);
    expect(a).toMatchObject({ kind: 'aadhaar', digits: good, checksumValid: true });
    expect(b).toMatchObject({ kind: 'aadhaar', checksumValid: false });
  });
  it('treats a number starting with 0 or 1 as not a valid Aadhaar', () => {
    const payload = '12345678901';
    const n = `${payload}${verhoeffCheckDigit(payload)}`;
    expect(findIdentifiers(n)[0]?.checksumValid).toBe(false);
  });
  it('recognises a 16-digit VID as one match, not an Aadhaar plus stray digits', () => {
    const vid = synthVid(2);
    const found = findIdentifiers(`VID: ${spaced(vid)}`);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ kind: 'vid', digits: vid, checksumValid: true });
  });
  it('ignores 11, 13 and 15 digit runs', () => {
    expect(findIdentifiers('12345678901 1234567890123 123456789012345')).toHaveLength(0);
  });
  it('reads Devanagari digits', () => {
    const n = synthAadhaar(5);
    const dev = spaced(n)
      .split('')
      .map((c) => (/\d/.test(c) ? String.fromCharCode(0x0966 + Number(c)) : c))
      .join('');
    expect(findIdentifiers(dev)[0]).toMatchObject({ digits: n, checksumValid: true });
  });
});

describe('redactText', () => {
  it('masks valid and invalid 12-digit numbers by default, keeping only the last four', () => {
    const good = synthAadhaar(4);
    const bad = bump(synthAadhaar(9));
    const out = redactText(`UID ${spaced(good)}; other ${bad}`);
    expect(out.count).toBe(2);
    expect(out.text).toBe(`UID XXXX XXXX ${good.slice(-4)}; other XXXX XXXX ${bad.slice(-4)}`);
    expect(out.text).not.toContain(good.slice(0, 8));
  });
  it('masks a VID down to its last four digits', () => {
    const vid = synthVid(7);
    expect(redactText(`VID ${vid}`).text).toBe(`VID XXXX XXXX XXXX ${vid.slice(-4)}`);
  });
  it('with requireChecksum, leaves a checksum-invalid number alone', () => {
    const good = synthAadhaar(11);
    const bad = bump(good);
    const out = redactText(`${good} and ${bad}`, { requireChecksum: true });
    expect(out.count).toBe(1);
    expect(out.text).toContain(bad);
    expect(out.text).not.toContain(good);
  });
  it('leaves ordinary text and short numbers untouched', () => {
    const s = 'Income Rs 240000, roll 12345, dated 2025-01-31';
    expect(redactText(s)).toMatchObject({ text: s, count: 0 });
  });
  it('is idempotent', () => {
    const once = redactText(`${synthAadhaar(2)} ${synthVid(3)}`).text;
    expect(redactText(once).text).toBe(once);
  });
});

describe('maskIdentifier', () => {
  it('shows only the last four digits', () => {
    expect(maskIdentifier('234567890123', 'aadhaar')).toBe('XXXX XXXX 0123');
    expect(maskIdentifier('2345678901234567', 'vid')).toBe('XXXX XXXX XXXX 4567');
  });
});
