// MOCK extractor: a deliberately simple regex reader that stands in for Gemini so the harness runs offline in CI.
// It is NOT a model and says nothing about Gemini's accuracy. It reads only what the redacted text still contains.
const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];
const asciiDigits = (s) => s.replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966));
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

function parseDate(raw) {
  const s = asciiDigits(raw).trim();
  let m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (m) return iso(m[3], m[2], m[1]);
  m = s.match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})$/);
  const mi = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  return m && mi >= 0 ? iso(m[3], mi + 1, m[1]) : null;
}

/** Value after a label in "label: v", "| label | v |", "label ...... v", "नाव / Name: v" or "label is v;" forms. */
function valueFor(text, labels) {
  for (const label of labels) {
    const re = new RegExp(
      `(?:^|\\n|\\| |; |/ |- )${label}\\s*(?::|\\||\\.{3,}| is )\\s*([^\\n|;]+?)\\s*(?:\\||\\n|;|\\.$|$)`,
      'i',
    );
    const m = text.match(re);
    if (m?.[1]) return m[1].trim();
  }
  return null;
}

const TYPE_BY_TITLE = [
  [/aadhaar/i, 'aadhaar'],
  [/caste certificate/i, 'caste_certificate'],
  [/income certificate/i, 'income_certificate'],
  [/domicile/i, 'domicile_certificate'],
  [/bonafide/i, 'bonafide_certificate'],
  [/statement of marks/i, 'marksheet'],
  [/passbook/i, 'bank_passbook'],
];

export function mockExtract(text) {
  const head = text.split('\n')[0];
  const documentTypes = TYPE_BY_TITLE.filter(([re]) => re.test(head)).map(([, t]) => t);
  const dob = valueFor(text, ['Date of Birth']);
  const issued = valueFor(text, ['Date of Issue']);
  const income = valueFor(text, ['Annual Income']);
  const incomeNum = income ? Number(asciiDigits(income).replace(/[^\d]/g, '')) : null;
  return {
    documentTypes: documentTypes.length ? documentTypes : ['other'],
    applicantName: valueFor(text, ['Name']) ?? text.match(/certify that Shri ([A-Za-z ]+?) -/)?.[1] ?? null,
    dateOfBirth: dob ? parseDate(dob) : null,
    issueDate: issued ? parseDate(issued) : null,
    issuingAuthority: valueFor(text, ['Issuing Authority']),
    category: valueFor(text, ['Category']),
    annualIncome: Number.isFinite(incomeNum) && incomeNum ? incomeNum : null,
  };
}
