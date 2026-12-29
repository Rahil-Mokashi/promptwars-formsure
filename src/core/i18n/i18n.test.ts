import { describe, expect, it } from 'vitest';
import { ALL_PACKS } from '../schema';
import type { Lang } from '../types';
import { SECTIONS, textIn } from '.';

const LANGS: readonly Lang[] = ['en', 'mr', 'hi'];

/** Every string of a section as `path: text`; functions are called with stand-in arguments. */
function flatten(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function')
    return flatten((value as (...a: unknown[]) => unknown)(...Array<number>(value.length).fill(2)), path);
  return Object.entries(value as Record<string, unknown>).flatMap(([key, v]) => flatten(v, `${path}.${key}`));
}

describe('interface text', () => {
  it('has the same keys in all three languages, and no empty value', () => {
    for (const [name, section] of Object.entries(SECTIONS)) {
      const en = flatten(section.en).map(([key]) => key);
      expect(en.length, name).toBeGreaterThan(0);
      for (const lang of LANGS) {
        const entries = flatten(section[lang]);
        expect(
          entries.map(([key]) => key),
          `${name} ${lang}`,
        ).toEqual(en);
        for (const [key, text] of entries) expect(text.trim(), `${name}${key} ${lang}`).not.toBe('');
      }
    }
  });

  it('Marathi and Hindi text is written in Devanagari, not left in English', () => {
    for (const lang of ['mr', 'hi'] as const)
      for (const [key, text] of flatten(textIn(lang))) expect(text, `${lang}${key}`).toMatch(/[\u0900-\u097F]/);
  });

  it('every rule of every pack has its label, titles, reason and fix in all three languages', () => {
    for (const rule of ALL_PACKS.flatMap((p) => p.rules))
      for (const trio of [rule.label, rule.issueTitle, rule.issueDoc, rule.why, rule.fix])
        for (const lang of LANGS) expect(trio[lang].trim(), rule.id).not.toBe('');
  });
});
