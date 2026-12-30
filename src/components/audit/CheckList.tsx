import { m } from 'framer-motion';
import type { AuditReport, Check, Lang, ReadProgress } from '../../core/types';
import { useText } from '../../hooks/useText';
import { DashIcon, QuestionIcon, Spinner, Tick, XIcon } from '../icons';

const SHAKE_S = 0.4;
const SHAKE_PX = 4;

type RowState = Check['status'] | 'running' | 'pending';

function StatusIcon({ state, reduce }: { state: RowState; reduce: boolean }) {
  switch (state) {
    case 'pass':
      return (
        <span className="cicon ci-pass">
          <Tick reduce={reduce} />
        </span>
      );
    case 'fail':
      return (
        <m.span
          className="cicon ci-fail"
          animate={reduce ? undefined : { x: [0, -SHAKE_PX, SHAKE_PX, 0] }}
          transition={{ duration: SHAKE_S }}
        >
          <XIcon size={14} />
        </m.span>
      );
    case 'needs_review':
      return (
        <span className="cicon ci-review">
          <QuestionIcon size={14} />
        </span>
      );
    case 'not_evaluated':
      return (
        <span className="cicon ci-skip">
          <DashIcon size={14} />
        </span>
      );
    case 'running':
      return (
        <span className="cicon ci-run">
          <Spinner reduce={reduce} />
        </span>
      );
    case 'pending':
      return <span className="cicon ci-pend" />;
  }
}

/** What a row says under its label: waiting, checking, or what the check found (engine text is English). */
function RowDetail({ check, state }: { check: Check; state: RowState }) {
  const t = useText().report;
  if (state === 'pending') return t.waiting;
  if (state === 'running') return t.running;
  return <span lang="en">{check.detail}</span>;
}

/** One check with its icon, label and detail. */
function CheckRow({ check, state, reduce, lang }: { check: Check; state: RowState; reduce: boolean; lang: Lang }) {
  const t = useText().report;
  const highlight = state === 'running' || state === 'fail' ? state : '';
  const spoken = state === 'running' || state === 'pending' ? '' : ` ${t.spoken[state]}`;
  return (
    <li className={`check ${highlight}`}>
      <StatusIcon state={state} reduce={reduce} />
      <div>
        <div className="clabel">
          {check.label[lang]}
          {check.usesAi && <span className="ctag">AI</span>}
          {check.advisory && <span className="ctag">{t.badge.advisory}</span>}
          <span className="sr-only">{spoken}</span>
        </div>
        <div className="cdetail">
          <RowDetail check={check} state={state} />
        </div>
      </div>
    </li>
  );
}

/** Props of {@link CheckList}. */
export interface CheckListProps {
  report: AuditReport | null;
  /** How many checks have been revealed. */
  step: number;
  /** Live reading progress, shown while there is no report yet. */
  progress: ReadProgress | null | undefined;
  reduce: boolean;
  lang: Lang;
}

/** The checks: pending, then running, then pass / fail / skipped. Before the report exists it shows reading progress. */
export function CheckList({ report, step, progress, reduce, lang }: CheckListProps) {
  const t = useText().report;
  return (
    <section className="card" aria-label={t.checks} aria-live="polite">
      <ul className="checks">
        {!report && (
          <li className="check running">
            <span className="cicon ci-run">
              <Spinner reduce={reduce} />
            </span>
            <div>
              <div className="clabel">{progress ? t.reading(progress.index, progress.total) : t.readingAll}</div>
              <div className="cdetail">{progress ? progress.detail : t.running}</div>
            </div>
          </li>
        )}
        {report?.checks.map((c, i) => (
          <CheckRow
            key={c.ruleId}
            check={c}
            state={i < step ? c.status : i === step ? 'running' : 'pending'}
            reduce={reduce}
            lang={lang}
          />
        ))}
      </ul>
    </section>
  );
}
