import type { AuditReport, Lang } from '../../core/types';
import { useText } from '../../hooks/useText';
import { Ring } from '../Ring';

/** The ring, the three counts, and notes about advisories and rules that were not evaluated. */
export function ScoreCard({ report, lang }: { report: AuditReport; lang: Lang }) {
  const t = useText().report;
  const notEvaluated = report.checks.filter((c) => c.status === 'not_evaluated');
  const stats = [
    { tone: 'good', count: report.passed, label: t.passed },
    { tone: 'bad', count: report.failed, label: t.toFix },
    { tone: 'unsure', count: report.needsReview, label: t.unverified },
  ];
  return (
    <section className="card ringcard" aria-label={t.score}>
      <Ring
        pct={report.readiness}
        counts={{ passed: report.passed, failed: report.failed, needsReview: report.needsReview }}
      />
      <div className="stats">
        {stats.map(({ tone, count, label }) => (
          <div className={`stat stat-${tone}`} key={tone}>
            <b>{count}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
      {report.advisories > 0 && (
        <p className="skipnote">
          <b>{t.advisories(report.advisories)}</b> {t.advisoriesNote}
        </p>
      )}
      {notEvaluated.length > 0 && (
        <p className="skipnote">
          <b>{t.notEvaluated(notEvaluated.length, notEvaluated.map((c) => c.label[lang]).join('; '))}</b>{' '}
          {t.notEvaluatedNote}
        </p>
      )}
    </section>
  );
}
