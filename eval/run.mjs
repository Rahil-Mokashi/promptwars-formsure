// Offline harness: generate synthetic documents -> redact -> mock-extract -> score. No network, no API key.
// What it measures: (1) how well Aadhaar/VID redaction works on synthetic text, (2) field-level scores of the MOCK
// extractor. It does NOT measure Gemini. See eval/README.md.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { redactText } from '../src/core/redact.ts';
import { DOC_COUNT, generateDataset, SEED } from './generate.mjs';
import { FIELDS, newCounts, score, summarise } from './metrics.mjs';
import { mockExtract } from './mock-extractor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const docs = generateDataset();
const datasetPath = join(here, 'data', 'dataset.json');
const serialised = `${JSON.stringify({ seed: SEED, synthetic: true, count: docs.length, docs }, null, 1)}\n`;
const writeMode = process.argv.includes('--write-dataset');
if (writeMode) {
  mkdirSync(dirname(datasetPath), { recursive: true });
  writeFileSync(datasetPath, serialised);
}
let committed = null;
try {
  committed = readFileSync(datasetPath, 'utf8');
} catch {
  /* no dataset file yet */
}

const MODES = { default: {}, requireChecksum: { requireChecksum: true } };
const redaction = {};
for (const [mode, opts] of Object.entries(MODES)) {
  let ids = 0,
    leaked = 0,
    leakedLetterNoise = 0,
    decoys = 0,
    overRedacted = 0;
  const byKind = { aadhaar: { n: 0, leaked: 0 }, vid: { n: 0, leaked: 0 } };
  for (const d of docs) {
    const out = redactText(d.text, opts).text;
    for (const id of d.identifiers) {
      ids++;
      byKind[id.kind].n++;
      if (out.includes(id.rendered)) {
        leaked++;
        byKind[id.kind].leaked++;
        if (id.letterNoise) leakedLetterNoise++;
      }
    }
    for (const x of d.decoys) {
      decoys++;
      if (!out.includes(x.rendered)) overRedacted++;
    }
  }
  redaction[mode] = {
    identifiers: ids,
    leaked,
    leakedFromLetterNoise: leakedLetterNoise,
    redactionRecall: (ids - leaked) / ids,
    redactionRecallExcludingLetterNoise:
      (ids - leaked) / (ids - docs.flatMap((d) => d.identifiers).filter((i) => i.letterNoise).length),
    byKind,
    decoyNumbers: decoys,
    decoysRedacted: overRedacted,
    decoyOverRedactionRate: overRedacted / decoys,
  };
}

const run = (transform) => {
  const counts = newCounts();
  const byNoise = {};
  for (const d of docs) {
    const pred = mockExtract(transform(d.text));
    score(counts, d.truth, pred);
    byNoise[d.noise] ??= newCounts();
    score(byNoise[d.noise], d.truth, pred);
  }
  return {
    ...summarise(counts),
    byNoise: Object.fromEntries(Object.entries(byNoise).map(([k, v]) => [k, summarise(v).micro])),
  };
};
const extraction = { mockOnRawText: run((t) => t), mockOnRedactedText: run((t) => redactText(t).text) };

const report = {
  kind: 'offline harness numbers (synthetic data, mock extractor). NOT Gemini accuracy.',
  seed: SEED,
  documents: docs.length,
  documentsByType: Object.fromEntries(
    [...new Set(docs.map((d) => d.docType))].map((t) => [t, docs.filter((d) => d.docType === t).length]),
  ),
  redaction,
  extraction,
  live: 'PENDING: needs GEMINI_API_KEY; run `npm run eval:live`',
};
mkdirSync(join(here, 'out'), { recursive: true });
writeFileSync(join(here, 'out', 'report.json'), `${JSON.stringify(report, null, 2)}\n`);

const pct = (x) => (x === null ? 'n/a' : `${(x * 100).toFixed(1)}%`);
const lines = [
  `Synthetic documents: ${docs.length} (seed ${SEED}). Mock extractor, not Gemini.`,
  '',
  'Redaction (identifiers actually present in the text):',
];
for (const [m, r] of Object.entries(redaction)) {
  lines.push(
    `  [${m}] recall ${pct(r.redactionRecall)} (${r.identifiers - r.leaked}/${r.identifiers}); excluding OCR letter-for-digit noise ${pct(r.redactionRecallExcludingLetterNoise)}; decoy numbers redacted ${r.decoysRedacted}/${r.decoyNumbers} (${pct(r.decoyOverRedactionRate)})`,
  );
}
lines.push('', 'Mock-extractor field scores (micro / per field P R F1):');
for (const [k, e] of Object.entries(extraction)) {
  lines.push(`  ${k}: P ${pct(e.micro.precision)} R ${pct(e.micro.recall)} F1 ${pct(e.micro.f1)}`);
}
for (const f of FIELDS) {
  const x = extraction.mockOnRedactedText.perField[f];
  lines.push(
    `    ${f.padEnd(16)} P ${pct(x.precision).padStart(6)} R ${pct(x.recall).padStart(6)} F1 ${pct(x.f1).padStart(6)}`,
  );
}
lines.push('', 'Live Gemini run: PENDING (no GEMINI_API_KEY used here).');
console.log(lines.join('\n'));
writeFileSync(join(here, 'out', 'summary.txt'), `${lines.join('\n')}\n`);

// Gates: fail CI on regressions that matter.
const problems = [];
if (docs.length !== DOC_COUNT) problems.push('unexpected document count');
if (!writeMode && committed !== serialised)
  problems.push('eval/data/dataset.json is out of date: run `npm run eval:dataset`');
if (redaction.default.redactionRecallExcludingLetterNoise < 1)
  problems.push('default redaction missed a digit-form identifier');
if (extraction.mockOnRedactedText.micro.f1 < extraction.mockOnRawText.micro.f1 - 0.02)
  problems.push('redaction hurts mock extraction F1 by more than 2 points');
if (problems.length) {
  console.error(`\nEVAL GATES FAILED:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
