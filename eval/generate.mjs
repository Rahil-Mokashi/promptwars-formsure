// Deterministic SYNTHETIC document generator. Every name, number and date is invented; identifiers are generated
// with a valid Verhoeff check digit so they look real to a validator but belong to nobody.
import { verhoeffCheckDigit } from '../src/core/redact.ts';

export const SEED = 20261221;
export const DOC_COUNT = 100;

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = [
  'Aarav',
  'Vihaan',
  'Ishita',
  'Sanaya',
  'Rohan',
  'Tanvi',
  'Omkar',
  'Pranav',
  'Meera',
  'Kabir',
  'Sneha',
  'Yash',
];
const MIDDLE = ['Suresh', 'Anil', 'Vinod', 'Prakash', 'Sunil', 'Dilip', 'Mahesh', 'Ravi'];
const LAST = ['Patil', 'Deshmukh', 'Kulkarni', 'Jadhav', 'Shinde', 'More', 'Gaikwad', 'Pawar', 'Chavan', 'Bhosale'];
const AUTH = [
  'Tahsildar Haveli',
  'Sub-Divisional Officer Pune',
  'District Collector Satara',
  'Tahsildar Karad',
  'Executive Magistrate Nashik',
];
const COLLEGE = ['Fictional College of Engineering, Pune', 'Sample Institute of Technology, Nagpur'];
const CATEGORY = ['OBC', 'SC', 'SBC', 'VJNT', 'ST', 'Open'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const DOC_TYPES = [
  'aadhaar',
  'caste_certificate',
  'income_certificate',
  'domicile_certificate',
  'bonafide_certificate',
  'marksheet',
  'bank_passbook',
];
const LAYOUTS = ['labelled', 'table', 'dotted', 'marathi', 'prose'];
const NOISE = ['none', 'light', 'heavy'];

function syntheticAadhaar(rnd) {
  let payload = String(2 + Math.floor(rnd() * 8));
  for (let i = 0; i < 10; i++) payload += Math.floor(rnd() * 10);
  return payload + verhoeffCheckDigit(payload);
}
function syntheticVid(rnd) {
  let payload = '';
  for (let i = 0; i < 15; i++) payload += Math.floor(rnd() * 10);
  return payload + verhoeffCheckDigit(payload);
}
const group4 = (d, sep) => d.replace(/(\d{4})(?=\d)/g, `$1${sep}`);
const toDevanagari = (s) => s.replace(/\d/g, (c) => String.fromCharCode(0x0966 + Number(c)));
const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];
const pad = (n) => String(n).padStart(2, '0');

function indianNumber(n) {
  const s = String(n);
  if (s.length <= 3) return s;
  const head = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${head},${s.slice(-3)}`;
}

function formatDate(rnd, iso, noise) {
  const [y, m, d] = iso.split('-');
  const styles = ['slash', 'dash', 'long'];
  const style = noise === 'none' ? 'slash' : pick(rnd, styles);
  let out =
    style === 'slash'
      ? `${d}/${m}/${y}`
      : style === 'dash'
        ? `${d}-${m}-${y}`
        : `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
  if (noise === 'heavy' && rnd() < 0.25) out = toDevanagari(out);
  return out;
}

function isoDate(rnd, y0, y1) {
  const y = y0 + Math.floor(rnd() * (y1 - y0 + 1));
  return `${y}-${pad(1 + Math.floor(rnd() * 12))}-${pad(1 + Math.floor(rnd() * 28))}`;
}

