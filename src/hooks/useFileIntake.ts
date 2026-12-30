import { useCallback, useState, type Dispatch } from 'react';
import { batchProblem } from '../core/fileValidation';
import type { SlotId } from '../core/types';
import { prepareUpload } from '../services/uploadPipeline';
import type { FlowAction } from './flowReducer';

/** An Aadhaar image waiting to have its number covered. It is not in the application yet, so it cannot be sent. */
export interface PendingCover {
  slotId: SlotId;
  file: File;
}

/** True for a file whose number has to be covered before it may join the application. */
const needsCover = (slotId: SlotId, file: File): boolean => slotId === 'aadhaar' && file.type.startsWith('image/');

/**
 * Checks and cleans a chosen file before it is kept (size, type, magic bytes), and counts the files still being checked.
 * An Aadhaar image is held back until its number is covered. A file FormSure made itself from an already checked one
 * (`prepared`) is kept as it is, so it is not re-encoded or held back again.
 * @param invalidate forgets what was read from the slot's previous file
 */
export function useFileIntake(
  files: Partial<Record<SlotId, File>>,
  invalidate: (slotId: SlotId) => void,
  dispatch: Dispatch<FlowAction>,
) {
  const [checking, setChecking] = useState(0);
  const [covering, setCovering] = useState<PendingCover | null>(null);

  const keep = useCallback(
    (slotId: SlotId, file: File | undefined) => {
      invalidate(slotId);
      dispatch({ type: 'SET_FILE', slotId, file });
    },
    [invalidate, dispatch],
  );

  const onFile = useCallback(
    async (slotId: SlotId, file: File | undefined, prepared = false) => {
      if (!file) {
        keep(slotId, undefined);
        return;
      }
      setChecking((n) => n + 1);
      try {
        const others = Object.entries(files)
          .filter(([id]) => id !== slotId)
          .map(([, f]) => f.size);
        const batch = batchProblem([...others, file.size]);
        const checked = batch ? { error: batch } : prepared ? { file } : await prepareUpload(file);
        if (!checked.file) dispatch({ type: 'FILE_REJECTED', message: checked.error });
        else if (!prepared && needsCover(slotId, checked.file)) setCovering({ slotId, file: checked.file });
        else keep(slotId, checked.file);
      } finally {
        setChecking((n) => n - 1);
      }
    },
    [files, keep, dispatch],
  );

  /** Ends the covering step: keeps the given file, or drops the pending one when there is none. */
  const endCover = useCallback(
    (file: File | undefined) => {
      if (covering && file) keep(covering.slotId, file);
      setCovering(null);
    },
    [covering, keep],
  );

  return { onFile, validating: checking > 0, covering, endCover };
}
