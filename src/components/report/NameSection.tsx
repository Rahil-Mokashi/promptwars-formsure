import { useMemo } from 'react';
import { buildNameMap } from '../../core/nameMap';
import type { ApplicationForm, DocumentsBySlot, Lang, SchemePack } from '../../core/types';
import { NameMap } from './NameMap';
import { RepairPlan } from './RepairPlan';

/** Props of {@link NameSection}. */
export interface NameSectionProps {
  form: ApplicationForm;
  docs: DocumentsBySlot;
  pack: SchemePack;
  lang: Lang;
}

/** The name map and its repair plan. They explain the report and never change the score. */
export function NameSection({ form, docs, pack, lang }: NameSectionProps) {
  const slots = useMemo(() => pack.slots.map((s) => s.id), [pack]);
  const map = useMemo(() => buildNameMap(form, docs, slots), [form, docs, slots]);
  return (
    <div className="namegrid">
      <NameMap map={map} pack={pack} lang={lang} />
      <RepairPlan map={map} pack={pack} lang={lang} />
    </div>
  );
}
