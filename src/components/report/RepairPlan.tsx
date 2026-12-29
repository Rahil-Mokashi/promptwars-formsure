import type { Correction, NameMap, RepairOption } from '../../core/nameMap';
import type { Lang, SchemePack } from '../../core/types';
import { useText } from '../../hooks/useText';
import { WrenchIcon } from '../icons';
import { sourceName } from './sourceName';

/** Props of {@link RepairPlan}. */
export interface RepairPlanProps {
  map: NameMap;
  pack: SchemePack;
  lang: Lang;
}

/** One document to correct: what it says, what it should say, and who issued it when that was printed. */
function CorrectionItem({ correction, name }: { correction: Correction; name: string }) {
  const t = useText().names;
  return (
    <li>
      <b>{name}</b>
      <span>{t.correct(correction.from, correction.to)}</span>
      {correction.source === 'form' ? (
        <small>{t.correctForm}</small>
      ) : (
        correction.issuedBy && <small>{t.issuedBy(correction.issuedBy)}</small>
      )}
    </li>
  );
}

/** One way to make every name agree. The heading shows only when there is a choice between two. */
function Option({
  option,
  choice,
  pack,
  lang,
}: { option: RepairOption; choice: boolean } & Omit<RepairPlanProps, 'map'>) {
  const text = useText();
  const t = text.names;
  return (
    <div className="rpoption">
      {choice && (
        <h3>
          {t.option[option.target]}: {option.spelling}{' '}
          <span className="ctag">{t.count(option.corrections.length)}</span>
        </h3>
      )}
      <ol>
        {option.corrections.map((c) => (
          <CorrectionItem key={c.source} correction={c} name={sourceName(c.source, pack, lang, text)} />
        ))}
      </ol>
    </div>
  );
}

/** The fewest corrections that make every readable name agree, as one list instead of one error per re-check. */
export function RepairPlan({ map, pack, lang }: RepairPlanProps) {
  const text = useText();
  const t = text.names;
  const [first] = map.options;
  const count = first?.corrections.length ?? 0;
  const unsure = map.entries.filter((e) => e.verdict === 'review').map((e) => sourceName(e.source, pack, lang, text));
  return (
    <section className="card panel repair" aria-labelledby="repair-h">
      <h2 className="h3" id="repair-h">
        <WrenchIcon /> {t.planTitle}
      </h2>
      <p className="rplead">{map.aadhaarIsOdd ? t.odd : count === 0 ? t.planNone : t.planSingle(count)}</p>
      {count > 0 && (
        <div className="rpoptions">
          {map.options.map((o) => (
            <Option key={o.target} option={o} choice={map.options.length > 1} pack={pack} lang={lang} />
          ))}
        </div>
      )}
      {unsure.length > 0 && <p className="rpreview">{t.review(unsure.join(', '))}</p>}
      <p className="pdesc rpanchor">{map.anchor === 'aadhaar' ? t.anchorAadhaar : t.anchorForm}</p>
    </section>
  );
}
