import { fyStartYear, istDate } from './dates';
import { toDevanagari } from './names';
import { evaluateRule } from './rules';
import { notEvaluated, type Outcome, type RuleContext } from './rules/context';
import { ruleMode, type Pack, type Rule } from './schema';
import type { ApplicationForm, AuditReport, Check, DocumentsBySlot, Lang, Trio } from './types';

const PERCENT = 100;

/** Fills `{year}` in a fix text; Marathi gets Devanagari digits. */
const fillYear = (text: string, lang: Lang, year: string): string =>
  text.replace('{year}', lang === 'mr' ? toDevanagari(year) : year);
const fillFix = (fix: Trio, year: string): Trio => ({
  en: fillYear(fix.en, 'en', year),
  mr: fillYear(fix.mr, 'mr', year),
  hi: fillYear(fix.hi, 'hi', year),
});

/** Why a rule is not applied, in the words the report uses. */
const skipReason = (rule: Rule): string =>
  rule.status === 'conflicting' ? 'Sources conflict, rule skipped' : 'Rule not verified yet, skipped';

/**
 * Checks an application against a scheme pack.
 * Only rules that are verified by an official source or a college notice count towards readiness; the others run as
 * advisory warnings or are skipped (see {@link ruleMode}).
 * Readiness counts passes against failures and checks that need review, so it is 100 only when every scored rule passed.
 * @param now used to decide which Indian financial year is current
 * @returns readiness (`passed ÷ (passed + failed + needing review) × 100`, rounded) and every check with evidence, why, fix and source
 */
export function runAudit(pack: Pack, form: ApplicationForm, documents: DocumentsBySlot, now: Date): AuditReport {
  const today = istDate(now);
  const year = String(fyStartYear(today));
  const ctx: RuleContext = { pack, form, docs: documents, today };

  const checks: Check[] = pack.rules.map((rule) => {
    const mode = ruleMode(rule);
    const outcome: Outcome = mode === 'skipped' ? notEvaluated(skipReason(rule)) : evaluateRule(rule, ctx);
    const words = outcome.advice ?? rule;
    return {
      ruleId: rule.id,
      label: rule.label,
      status: outcome.status,
      detail: outcome.detail,
      evidence: outcome.evidence ?? null,
      severity: rule.severity,
      usesAi: rule.usesAi,
      why: words.why,
      fix: fillFix(words.fix, year),
      source: rule.source,
      issueTitle: words.issueTitle,
      issueDoc: rule.issueDoc,
      ruleVersion: rule.version,
      academicYear: pack.academicYear,
      advisory: mode === 'advisory',
      unconfirmed: outcome.advice ? (rule.unconfirmed ?? []) : [],
    };
  });

  const scored = checks.filter((c) => !c.advisory);
  const count = (status: Check['status'], from: readonly Check[] = scored): number =>
    from.filter((c) => c.status === status).length;
  const passed = count('pass');
  const failed = count('fail');
  const needsReview = count('needs_review');
  const applied = passed + failed + needsReview;
  return {
    readiness: applied === 0 ? 0 : Math.round((passed / applied) * PERCENT),
    checks,
    passed,
    failed,
    needsReview,
    notEvaluated: count('not_evaluated', checks),
    advisories: checks.filter((c) => c.advisory && (c.status === 'fail' || c.status === 'needs_review')).length,
  };
}
