import { slashDate } from '../../core/dates';
import type { NameEntry, NameMap as NameMapData, NameSource } from '../../core/nameMap';
import type { PartCell } from '../../core/nameParts';
import type { Lang, SchemePack, SlotId } from '../../core/types';
import { useText } from '../../hooks/useText';
import { sourceName } from './sourceName';

/** Props of {@link NameMap}. */
export interface NameMapProps {
  map: NameMapData;
  pack: SchemePack;
  lang: Lang;
}

/** One part of a name. Letters that differ are marked by shape as well as colour, and spoken as a sentence. */
function Part({ cell }: { cell: PartCell }) {
  const t = useText().names;
  if (cell.kind === 'missing') return <span className="nmgap">{t.missingPart}</span>;
  if (cell.kind !== 'changed') return <span className={cell.kind === 'initial' ? 'nminitial' : ''}>{cell.found}</span>;
  return (
    <>
      <span className="sr-only">{t.reads(cell.found, cell.expected)}</span>
      <span aria-hidden="true" className="nmword">
        {cell.letters.map((letter, i) => (
          <span key={i} className={`nmletter nm-${letter.kind}`}>
            {letter.text}
          </span>
        ))}
      </span>
    </>
  );
}

/** Date of birth or category on one document, marked when it differs from the form. */
function Field({ field, show }: { field: NameEntry['category']; show?: (value: string) => string }) {
  const t = useText().names;
  if (!field)
    return (
      <span className="nmnone">
        <span aria-hidden="true">–</span>
        <span className="sr-only">{t.notPrinted}</span>
      </span>
    );
  const value = show ? show(field.value) : field.value;
  if (field.agrees) return value;
  return (
    <span className="nmdiffer">
      {value}
      <span className="sr-only"> ({t.differs})</span>
    </span>
  );
}

/** The row header: the thread with its knot, the document, and whether its spelling agrees. */
function RowHead({ name, entry }: { name: string; entry: NameEntry }) {
  const t = useText().names;
  return (
    <th scope="row">
      <span className="nmdoc">{name}</span>{' '}
      {entry.transliterated && (
        <span className="nmoriginal dev" lang="mr">
          {entry.original}
        </span>
      )}
      <span className="nmverdict">{t.verdict[entry.verdict]}</span>
    </th>
  );
}

/** One name that could be read, compared part by part. */
function EntryRow({ entry, name }: { entry: NameEntry; name: string }) {
  const t = useText().names;
  const { cells, extra } = entry.comparison;
  return (
    <tr className={`nm-row nm-${entry.verdict}`}>
      <RowHead name={name} entry={entry} />
      {cells.map((cell, i) => (
        <td key={i} className="nmpart">
          <Part cell={cell} />
          {i === cells.length - 1 && extra.length > 0 && <span className="nmextra">{t.extra(extra.join(' '))}</span>}
        </td>
      ))}
      <td data-label={t.dob} className={entry.dateOfBirth ? 'nmfield' : 'nmfield nmempty'}>
        <Field field={entry.dateOfBirth} show={slashDate} />
      </td>
      <td data-label={t.category} className={entry.category ? 'nmfield' : 'nmfield nmempty'}>
        <Field field={entry.category} />
      </td>
    </tr>
  );
}

/**
 * Every place the applicant's name is written, one row each, against the parts of the reference name. A thread runs
 * down the rows whose spelling agrees and breaks at the ones that differ.
 */
export function NameMap({ map, pack, lang }: NameMapProps) {
  const text = useText();
  const t = text.names;
  const nameOf = (source: NameSource): string => sourceName(source, pack, lang, text);
  const span = map.columns.length + 2;
  const blankRow = (slot: SlotId, message: string) => (
    <tr key={slot} className="nm-row nm-blank">
      <th scope="row">
        <span className="nmdoc">{nameOf(slot)}</span>
      </th>
      <td colSpan={span} className="nmblank">
        {message}
      </td>
    </tr>
  );
  return (
    <section className="card panel namemap" aria-labelledby="namemap-h">
      <h2 className="h3" id="namemap-h">
        {t.title}
      </h2>
      <p className="pdesc">{t.intro}</p>
      <table className="nmtable">
        <caption className="sr-only">{t.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{t.document}</th>
            {map.columns.map((column, i) => (
              <th scope="col" key={i}>
                <span className="sr-only">{t.part(i + 1)}: </span>
                {column}
              </th>
            ))}
            <th scope="col">{t.dob}</th>
            <th scope="col">{t.category}</th>
          </tr>
        </thead>
        <tbody>
          {map.entries.map((entry) => (
            <EntryRow key={entry.source} entry={entry} name={nameOf(entry.source)} />
          ))}
          {map.unreadable.map((slot) => blankRow(slot, t.unreadable))}
          {map.absent.map((slot) => blankRow(slot, t.absent))}
        </tbody>
      </table>
    </section>
  );
}
