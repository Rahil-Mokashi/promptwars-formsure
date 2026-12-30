import { useState } from 'react';
import { BYTES_PER_KB, PORTAL_TARGET_KB } from '../../core/constants';
import { useText } from '../../hooks/useText';
import { FitDialog } from '../fix/FitDialog';
import { MergeDialog } from '../fix/MergeDialog';

/** What a file over the size limit needs: images can be made smaller here, PDFs cannot. */
function sizeProblem(file: File | undefined): 'image' | 'pdf' | null {
  if (!file || file.size <= PORTAL_TARGET_KB * BYTES_PER_KB) return null;
  return file.type === 'application/pdf' ? 'pdf' : 'image';
}

/** Props of {@link SlotTools}. */
export interface SlotToolsProps {
  file: File | undefined;
  /** This slot needs two certificates in one PDF. */
  canMerge: boolean;
  /** Replaces the slot's file with one FormSure made. `prepared` keeps it exactly as it is. */
  onUse: (file: File, prepared: boolean) => void;
}

/** The repairs a slot offers: merge two certificates into one PDF, and make a large image fit a size limit. */
export function SlotTools({ file, canMerge, onUse }: SlotToolsProps) {
  const t = useText().tools;
  const [open, setOpen] = useState<'merge' | 'fit' | null>(null);
  const close = () => {
    setOpen(null);
  };
  const large = sizeProblem(file);
  return (
    <>
      {canMerge && (
        <button
          className="linkbtn"
          onClick={() => {
            setOpen('merge');
          }}
        >
          {t.merge.open}
        </button>
      )}
      {large === 'pdf' && <p className="slotnote">{t.fit.pdf(PORTAL_TARGET_KB)}</p>}
      {large === 'image' && (
        <button
          className="linkbtn"
          onClick={() => {
            setOpen('fit');
          }}
        >
          {t.fit.open}
        </button>
      )}
      {open === 'merge' && (
        <MergeDialog
          initial={file}
          onClose={close}
          onUse={(merged) => {
            onUse(merged, false);
            close();
          }}
        />
      )}
      {open === 'fit' && file && (
        <FitDialog
          file={file}
          onClose={close}
          onUse={(small) => {
            onUse(small, true);
            close();
          }}
        />
      )}
    </>
  );
}
