import { SOURCE_KIND_LABEL } from './copy';
import { ruleMode, type Pack, type Rule } from './schema';

/** A test that covers a rule: the file under `src/` and a distinctive part of the test's title. */
interface RuleTest {
  file: string;
  title: string;
}

/** Hand-written register text for one rule. Everything else in RULES.md comes from the pack file. */
export interface RuleDoc {
  description: string;
  tests: readonly RuleTest[];
}

/** Descriptions and covering tests per rule id. */
export const RULE_DOCS: Readonly<Record<string, RuleDoc>> = {
  'required-documents': {
    description: 'Every required slot holds a file.',
    tests: [{ file: 'core/engine.test.ts', title: 'names every missing document' }],
  },
  'right-document': {
    description: 'Each file is legible and is the kind of document its slot accepts.',
    tests: [
      { file: 'core/engine.test.ts', title: 'fails on the wrong kind of document in a slot' },
      { file: 'core/engine.test.ts', title: 'needs review when nothing could be recognised in a file' },
    ],
  },
  'income-financial-year': {
    description:
      'The income certificate was issued in the current Indian financial year (1 April to 31 March, IST). For an application year after the evidence year, an earlier certificate gets neutral advice to confirm with the college.',
    tests: [
      { file: 'core/engine.test.ts', title: 'certificate issued 31 March fails on 1 April, passes on 31 March' },
      { file: 'core/engine.test.ts', title: 'uses India time: 20:00 UTC on 31 March is already 1 April in IST' },
      { file: 'core/engine.test.ts', title: '2026-27 Renewal: neutral advice to confirm with the college' },
    ],
  },
  'income-ncl': {
    description:
      'For OBC, SBC and VJNT applicants the income certificate slot holds the income certificate and the non-creamy-layer certificate in one PDF.',
    tests: [
      { file: 'core/engine.test.ts', title: 'is not evaluated for a category outside OBC / SBC / VJNT' },
      {
        file: 'core/engine.test.ts',
        title: 'says there is no matching certificate when nothing was recognised in the file',
      },
    ],
  },
  'name-match': {
    description:
      'The applicant name matches the form on all seven documents (English exactly after normalisation, Devanagari through a phonetic key; order swaps and initials need review).',
    tests: [
      { file: 'core/nameMatch.test.ts', title: 'an unreadable name on ANY of the seven documents needs review' },
      {
        file: 'core/nameMatch.test.ts',
        title: 'a Devanagari document passes on the phonetic key of its transliteration',
      },
    ],
  },
  'dob-match': {
    description: 'The date of birth on the form matches the Aadhaar.',
    tests: [{ file: 'core/engine.test.ts', title: 'fails on a different date of birth or category' }],
  },
  'category-match': {
    description: 'The category on the form matches the caste certificate.',
    tests: [{ file: 'core/engine.test.ts', title: 'fails on a different date of birth or category' }],
  },
  'income-limit': {
    description: 'Annual family income is within the scheme limit.',
    tests: [
      { file: 'core/engine.test.ts', title: 'passes at the maximum, fails above it, needs review when unreadable' },
      { file: 'core/engine.test.ts', title: 'a conflicting rule is not evaluated even when its data would fail it' },
    ],
  },
};

const cell = (text: string): string => text.replace(/\|/g, '\\|').replace(/\n/g, ' ');

const INTRO: readonly string[] = [
  '# Rules register',
  '',
  'Generated from the scheme packs in `src/core/schemes/`. Do not edit by hand: run `npm run rules:register`. A test fails if this file is out of date.',
  '',
  '## How rules are trusted',
  '',
  '- **Source kinds:** `official` (a government page), `college-notice` (a notice published by a college) and `secondary` (guides and news).',
  '- **Status:** `verified` (backed by an official source or a college notice), `pending` (no source strong enough yet) and `conflicting` (sources disagree).',
  '- **Scored:** a `verified` rule with at least one `official` or `college-notice` source. Only these change the readiness score.',
  '- **Advisory:** a `pending` rule, or a `conflicting` rule whose sources disagree on details. It runs and its result is shown as a warning to check by hand, but it never changes the score.',
  '- **Skipped:** a `conflicting` limit, such as a maximum income. It is not run, because the limit itself is unknown.',
  '- **Evidence year:** each quote comes from the academic year named for its pack. Whether the same rule holds for another year is not verified, and the app says so when the application is for a later year.',
  '- **Reported, not confirmed:** something FormSure has been told about but has not checked in the original text. It is never quoted and never decides a result; it only makes the advice more careful.',
  '- Quotes are verbatim from the sources, read on the "last checked" date. The college-notice PDFs were read as text with `pdftotext`; the official page and the guides were read through a web fetch tool, so re-check a quote against the live page before relying on it.',
];

/** One row of a pack's summary table. */
function summaryRow(rule: Rule, pack: Pack): string {
  const doc = RULE_DOCS[rule.id];
  const tests = (doc?.tests ?? []).map((t) => `\`${t.file}\` “${t.title}”`).join('<br>');
  return `| \`${rule.id}\` | ${cell(doc?.description ?? rule.label.en)} | ${ruleMode(rule)} | ${rule.status} | [${cell(rule.source.label)}](${rule.source.url}) (${rule.source.kind}) | ${pack.academicYear} | ${rule.version} | ${rule.lastChecked} | ${cell(tests)} |`;
}

/** The evidence of one rule, with anything reported but not confirmed listed apart from it. */
function evidenceSection(rule: Rule): string[] {
  const reports = rule.unconfirmed ?? [];
  return [
    `#### \`${rule.id}\`: ${rule.label.en}`,
    '',
    `Status: **${rule.status}**, ${ruleMode(rule)}. Last checked ${rule.lastChecked}.`,
    '',
    ...rule.evidence.map((e) => `- **${SOURCE_KIND_LABEL[e.kind]}**, [${e.label}](${e.url}): “${e.quote}”`),
    ...(reports.length > 0 ? ['', 'Reported, not confirmed:', ''] : []),
    ...reports.map((r) => `- ${r.claim} [${r.label}](${r.url}). ${r.note} Recorded ${r.recorded}.`),
    '',
  ];
}

/** Everything about one pack. */
const packSection = (pack: Pack): string[] => [
  `## ${pack.name}`,
  '',
  `Pack file \`src/core/schemes/${pack.id}.${pack.academicYear}.json\`, version ${pack.version}, evidence from academic year ${pack.academicYear}.`,
  '',
  '### Summary',
  '',
  '| Rule id | Description | Treatment | Status | Source (kind) | Evidence year | Version | Last checked | Tests |',
  '|---|---|---|---|---|---|---|---|---|',
  ...pack.rules.map((rule) => summaryRow(rule, pack)),
  '',
  '### Evidence',
  '',
  ...pack.rules.flatMap(evidenceSection),
];

/**
 * Renders RULES.md from the scheme packs, so every quote, URL, status and date in the register is the one the engine
 * uses. `npm run rules:register` rewrites the file; a test fails if it is out of date.
 */
export const renderRegister = (packs: readonly Pack[]): string =>
  `${[...INTRO, '', ...packs.flatMap(packSection)].join('\n').trimEnd()}\n`;