function buildTruth(rnd, docType) {
  const name = `${pick(rnd, FIRST)} ${pick(rnd, MIDDLE)} ${pick(rnd, LAST)}`;
  const t = {
    documentTypes: [docType],
    applicantName: name,
    dateOfBirth: null,
    issueDate: null,
    issuingAuthority: null,
    category: null,
    annualIncome: null,
  };
  if (docType === 'aadhaar' || docType === 'marksheet') t.dateOfBirth = isoDate(rnd, 2002, 2007);
  if (docType !== 'aadhaar' && docType !== 'bank_passbook') t.issueDate = isoDate(rnd, 2024, 2026);
  if (['caste_certificate', 'income_certificate', 'domicile_certificate'].includes(docType))
    t.issuingAuthority = pick(rnd, AUTH);
  if (docType === 'bonafide_certificate') t.issuingAuthority = pick(rnd, COLLEGE);
  if (docType === 'caste_certificate') t.category = pick(rnd, CATEGORY.slice(0, 5));
  if (docType === 'income_certificate') t.annualIncome = 50000 + Math.floor(rnd() * 90) * 10000;
  return t;
}

const LABEL_VARIANTS = {
  Name: ['Applicant Name', 'Name of Candidate', 'Full Name'],
  'Date of Birth': ['DOB', 'Birth Date'],
  'Date of Issue': ['Issued On', 'Date'],
  'Annual Income': ['Income (annual)', 'Total Income'],
  Category: ['Caste Category', 'Class'],
};

/** Scan-like damage to non-identifier rows: renamed labels, lost lines, letters for digits, rn-for-m. */
function damageRows(rnd, rows, noise) {
  if (noise === 'none') return rows;
  const rate = noise === 'light' ? 0.08 : 0.2;
  const out = [];
  for (const [label, value] of rows) {
    if (noise === 'heavy' && label !== 'Name' && rnd() < rate) continue; // line lost to a fold or crop
    let l = label,
      v = value;
    if (LABEL_VARIANTS[label] && rnd() < rate * 2) l = pick(rnd, LABEL_VARIANTS[label]);
    if (rnd() < rate) v = v.replace(/0/, 'O').replace(/1/, 'l');
    if (noise === 'heavy' && rnd() < rate) v = v.replace(/m/, 'rn');
    out.push([l, v]);
  }
  return out;
}

const casing = (rnd, s, noise) => (noise !== 'none' && rnd() < 0.3 ? s.toUpperCase() : s);

/** Lines of [label, value] pairs a document of this type shows. */
function fieldRows(rnd, truth, noise, ids) {
  const rows = [['Name', casing(rnd, truth.applicantName, noise)]];
  if (truth.dateOfBirth) rows.push(['Date of Birth', formatDate(rnd, truth.dateOfBirth, noise)]);
  if (truth.issueDate) rows.push(['Date of Issue', formatDate(rnd, truth.issueDate, noise)]);
  if (truth.issuingAuthority) rows.push(['Issuing Authority', truth.issuingAuthority]);
  if (truth.category) rows.push(['Category', truth.category]);
  if (truth.annualIncome !== null) rows.push(['Annual Income', `Rs. ${indianNumber(truth.annualIncome)}/-`]);
  for (const id of ids) rows.push([id.kind === 'vid' ? 'VID' : 'Aadhaar No', id.text]);
  return rows;
}

const TITLE = {
  aadhaar: 'Government of India - Aadhaar',
  caste_certificate: 'Caste Certificate',
  income_certificate: 'Income Certificate',
  domicile_certificate: 'Domicile Certificate',
  bonafide_certificate: 'Bonafide Certificate',
  marksheet: 'Statement of Marks',
  bank_passbook: 'Bank Passbook',
};
const MARATHI = {
  Name: 'नाव',
  'Date of Birth': 'जन्मतारीख',
  'Date of Issue': 'दिनांक',
  'Issuing Authority': 'प्राधिकारी',
  Category: 'प्रवर्ग',
  'Annual Income': 'वार्षिक उत्पन्न',
  'Aadhaar No': 'आधार क्र.',
  VID: 'VID',
};

