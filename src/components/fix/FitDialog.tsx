import { useState } from 'react';
import { BYTES_PER_KB, PORTAL_TARGET_KB } from '../../core/constants';
import { maskAadhaar } from '../../core/mask';
import { useText } from '../../hooks/useText';
import { downloadBlob } from '../../services/download';
import { fitImage } from '../../services/fitToSize';
import { DownloadIcon, LockIcon } from '../icons';
import { Modal } from '../Modal';
import { sizeLabel } from '../upload/slotFile';
import { PortalSizeNote } from './PortalSizeNote';

const TARGETS_KB = [100, 200, PORTAL_TARGET_KB, 500, 1000] as const;

/** Props of {@link FitDialog}. */
export interface FitDialogProps {
  file: File;
  onClose: () => void;
  /** Keeps the smaller version in the slot. */
  onUse: (file: File) => void;
}

type State =
  | { step: 'idle' }
  | { step: 'working' }
  | { step: 'failed' }
  | { step: 'fitted'; file: File }
  | { step: 'impossible'; smallest: number };

/** `scan.png` becomes `scan-small.jpg`, with any 12-digit number in the name masked. */
const smallName = (name: string): string => `${maskAadhaar(name).replace(/\.[^.]+$/, '')}-small.jpg`;

/** Runs the size search and turns its result into what the dialog shows. */
async function fit(file: File, kb: number): Promise<State> {
  try {
    const result = await fitImage(file, kb * BYTES_PER_KB);
    return result.ok
      ? { step: 'fitted', file: new File([result.blob], smallName(file.name), { type: 'image/jpeg' }) }
      : { step: 'impossible', smallest: result.smallest };
  } catch {
    return { step: 'failed' };
  }
}

/** The smaller image: its size, a reminder to read it, a download, and "use in this slot". */
function Fitted({ before, file, onUse }: { before: number; file: File; onUse: FitDialogProps['onUse'] }) {
  const t = useText().tools;
  return (
    <div className="toolresult">
      <p role="status">
        <b>{t.fit.done(sizeLabel(before), sizeLabel(file.size))}</b> {t.fit.check}
      </p>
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
        <button
          className="btn btn-ghost"
          onClick={() => {
            onUse(file);
          }}
        >
          {t.useInSlot}
        </button>
      </div>
    </div>
  );
}

/** Makes an image small enough for a limit, on the device, and says so when it cannot stay readable. */
export function FitDialog({ file, onClose, onUse }: FitDialogProps) {
  const t = useText().tools;
  const [kb, setKb] = useState<number>(PORTAL_TARGET_KB);
  const [state, setState] = useState<State>({ step: 'idle' });
  const run = async () => {
    setState({ step: 'working' });
    setState(await fit(file, kb));
  };
  return (
    <Modal title={t.fit.title} onClose={onClose}>
      <p className="sub toolintro">{t.fit.intro}</p>
      <p className="trust">
        <LockIcon size={16} />
        {t.onDevice}
      </p>
      <div className="field toolfield">
        <label htmlFor="fit-target">{t.fit.target}</label>
        <select
          id="fit-target"
          value={kb}
          onChange={(e) => {
            setKb(Number(e.target.value));
            setState({ step: 'idle' });
          }}
        >
          {TARGETS_KB.map((n) => (
            <option key={n} value={n}>
              {n} KB
            </option>
          ))}
        </select>
      </div>
      <PortalSizeNote />
      <div className="row toolrun">
        <button className="btn btn-primary" disabled={state.step === 'working'} onClick={() => void run()}>
          {state.step === 'working' ? t.working : t.fit.run}
        </button>
      </div>
      {state.step === 'fitted' && <Fitted before={file.size} file={state.file} onUse={onUse} />}
      {state.step === 'failed' && (
        <p className="errnote" role="alert">
          {t.failed}
        </p>
      )}
      {state.step === 'impossible' && (
        <p className="errnote" role="alert">
          {t.fit.impossible(sizeLabel(state.smallest))}
        </p>
      )}
    </Modal>
  );
}
