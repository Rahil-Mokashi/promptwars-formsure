import type { Check, Lang } from '../../core/types';
import { useText } from '../../hooks/useText';
import { DashIcon, Tick } from '../icons';

const ICON_PX = 22;
const MARK_PX = 12;

/** Every check on the 100 % screen: a tick for each pass, a dash for each rule that was not evaluated. */
export function ReadyChecks({ checks, lang, reduce }: { checks: readonly Check[]; lang: Lang; reduce: boolean }) {
  const { desk, report: t } = useText();
  return (
    <ul className="mini readylist" aria-label={desk.every}>
      {checks.map((c) => (
        <li key={c.ruleId}>
          {c.status === 'pass' ? (
            <span className="cicon ci-pass" style={{ width: ICON_PX, height: ICON_PX }}>
              <Tick size={MARK_PX} reduce={reduce} />
            </span>
          ) : (
            <span className="cicon ci-skip" style={{ width: ICON_PX, height: ICON_PX }}>
              <DashIcon size={MARK_PX} />
            </span>
          )}
          <span>
            {c.label[lang]}
            {c.advisory && <span className="ctag">{t.badge.advisory}</span>}
            <span className="sr-only"> {t.spoken[c.status]}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
