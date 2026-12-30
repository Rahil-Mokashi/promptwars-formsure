import { ArrowIcon } from '../components/icons';
import { FormPanel } from '../components/upload/FormPanel';
import { SlotGrid } from '../components/upload/SlotGrid';
import { canRunCheck, missingInputs } from '../components/upload/uploadState';
import { UploadNotices } from '../components/upload/UploadNotices';
import type { ApplicationForm, Lang, SampleResponse, SchemePack, SlotId, SlotReadState } from '../core/types';
import { useText } from '../hooks/useText';
import type { FormErrors } from '../hooks/useFlow';

/** Props of {@link Upload}. */
export interface UploadProps {
  pack: SchemePack;
  lang: Lang;
  /** Set in sample mode: files are the sample's and nothing can be edited. */
  sample: SampleResponse | null;
  form: ApplicationForm;
  onForm: (form: ApplicationForm) => void;
  files: Partial<Record<SlotId, File>>;
  onFile: (slot: SlotId, file: File | undefined, prepared?: boolean) => void;
  /** Per-slot reading / failed state from live reading. */
  slotStates: Partial<Record<SlotId, SlotReadState>>;
  /** True while a single-file retry runs (other retries wait). */
  retrying: boolean;
  onRetry: (slot: SlotId) => void;
  error: string | null;
  /** Messages for invalid form fields. */
  formErrors: FormErrors;
  /** A chosen file is still being checked. */
  validating: boolean;
  /** The applicant agreed to send documents to Gemini. */
  consent: boolean;
  onConsent: (consent: boolean) => void;
  /** Live reading is configured and allowed. */
  liveAvailable: boolean;
  onBack: () => void;
  onRun: () => void;
}

/** Third screen: one file per slot, the form details, and the button that starts the check. */
export function Upload(props: UploadProps) {
  const { pack, lang, sample, form, files, slotStates, retrying, formErrors } = props;
  const t = useText().upload;
  const canRun = canRunCheck({
    validating: props.validating,
    isSample: sample !== null,
    form,
    fileCount: Object.keys(files).length,
    liveAvailable: props.liveAvailable,
    consent: props.consent,
  });

  const live = sample === null && props.liveAvailable;
  const missing = live ? missingInputs(form, Object.keys(files).length, props.consent) : [];

  return (
    <main className="wrap page" id="main" tabIndex={-1}>
      <h1 className="h2">{t.title}</h1>
      <p className="sub">
        {t.intro}
        {sample && ` ${t.sample}`}
      </p>
      <div className="uploadgrid">
        <SlotGrid
          pack={pack}
          lang={lang}
          sample={sample}
          files={files}
          slotStates={slotStates}
          retrying={retrying}
          onFile={props.onFile}
          onRetry={props.onRetry}
        />
        <FormPanel form={form} errors={formErrors} readOnly={sample !== null} onForm={props.onForm} />
      </div>
      <UploadNotices
        isSample={sample !== null}
        liveAvailable={props.liveAvailable}
        consent={props.consent}
        onConsent={props.onConsent}
        error={props.error}
      />
      {missing.length > 0 && !canRun && (
        <p className="slotnote missing">
          {t.missing} {missing.map((m) => t.needs[m]).join(', ')}.
        </p>
      )}
      <div className="actions stickybar">
        <button className="btn btn-ghost" onClick={props.onBack}>
          {t.back}
        </button>
        <button className="btn btn-primary" onClick={props.onRun} disabled={!canRun}>
          {t.run}
          <ArrowIcon />
        </button>
      </div>
    </main>
  );
}
