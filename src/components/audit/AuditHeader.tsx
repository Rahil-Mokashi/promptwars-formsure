import { m } from 'framer-motion';
import { useText } from '../../hooks/useText';
import { ArrowIcon } from '../icons';
import { fadeUp } from '../motionProps';

const REPORT_FADE_S = 0.5;

/** Props of {@link AuditHeader}. */
export interface AuditHeaderProps {
  firstName: string;
  /** The report exists but the checks are still being revealed. */
  canSkip: boolean;
  /** Every check is revealed. */
  done: boolean;
  reduce: boolean;
  onSkip: () => void;
  onReport: () => void;
}

/** Title, the "Skip animation" button while checks are revealed, and "See readiness report" when they are all shown. */
export function AuditHeader({ firstName, canSkip, done, reduce, onSkip, onReport }: AuditHeaderProps) {
  const t = useText().report;
  return (
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <div>
        <h1 className="h2">{t.checking(firstName)}</h1>
        <p className="sub">{t.checkingIntro}</p>
      </div>
      {canSkip && (
        <button className="btn btn-ghost" onClick={onSkip}>
          {t.skip}
        </button>
      )}
      {done && (
        <m.button className="btn btn-primary" onClick={onReport} {...fadeUp(reduce, 0, REPORT_FADE_S)}>
          {t.see}
          <ArrowIcon />
        </m.button>
      )}
    </div>
  );
}
