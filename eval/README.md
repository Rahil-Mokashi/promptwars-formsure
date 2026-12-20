# FormSure eval harness

Everything here is **synthetic**. No real document, name or identification number is used or stored.

```
npm run eval            # offline: generate -> redact -> mock-extract -> score (no network, no key)
npm run eval:dataset    # regenerate eval/data/dataset.json after editing the generator
npm run eval:live       # needs GEMINI_API_KEY; otherwise records PENDING and exits 0
```

Files: `generate.mjs` (seeded generator, 100 documents), `mock-extractor.mjs`, `metrics.mjs`, `run.mjs`, `live.mjs`,
`data/dataset.json` (the generated documents and their ground truth, committed so reviewers can read it).

## What the dataset is

100 text documents (seed `20261221`) across 7 types (aadhaar, caste / income / domicile / bonafide certificates,
marksheet, bank passbook), 5 layouts (labelled lines, table, dotted leaders, Marathi + English labels, prose) and 3 noise
levels (none, light, heavy: renamed labels, lost lines, letters for digits, `rn` for `m`, Devanagari digits, odd
separators). Aadhaar numbers and VIDs are generated with a valid Verhoeff check digit. Some documents carry **decoy**
long numbers (12-digit account numbers, mobile numbers) to measure over-redaction.

These are text approximations of scans. They do not model image quality, so they say nothing about OCR of real scans.

## What the numbers mean

- **Redaction recall**: share of the true identifiers in the text that no longer appear verbatim after `redactText`.
  Letters-for-digits damage (`O` for `0`) cannot be matched by a digit pattern; those misses are counted, and also shown separately.
- **Decoy over-redaction**: decoy numbers (not identifiers) that were redacted anyway. The default mode redacts every 12-
  or 16-digit number (recall first); `requireChecksum` redacts only Verhoeff-valid ones.
- **Field precision / recall / F1**: computed against ground truth, per field and micro-averaged. A wrong value counts as
  both a false positive and a false negative; a missing value is a false negative.
- The extractor is a **regex mock**, so these field scores are **harness numbers**, not Gemini accuracy. They show that the
  scoring code works and that redaction does not hurt a text reader. The mock is simple and was not tuned to the data.
- **Live Gemini accuracy is PENDING** until someone runs `npm run eval:live` with a key. `live.mjs` sends redacted synthetic
  text (not images) and has never been run by its author.

`npm run eval` also fails (exit 1) if the committed dataset is stale, if a digit-form identifier is missed, or if redaction
lowers mock F1 by more than 2 points. Output goes to `eval/out/` (git-ignored).
