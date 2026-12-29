import { fyLabel, fyStartYear, longDate, slashDate } from '../dates';
import {
  isOutcome,
  needsReview,
  readableDocument,
  shortName,
  type Advice,
  type Outcome,
  type RuleContext,
  type RuleOf,
} from './context';

/**
 * The rule's evidence is from the pack's academic year. For a later application year an out-of-window certificate gets
 * neutral advice instead of "get a new one":
 * - Renewal: always, because the rule is reported to have changed for renewal students (unconfirmed)
 * - Fresh: when the certificate is from last financial year, because colleges differ on which of the two they accept
 */
function laterYearAdvice(rule: RuleOf<'date_window'>, ctx: RuleContext, yearsOld: number): Advice | undefined {
  if (!rule.laterYears || ctx.form.academicYear <= ctx.pack.academicYear) return undefined;
  if (ctx.form.applicationType === 'Renewal') return rule.laterYears.Renewal;
  return yearsOld === 1 ? rule.laterYears.Fresh : undefined;
}

/** The document's issue date must fall inside the current Indian financial year (1 April to 31 March). */
export function dateWindow(rule: RuleOf<'date_window'>, ctx: RuleContext): Outcome {
  const doc = readableDocument(ctx, rule.slot, rule.field);
  if (isOutcome(doc)) return doc;

  const start = fyStartYear(ctx.today);
  const needed = `Issued in FY ${fyLabel(start)}, on or after 1 April ${start}`;
  const document = shortName(ctx, rule.slot);
  if (!doc.issueDate) {
    return needsReview('Issue date not found or not a real date', {
      document,
      field: rule.field,
      foundLabel: 'Found on certificate',
      found: 'No readable issue date',
      neededLabel: 'Needed',
      needed,
    });
  }

  const inWindow = doc.issueDate >= `${start}-04-01` && doc.issueDate <= `${start + 1}-03-31`;
  const issuedYear = fyStartYear(doc.issueDate);
  const fy = fyLabel(issuedYear);
  const detail = `Issued ${longDate(doc.issueDate)}, FY ${fy}`;
  if (inWindow) return { status: 'pass', detail };

  const advice = laterYearAdvice(rule, ctx, start - issuedYear);
  return {
    status: advice ? 'needs_review' : 'fail', // neutral advice is never a verdict: a person decides
    detail,
    ...(advice ? { advice } : {}),
    evidence: {
      document,
      field: rule.field,
      foundLabel: 'Found on certificate',
      found: `Issued ${slashDate(doc.issueDate)} (FY ${fy})`,
      neededLabel: advice ? 'Not settled' : 'Needed',
      needed: advice
        ? `Which year’s certificate ${ctx.form.academicYear} applications need. Confirm with your college`
        : needed,
    },
  };
}
