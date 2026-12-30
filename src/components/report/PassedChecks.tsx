import type { Check, Lang } from '../../core/types';
import { useText } from '../../hooks/useText';
import { Tick } from '../icons';

const ICON_PX = 22;
const MARK_PX = 12;

/** The list of checks that passed, each with a tick. */
export function PassedChecks({ checks, lang, reduce }: { checks: readonly Check[]; lang: Lang; reduce: boolean }) {
  const t = useText().report;
  return (
    <section className="card panel passed" aria-labelledby="passed-h">
      <p className="ptitle" id="passed-h">
        {t.passedTitle}
      </p>
      <ul className="mini" style={{ marginTop: 12 }}>
        {checks.map((c) => (
          <li key={c.ruleId}>
            <span className="cicon ci-pass" style={{ width: ICON_PX, height: ICON_PX }}>
              <Tick size={MARK_PX} reduce={reduce} />
            </span>
            {c.label[lang]}
            {c.advisory && <span className="ctag">{t.badge.advisory}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
