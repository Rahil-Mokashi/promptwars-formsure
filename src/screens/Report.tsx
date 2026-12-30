import { useMemo, useState } from 'react';
import { MergeDialog } from '../components/fix/MergeDialog';
import { IssueList } from '../components/report/IssueList';
import { NameSection } from '../components/report/NameSection';
import { PassedChecks } from '../components/report/PassedChecks';
import { ScoreCard } from '../components/report/ScoreCard';
import { ChecklistDialog } from '../components/ready/ChecklistDialog';
import { YearNotice } from '../components/YearNotice';
import { DownloadIcon, RefreshIcon } from '../components/icons';
import type { ApplicationForm, AuditReport, DocumentsBySlot, Lang, SchemePack } from '../core/types';
import { useReduce } from '../hooks/useMotion';
import { useText } from '../hooks/useText';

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

/** What comes next: upload again, take a sheet to the college desk, or re-check. Stays in reach while scrolling. */
function NextSteps({
  canRecheck,
  onReupload,
  onRecheck,
  onDesk,
}: Pick<ReportProps, 'canRecheck' | 'onReupload' | 'onRecheck'> & { onDesk: () => void }) {
  const t = useText().report;
  return (
    <div className="actions stickybar">
      <button className="btn btn-ghost" onClick={onReupload}>
        {t.reupload}
      </button>
      <button className="btn btn-ghost" onClick={onDesk}>
        <DownloadIcon />
        {t.desk}
      </button>
      <button className="btn btn-primary" onClick={onRecheck}>
        {canRecheck ? t.recheck : t.fixedReupload}
        <RefreshIcon />
      </button>
    </div>
  );
}

/** Fifth screen: the score, every issue with its evidence and fix, the name map with its repair plan, what passed. */
export function Report(props: ReportProps) {
  const { pack, docs, form, report, lang, canRecheck, onReupload, onRecheck } = props;
  const [open, setOpen] = useState<'merge' | 'desk' | null>(null);
  const t = useText().report;
  const reduce = useReduce();
  const close = () => {
    setOpen(null);
  };
  // Scored issues first, advisory warnings after them.
  const issues = useMemo(
    () =>
      report.checks
        .filter((c) => c.status === 'fail' || c.status === 'needs_review')
        .sort((a, b) => Number(a.advisory) - Number(b.advisory)),
    [report],
  );

  return (
    <main className="wrap page" id="main" tabIndex={-1}>
      <h1 className="h2">{t.summary(report.passed, report.failed, report.needsReview)}</h1>
      <p className="sub">
        {t.disclaimer} {t.intro}
      </p>
      <YearNotice formYear={form.academicYear} evidenceYear={pack.academicYear} />
      <div className="reportgrid">
        <ScoreCard report={report} lang={lang} />
        <section className="issues" aria-label={t.issues}>
          <IssueList
            issues={issues}
            docs={docs}
            pack={pack}
            lang={lang}
            reduce={reduce}
            onMerge={() => {
              setOpen('merge');
            }}
          />
        </section>
        <NameSection form={form} docs={docs} pack={pack} lang={lang} />
        <PassedChecks checks={report.checks.filter((c) => c.status === 'pass')} lang={lang} reduce={reduce} />
      </div>
      <NextSteps
        canRecheck={canRecheck}
        onReupload={onReupload}
        onRecheck={onRecheck}
        onDesk={() => {
          setOpen('desk');
        }}
      />
      {open === 'merge' && (
        <MergeDialog initial={props.incomeFile} onClose={close} onUse={canRecheck ? undefined : props.onMerged} />
      )}
      {open === 'desk' && (
        <ChecklistDialog report={report} form={form} docs={docs} pack={pack} lang={lang} onClose={close} />
      )}
    </main>
  );
}
