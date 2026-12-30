import { useEffect, useId, useState } from 'react';
import type { Box } from '../../core/redaction';
import { useCovers, type Covers } from '../../hooks/useCovers';
import { useText } from '../../hooks/useText';
import { burnBoxes, openForRedaction, type EditorImage } from '../../services/redactImage';
import { Modal } from '../Modal';
import { RedactStage } from './RedactStage';

/** Props of {@link RedactDialog}. */
export interface RedactDialogProps {
  file: File;
  /** Gets the covered image, or the file itself when the applicant says its number is already hidden. */
  onDone: (file: File) => void;
  /** Closes without keeping the file. */
  onCancel: () => void;
}

/** The image being opened, ready, or impossible to open. */
type Opened = EditorImage | 'opening' | 'failed';

/** Opens the file for the editor; a result that arrives after the dialog closed is dropped. */
function useEditorImage(file: File): Opened {
  const [opened, setOpened] = useState<Opened>('opening');
  useEffect(() => {
    let live = true;
    openForRedaction(file)
      .catch(() => 'failed' as const)
      .then((result) => {
        if (live) setOpened(result);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [file]);
  return opened;
}

/** Asks the applicant to accept or dismiss the suggested QR region. */
function Suggestion({ box, onAnswer }: { box: Box | null; onAnswer: (accepted: boolean) => void }) {
  const t = useText().redact;
  if (!box) return null;
  return (
    <div className="suggestion" role="status">
      <p>{t.suggestion}</p>
      <div className="row">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => {
            onAnswer(true);
          }}
        >
          {t.accept}
        </button>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => {
            onAnswer(false);
          }}
        >
          {t.ignore}
        </button>
      </div>
    </div>
  );
}

/** The opened image with its tools. */
function Editor({ image, covers }: { image: EditorImage; covers: Covers }) {
  const t = useText().redact;
  const helpId = useId();
  const [answered, setAnswered] = useState(false);
  const suggestion = answered ? null : image.suggestion;
  return (
    <>
      <Suggestion
        box={suggestion}
        onAnswer={(accepted) => {
          if (accepted && image.suggestion) covers.add(image.suggestion);
          setAnswered(true);
        }}
      />
      {!image.suggestion && <p className="slotnote">{t.none}</p>}
      <RedactStage picture={image.canvas} covers={covers} suggestion={suggestion} helpId={helpId} />
      <p className="slotnote" id={helpId}>
        {t.help}
      </p>
      <div className="row stagetools">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => {
            covers.add();
          }}
        >
          {t.add}
        </button>
        <button
          className="btn btn-ghost btn-sm"
          disabled={covers.boxes.length === 0}
          onClick={() => {
            covers.remove(covers.boxes.length - 1);
          }}
        >
          {t.remove}
        </button>
      </div>
    </>
  );
}

/** Props of {@link Finish}. */
interface FinishProps {
  /** At least one cover is drawn. */
  canUse: boolean;
  working: boolean;
  onUse: () => void;
  onAlready: () => void;
}

/** The two ways to finish: burn the covers in, or say that the scan already hides the number and the QR code. */
function Finish({ canUse, working, onUse, onAlready }: FinishProps) {
  const text = useText();
  return (
    <div className="row redactdone">
      <button className="btn btn-primary" disabled={!canUse || working} onClick={onUse}>
        {working ? text.tools.working : text.redact.use}
      </button>
      <button className="btn btn-ghost" disabled={working} onClick={onAlready}>
        {text.redact.already}
      </button>
    </div>
  );
}

/**
 * Covers the Aadhaar number and QR code on the device, before the image can be sent anywhere. The file is kept only
 * once it is covered, or once the applicant says that nothing is left to hide.
 */
export function RedactDialog({ file, onDone, onCancel }: RedactDialogProps) {
  const t = useText().redact;
  const opened = useEditorImage(file);
  const covers = useCovers();
  const [state, setState] = useState<'idle' | 'working' | 'failed'>('idle');
  const burn = async () => {
    setState('working');
    try {
      onDone(await burnBoxes(file, covers.boxes));
    } catch {
      setState('failed');
    }
  };

  return (
    <Modal title={t.title} onClose={onCancel}>
      <p className="sub toolintro">{t.intro}</p>
      <p className="toolnote coverall">{t.everywhere}</p>
      {opened === 'opening' && <p role="status">{t.opening}</p>}
      {typeof opened === 'object' && <Editor image={opened} covers={covers} />}
      {(state === 'failed' || opened === 'failed') && (
        <p className="errnote" role="alert">
          {t.failed}
        </p>
      )}
      {typeof opened === 'object' && (
        <Finish
          canUse={covers.boxes.length > 0}
          working={state === 'working'}
          onUse={() => void burn()}
          onAlready={() => {
            onDone(file);
          }}
        />
      )}
    </Modal>
  );
}
