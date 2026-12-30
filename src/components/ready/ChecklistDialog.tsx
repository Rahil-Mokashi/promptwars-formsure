import { useMemo } from 'react';
import { slashDate } from '../../core/dates';
import type { Text } from '../../core/i18n';
import { buildNameMap, type NameMap } from '../../core/nameMap';
import type { ApplicationForm, AuditReport, CheckStatus, DocumentsBySlot, Lang, SchemePack } from '../../core/types';
import { useText } from '../../hooks/useText';
import { downloadBlob } from '../../services/download';
import { Modal } from '../Modal';
import { sourceName } from '../report/sourceName';
import { DeskSheet } from './DeskSheet';

const TEXT_MARK: Record<CheckStatus, string> = { pass: 'x', fail: '!', needs_review: '?', not_evaluated: '-' };

/** Props of {@link ChecklistDialog}. */
export interface ChecklistDialogProps {
  report: AuditReport;
  form: ApplicationForm;
  docs: DocumentsBySlot;
  pack: SchemePack;
  lang: Lang;
  onClose: () => void;
}

/** The sheet as plain text, built in the browser. */
function sheetText({ report, form, pack, lang }: ChecklistDialogProps, map: NameMap, text: Text): string {
  const { desk: t, names } = text;
  const corrections = map.options[0]?.corrections ?? [];
  return [
    t.title,
    `${t.applicant}: ${form.fullName}`,
    `${t.year}: ${form.academicYear}`,
    `${t.readiness}: ${report.readiness}%`,
    '',
    ...report.checks.map(
      (c) => `[${TEXT_MARK[c.status]}] ${c.label[lang]}${c.advisory ? ` (${t.advisory})` : ''}: ${c.detail}`,
    ),
    '',
    `${t.corrections}:`,
    ...(corrections.length === 0 ? [t.noCorrections] : []),
    ...corrections.map((c) => `- ${sourceName(c.source, pack, lang, text)}: ${names.correct(c.from, c.to)}`),
    '',
    text.report.disclaimer,
  ].join('\n');
}

/** A one-page sheet for the college scholarship desk, to print or to download as text. */
export function ChecklistDialog(props: ChecklistDialogProps) {
  const { form, docs, pack, onClose } = props;
  const text = useText();
  const t = text.desk;
  const map = useMemo(
    () =>
      buildNameMap(
        form,
        docs,
        pack.slots.map((s) => s.id),
      ),
    [form, docs, pack],
  );
  return (
    <Modal title={t.title} onClose={onClose} printable>
      <DeskSheet {...props} map={map} dateOfBirth={slashDate(form.dateOfBirth)} />
      <div className="row noprint" style={{ marginTop: 18 }}>
        <button
          className="btn btn-primary"
          onClick={() => {
            window.print();
          }}
        >
          {t.print}
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => {
            downloadBlob(new Blob([sheetText(props, map, text)], { type: 'text/plain' }), 'formsure-checklist.txt');
          }}
        >
          {t.text}
        </button>
      </div>
    </Modal>
  );
}
