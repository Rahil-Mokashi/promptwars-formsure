import { useEffect, useState } from 'react';
import { BYTES_PER_KB, PORTAL_TARGET_KB } from '../../core/constants';
import { maskAadhaar } from '../../core/mask';
import { useText } from '../../hooks/useText';
import { downloadBlob } from '../../services/download';
import { loadPdfLib, mergeToPdf, type MergeResult } from '../../services/pdfTools';
import { DownloadIcon, LockIcon } from '../icons';
import { Modal } from '../Modal';
import { sizeLabel } from '../upload/slotFile';
import { MergeFileList } from './MergeFileList';
import { PortalSizeNote } from './PortalSizeNote';

const ACCEPT = 'image/png,image/jpeg,image/webp,application/pdf';
const MERGED_NAME = 'income-and-non-creamy-layer.pdf';

/** Props of {@link MergeDialog}. */
export interface MergeDialogProps {
  /** A file already chosen for the slot, offered as the first one. */
  initial?: File | undefined;
  onClose: () => void;
  /** Puts the merged PDF in the income slot. Left out for the sample applicant, who has no real files. */
  onUse?: ((file: File) => void) | undefined;
}

type State = 'idle' | 'working' | 'failed' | MergeResult;

/** The merged PDF: its pages and size, a download, and optionally "use in this slot". */
function Merged({ result, onUse }: { result: MergeResult & { ok: true }; onUse: MergeDialogProps['onUse'] }) {
  const t = useText().tools;
  const { file, pages } = result;
  return (
    <div className="toolresult">
      <p role="status">
        <b>{t.merge.done(pages)}</b> {t.size(sizeLabel(file.size))}
      </p>
      {file.size > PORTAL_TARGET_KB * BYTES_PER_KB && <PortalSizeNote />}
      <div className="row">
        <button
          className="btn btn-green"
          onClick={() => {
            downloadBlob(file, file.name);
          }}
        >
          <DownloadIcon />
          {t.download}
        </button>
        {onUse && (
          <button
            className="btn btn-ghost"
            onClick={() => {
              onUse(file);
            }}
          >
            {t.useInSlot}
          </button>
        )}
      </div>
    </div>
  );
}

/** What came of the merge: nothing yet, a reason it failed, or the merged PDF. */
function Outcome({ state, files, onUse }: { state: State; files: readonly File[]; onUse: MergeDialogProps['onUse'] }) {
  const t = useText().tools;
  if (state === 'idle' || state === 'working') return null;
  if (state !== 'failed' && state.ok) return <Merged result={state} onUse={onUse} />;
  return (
    <p className="errnote" role="alert">
      {state === 'failed' ? t.failed : t.merge.problem[state.problem](maskAadhaar(files[state.index]?.name ?? ''))}
    </p>
  );
}

/** The button that adds files to the list. */
function AddFiles({ onAdd }: { onAdd: (files: File[]) => void }) {
  const t = useText().tools.merge;
  return (
    <label className="btn btn-ghost">
      {t.add}
      <span className="sr-only"> ({t.addHint})</span>
      <input
        className="sr-only"
        type="file"
        multiple
        accept={ACCEPT}
        onChange={(e) => {
          onAdd(Array.from(e.target.files ?? []));
          e.target.value = ''; // the same file can be added again after removing it
        }}
      />
    </label>
  );
}

/** Joins certificates into one PDF on the device: choose, order, merge, download. */
export function MergeDialog({ initial, onClose, onUse }: MergeDialogProps) {
  const t = useText().tools;
  const [files, setFiles] = useState<File[]>(initial ? [initial] : []);
  const [state, setState] = useState<State>('idle');
  useEffect(() => {
    void loadPdfLib().catch(() => undefined); // fetched now, so merging itself needs no network
  }, []);

  const change = (next: File[]) => {
    setFiles(next);
    setState('idle');
  };
  const run = async () => {
    setState('working');
    setState(await mergeToPdf(files, MERGED_NAME).catch(() => 'failed' as const));
  };
  const working = state === 'working';

  return (
    <Modal title={t.merge.title} onClose={onClose}>
      <p className="sub toolintro">{t.merge.intro}</p>
      <p className="trust">
        <LockIcon size={16} />
        {t.onDevice}
      </p>
      <MergeFileList files={files} onChange={change} />
      <div className="row">
        <AddFiles
          onAdd={(added) => {
            change([...files, ...added]);
          }}
        />
        <button className="btn btn-primary" disabled={files.length < 2 || working} onClick={() => void run()}>
          {working ? t.working : t.merge.run}
        </button>
      </div>
      <Outcome state={state} files={files} onUse={onUse} />
      <p className="toolnote">
        <b>{t.merge.keep}</b> {t.merge.asIs}
      </p>
    </Modal>
  );
}
