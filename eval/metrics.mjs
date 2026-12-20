export const FIELDS = [
  'documentTypes',
  'applicantName',
  'dateOfBirth',
  'issueDate',
  'issuingAuthority',
  'category',
  'annualIncome',
];

const norm = (v) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').toLowerCase() : v);
function same(field, a, b) {
  if (field === 'documentTypes') return JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
  return norm(a) === norm(b);
}
const empty = () => ({ tp: 0, fp: 0, fn: 0 });
export const newCounts = () => Object.fromEntries(FIELDS.map((f) => [f, empty()]));

/** Adds one document's prediction to the counts. A wrong value is both a false positive and a false negative. */
export function score(counts, truth, pred) {
  for (const f of FIELDS) {
    const t = truth[f] ?? null;
    const p = pred[f] ?? null;
    const c = counts[f];
    if (p !== null && t !== null) {
      if (same(f, p, t)) c.tp++;
      else {
        c.fp++;
        c.fn++;
      }
    } else if (p !== null) c.fp++;
    else if (t !== null) c.fn++;
  }
}

const ratio = (a, b) => (b === 0 ? null : a / b);
const f1 = (p, r) => (p === null || r === null || p + r === 0 ? null : (2 * p * r) / (p + r));

export function summarise(counts) {
  const per = {};
  const total = empty();
  for (const f of FIELDS) {
    const { tp, fp, fn } = counts[f];
    const precision = ratio(tp, tp + fp);
    const recall = ratio(tp, tp + fn);
    per[f] = { tp, fp, fn, precision, recall, f1: f1(precision, recall) };
    total.tp += tp;
    total.fp += fp;
    total.fn += fn;
  }
  const precision = ratio(total.tp, total.tp + total.fp);
  const recall = ratio(total.tp, total.tp + total.fn);
  return { perField: per, micro: { ...total, precision, recall, f1: f1(precision, recall) } };
}