function layout(kind, docType, rows, noise, rnd) {
  const title = `${TITLE[docType]}\n`;
  const sp = noise === 'none' ? ' ' : '  '.repeat(1 + Math.floor(rnd() * 2));
  if (kind === 'labelled') return title + rows.map(([l, v]) => `${l}:${sp}${v}`).join('\n');
  if (kind === 'table') return title + rows.map(([l, v]) => `| ${l} |${sp}${v} |`).join('\n');
  if (kind === 'dotted') return title + rows.map(([l, v]) => `${l} ${'.'.repeat(6)} ${v}`).join('\n');
  if (kind === 'marathi') return title + rows.map(([l, v]) => `${MARATHI[l] ?? l} / ${l}: ${v}`).join('\n');
  const [, name] = rows[0];
  const rest = rows
    .slice(1)
    .map(([l, v]) => `${l.toLowerCase()} is ${v}`)
    .join('; ');
  return `${title}This is to certify that Shri ${name} - ${rest}.`;
}

/** Corrupts an identifier the way a poor scan can: letters for digits (which no digit pattern can catch). */
function ocrLetterNoise(text) {
  return text.replace(/0/, 'O').replace(/1/, 'l');
}

function makeIdentifiers(rnd, docType, noise) {
  const ids = [];
  if (docType === 'aadhaar' || rnd() < 0.35) ids.push({ kind: 'aadhaar', value: syntheticAadhaar(rnd) });
  if (docType === 'aadhaar' && rnd() < 0.4) ids.push({ kind: 'vid', value: syntheticVid(rnd) });
  return ids.map((id) => {
    const sep = noise === 'none' ? ' ' : pick(rnd, [' ', '-', '', '\n']);
    let text = id.kind === 'vid' ? group4(id.value, sep) : group4(id.value, sep);
    let letterNoise = false;
    if (noise === 'heavy' && rnd() < 0.2) {
      const noisy = ocrLetterNoise(text);
      letterNoise = noisy !== text;
      text = noisy;
    }
    if (noise === 'heavy' && !letterNoise && rnd() < 0.2) text = toDevanagari(text);
    return { ...id, text, letterNoise };
  });
}

/** Non-identifier long numbers that a redactor must ideally NOT touch (but a recall-first one may). */
function makeDecoys(rnd, docType) {
  const decoys = [];
  if (docType === 'bank_passbook') {
    let acct = '';
    for (let i = 0; i < 12; i++) acct += Math.floor(rnd() * 10);
    decoys.push({ kind: 'account', value: acct, label: 'Account No' });
  }
  if (rnd() < 0.3)
    decoys.push({
      kind: 'phone',
      value: `91${6 + Math.floor(rnd() * 4)}${String(Math.floor(rnd() * 1e8)).padStart(8, '0')}`,
      label: 'Mobile',
    });
  return decoys;
}

export function generateDataset(count = DOC_COUNT, seed = SEED) {
  const rnd = mulberry32(seed);
  const docs = [];
  for (let i = 0; i < count; i++) {
    const docType = DOC_TYPES[i % DOC_TYPES.length];
    const noise = pick(rnd, NOISE);
    const lay = pick(rnd, LAYOUTS);
    const truth = buildTruth(rnd, docType);
    const identifiers = makeIdentifiers(rnd, docType, noise);
    const decoys = makeDecoys(rnd, docType);
    const rows = damageRows(rnd, fieldRows(rnd, truth, noise, []), noise);
    for (const id of identifiers) rows.push([id.kind === 'vid' ? 'VID' : 'Aadhaar No', id.text]);
    for (const d of decoys) rows.push([d.label, d.value]);
    docs.push({
      id: `doc-${String(i + 1).padStart(3, '0')}`,
      docType,
      layout: lay,
      noise,
      text: layout(lay, docType, rows, noise, rnd),
      truth,
      identifiers: identifiers.map(({ kind, value, letterNoise, text }) => ({
        kind,
        value,
        letterNoise,
        rendered: text,
      })),
      decoys: decoys.map(({ kind, value }) => ({ kind, value, rendered: value })),
    });
  }
  return docs;
}
