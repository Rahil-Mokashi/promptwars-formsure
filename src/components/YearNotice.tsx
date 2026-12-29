import { useText } from '../hooks/useText';
import { CalendarIcon } from './icons';

/** Says that the application year is later than the year the rules were checked for. Nothing when they agree. */
export function YearNotice({ formYear, evidenceYear }: { formYear: string; evidenceYear: string }) {
  const t = useText().year;
  if (formYear === evidenceYear) return null;
  return (
    <aside className="yearnotice">
      <CalendarIcon />
      <p>
        <b>{t.title(formYear)}</b> {t.body(evidenceYear)}
      </p>
    </aside>
  );
}
