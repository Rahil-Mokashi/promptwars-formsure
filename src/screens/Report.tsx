import { useMemo, useState } from 'react';
import { IssueList } from '../components/report/IssueList';
import { NameSection } from '../components/report/NameSection';
import { PassedChecks } from '../components/report/PassedChecks';
import { ScoreCard } from '../components/report/ScoreCard';
import { YearNotice } from '../components/YearNotice';
import { RefreshIcon } from '../components/icons';
import { MergeDialog } from '../components/fix/MergeDialog';
import { LANGS } from '../components/Header';
import { PRECHECK_DISCLAIMER, precheckSummary } from '../core/copy';
import type { ApplicationForm, AuditReport, DocumentsBySlot, Lang, SchemePack } from '../core/types';
import { useReduce } from '../hooks/useMotion';

/** Props of {@link Report}. */
export interface ReportProps {
  pack: SchemePack;
  docs: DocumentsBySlot;
  form: ApplicationForm;
  report: AuditReport;
  lang: Lang;
  /** Sample mode can re-check with the fixed documents; live mode goes back to upload. */
  canRecheck: boolean;
  /** The file in the income slot (live mode), offered first when merging. */
  incomeFile: File | undefined;
  /** Puts a merged PDF in the income slot and returns to the upload screen. */
  onMerged: (file: File) => void;
  onReupload: () => void;
  onRecheck: () => void;
}

/** Fifth screen: the score, every issue with evidence, why and the fix in the chosen language, and the passed checks. */
export function Report(props: ReportProps) {
  const { pack, docs, form, report, lang, canRecheck, onReupload, onRecheck } = props;
  const [merging, setMerging] = useState(false);
  const reduce = useReduce();
  // Scored issues first, advisory warnings after them.
  const issues = useMemo(
    () =>
      report.checks
        .filter((c) => c.status === 'fail' || c.status === 'needs_review')
        .sort((a, b) => Number(a.advisory) - Number(b.advisory)),
    [report],
  );
  const langName = LANGS.find((l) => l.code === lang)?.name ?? 'English';

  return (
    <main className="wrap page" id="main" tabIndex={-1}>
      <h1 className="h2">{precheckSummary(report.passed, report.failed, report.needsReview)}</h1>
      <p className="sub">
        {PRECHECK_DISCLAIMER} Each issue shows what FormSure found, why it matters, and how to fix it. Fixes are shown
        in {langName}.
      </p>
      <YearNotice formYear={form.academicYear} evidenceYear={pack.academicYear} />
      <div className="reportgrid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <ScoreCard report={report} />
          <PassedChecks checks={report.checks.filter((c) => c.status === 'pass')} reduce={reduce} />
        </div>
        <div className="issues">
          <IssueList
            issues={issues}
            docs={docs}
            pack={pack}
            lang={lang}
            reduce={reduce}
            onMerge={() => {
              setMerging(true);
            }}
          />
          <div className="actions" style={{ marginTop: 8 }}>
            <button className="btn btn-ghost" onClick={onReupload}>
              Re-upload documents
            </button>
            <button className="btn btn-primary" onClick={onRecheck}>
              {canRecheck ? 'I’ve fixed these, re-check' : 'I’ve fixed these, re-upload'}
              <RefreshIcon />
            </button>
          </div>
        </div>
      </div>
      {merging && (
        <MergeDialog
          initial={props.incomeFile}
          onClose={() => {
            setMerging(false);
          }}
          onUse={canRecheck ? undefined : props.onMerged}
        />
      )}
      <NameSection form={form} docs={docs} pack={pack} lang={lang} />
    </main>
  );
}
