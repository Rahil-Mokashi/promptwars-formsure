import { m } from 'framer-motion';
import { useState } from 'react';
import { Confetti } from '../components/Confetti';
import { CalendarIcon, DownloadIcon } from '../components/icons';
import { fadeUp } from '../components/motionProps';
import { ChecklistDialog } from '../components/ready/ChecklistDialog';
import { ReadyChecks } from '../components/ready/ReadyChecks';
import { Ring } from '../components/Ring';
import type { ApplicationForm, AuditReport, DocumentsBySlot, Lang, SchemePack } from '../core/types';
import { useReduce } from '../hooks/useMotion';
import { useText } from '../hooks/useText';

const CALENDAR_URL =
  'https://calendar.google.com/calendar/render?action=TEMPLATE&text=MahaDBT%20scholarship%20deadline';

/** Props of {@link Ready}. */
export interface ReadyProps {
  report: AuditReport;
  form: ApplicationForm;
  docs: DocumentsBySlot;
  pack: SchemePack;
  lang: Lang;
  onRestart: () => void;
}

/** Last screen, shown when every evaluated rule passed: confetti, the summary, the checklist and a calendar link. */
export function Ready({ report, form, docs, pack, lang, onRestart }: ReadyProps) {
  const { desk: t, report: r } = useText();
  const reduce = useReduce();
  const [open, setOpen] = useState(false);
  const greenCount = report.checks.filter((c) => c.status === 'pass').length;
  return (
    <main className="wrap page" id="main" tabIndex={-1}>
      {!reduce && <Confetti />}
      <section className="card ready" aria-labelledby="ready-h">
        <Ring
          pct={report.readiness}
          counts={{ passed: report.passed, failed: report.failed, needsReview: report.needsReview }}
        />
        <m.h1 className="h2" id="ready-h" style={{ marginTop: 24 }} {...fadeUp(reduce, 0.3)}>
          {t.ready}
        </m.h1>
        <p className="sub" style={{ margin: '10px auto 0' }}>
          {r.summary(report.passed, report.failed, report.needsReview)} {t.green(greenCount, report.checks.length)}
          {report.notEvaluated > 0 && ` ${t.skipped(report.notEvaluated)}`}
        </p>
        <ReadyChecks lang={lang} checks={report.checks} reduce={reduce} />
        <div className="row" style={{ justifyContent: 'center', marginTop: 28 }}>
          <button
            className="btn btn-green"
            onClick={() => {
              setOpen(true);
            }}
          >
            <DownloadIcon />
            {t.open}
          </button>
          <a className="btn btn-ghost" href={CALENDAR_URL} target="_blank" rel="noopener noreferrer">
            <CalendarIcon />
            {t.calendar}
          </a>
        </div>
        <p className="disclaimer">
          {r.disclaimer} {t.final}
        </p>
        <button className="btn btn-ghost" style={{ marginTop: 18 }} onClick={onRestart}>
          {t.again}
        </button>
      </section>
      {open && (
        <ChecklistDialog
          report={report}
          form={form}
          docs={docs}
          pack={pack}
          lang={lang}
          onClose={() => {
            setOpen(false);
          }}
        />
      )}
    </main>
  );
}
