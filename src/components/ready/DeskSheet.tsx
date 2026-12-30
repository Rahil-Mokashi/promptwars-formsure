import type { NameMap } from '../../core/nameMap';
import type { ApplicationForm, AuditReport, Check, Lang, SchemePack } from '../../core/types';
import { useText } from '../../hooks/useText';
import { sourceName } from '../report/sourceName';

const BOX_MARK: Record<Check['status'], string> = { pass: '✓', fail: '!', needs_review: '?', not_evaluated: '–' };

/** Props of {@link DeskSheet}. */
export interface DeskSheetProps {
  report: AuditReport;
  form: ApplicationForm;
  pack: SchemePack;
  lang: Lang;
  map: NameMap;
  dateOfBirth: string;
}

/** Every check with its mark and what was found. */
function SheetChecks({ checks, lang }: { checks: readonly Check[]; lang: Lang }) {
  const { desk: t, report } = useText();
  return (
    <ul className="sheetchecks">
      {checks.map((c) => (
        <li key={c.ruleId}>
          <span className={`box box-${c.status}`} aria-hidden="true">
            {BOX_MARK[c.status]}
          </span>
          <span>
            <b>{c.label[lang]}</b>
            {c.advisory && <small> ({t.advisory})</small>}
            <span className="sheetdetail">
              {c.status !== 'pass' && `${report.spoken[c.status]} `}
              <span lang="en">{c.detail}</span>
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The name as read on each document, and the corrections that make them agree. */
function SheetNames({ map, pack, lang }: Pick<DeskSheetProps, 'map' | 'pack' | 'lang'>) {
  const text = useText();
  const { desk: t, names } = text;
  const corrections = map.options[0]?.corrections ?? [];
  return (
    <>
      <h4>{t.names}</h4>
      <table className="sheetnames">
        <tbody>
          {map.entries.map((e) => (
            <tr key={e.source}>
              <th scope="row">{sourceName(e.source, pack, lang, text)}</th>
              <td>
                {e.english}
                {e.transliterated && <span className="dev"> ({e.original})</span>}
              </td>
              <td>{names.verdict[e.verdict]}</td>
            </tr>
          ))}
          {map.unreadable.map((slot) => (
            <tr key={slot}>
              <th scope="row">{sourceName(slot, pack, lang, text)}</th>
              <td colSpan={2}>{names.unreadable}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h4>{t.corrections}</h4>
      {corrections.length === 0 ? (
        <p>{t.noCorrections}</p>
      ) : (
        <ol>
          {corrections.map((c) => (
            <li key={c.source}>
              <b>{sourceName(c.source, pack, lang, text)}:</b> {names.correct(c.from, c.to)}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/** The sheet itself: applicant, checks, names, corrections and a line for the desk. Fits one A4 page. */
export function DeskSheet({ report, form, pack, lang, map, dateOfBirth }: DeskSheetProps) {
  const { desk: t, report: r } = useText();
  const facts = [
    [t.category, form.category],
    [t.dob, dateOfBirth],
    [t.year, form.academicYear],
    [t.readiness, `${report.readiness}%`],
    [t.date, new Date().toLocaleDateString('en-IN')],
  ];
  return (
    <div className="checklist">
      <h3>{t.sheet(form.fullName)}</h3>
      <p className="sheetfacts">{facts.map(([label, value]) => `${label ?? ''} ${value ?? ''}`).join(' · ')}</p>
      <h4>{t.checks}</h4>
      <SheetChecks checks={report.checks} lang={lang} />
      <SheetNames map={map} pack={pack} lang={lang} />
      <p className="sheetsign">
        <span>{t.desk}</span>
        <span>{t.date}</span>
      </p>
      <p className="disclaimer">
        {r.disclaimer} {t.final}
      </p>
    </div>
  );
}
