import { useMemo } from 'react';
import { academicYearOn, academicYears, istDate } from '../../core/dates';
import { APPLICATION_TYPES } from '../../core/formSchema';
import type { ApplicationForm, SchemePack } from '../../core/types';
import { useText } from '../../hooks/useText';

/** Props of {@link ApplicationDetails}. */
export interface ApplicationDetailsProps {
  pack: SchemePack;
  form: ApplicationForm;
  onForm: (form: ApplicationForm) => void;
}

/** The category, academic year and application type pickers. */
export function ApplicationDetails({ pack, form, onForm }: ApplicationDetailsProps) {
  const text = useText();
  const t = text.shell.scheme;
  const years = useMemo(() => {
    const offered = academicYears(pack.academicYear, academicYearOn(istDate(new Date())));
    return Array.from(new Set([...offered, form.academicYear])).sort();
  }, [form.academicYear, pack.academicYear]);
  const set = (key: keyof ApplicationForm) => (e: { target: { value: string } }) => {
    onForm({ ...form, [key]: e.target.value });
  };

  return (
    <section className="card panel" aria-labelledby="app-details">
      <p className="ptitle" id="app-details">
        {t.details}
      </p>
      <p className="pdesc">{t.detailsIntro}</p>
      <div className="field">
        <label htmlFor="cat">{t.category}</label>
        <select id="cat" value={form.category} onChange={set('category')}>
          {pack.categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="yr">{t.year}</label>
        <select id="yr" value={form.academicYear} onChange={set('academicYear')}>
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <small className="slotnote" style={{ display: 'block', marginTop: 4 }}>
          {text.year.evidenceYear(pack.academicYear)}
        </small>
      </div>
      <div className="field">
        <label htmlFor="typ">{t.type}</label>
        <select id="typ" value={form.applicationType} onChange={set('applicationType')}>
          {APPLICATION_TYPES.map((type) => (
            <option key={type} value={type}>
              {t.types[type]}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
