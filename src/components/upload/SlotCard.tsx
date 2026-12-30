import { m } from 'framer-motion';
import { slotNames } from '../../core/slotNames';
import type { Lang, SlotDef, SlotReadState } from '../../core/types';
import { useReduce } from '../../hooks/useMotion';
import { useText } from '../../hooks/useText';
import { FileIcon } from '../icons';
import { fadeUp } from '../motionProps';
import { shownFile, type ShownFile } from './slotFile';
import { SlotStatus } from './SlotStatus';
import { SlotTools } from './SlotTools';

const STAGGER_DELAY_S = 0.12;
const STAGGER_STEP_S = 0.06;
const ACCEPT = 'image/png,image/jpeg,image/webp,application/pdf';

/** Props of {@link SlotCard}. */
export interface SlotCardProps {
  slot: SlotDef;
  index: number;
  lang: Lang;
  /** The chosen file (live mode). */
  file: File | undefined;
  /** The sample's file info (sample mode); when set the card is read-only. */
  sampleFile: ShownFile | undefined;
  state: SlotReadState | undefined;
  retrying: boolean;
  /** This slot needs two certificates in one PDF, so it offers the merge tool. */
  canMerge: boolean;
  /** `prepared` marks a file FormSure made itself, which is kept as it is. */
  onFile: (file: File | undefined, prepared?: boolean) => void;
  onRetry: () => void;
}

/** The keyboard-operable file input, shown as a button. */
function FilePicker({ name, hasFile, onFile }: { name: string; hasFile: boolean; onFile: SlotCardProps['onFile'] }) {
  const t = useText().upload;
  return (
    <label className="btn btn-ghost btn-sm">
      {hasFile ? t.replace : t.choose}
      <span className="sr-only"> {t.forSlot(name)}</span>
      <input
        className="sr-only"
        type="file"
        accept={ACCEPT}
        onChange={(e) => {
          onFile(e.target.files?.[0]);
        }}
      />
    </label>
  );
}

/** How the Aadhaar number stays private in this slot: covered on an image, or not possible for a PDF. */
function AadhaarHint({ file }: { file: File | undefined }) {
  const t = useText().redact;
  if (file && file.type !== 'application/pdf') return null;
  return <p className="slotnote">{file ? t.pdf : t.slotHint}</p>;
}

/** One document slot: its name, the file chosen, reading state, and the file input (not in sample mode). */
export function SlotCard(props: SlotCardProps) {
  const { slot, index, lang, file, sampleFile, state, retrying, onFile, onRetry } = props;
  const t = useText().upload;
  const reduce = useReduce();
  const n = slotNames(slot, lang);
  const shown = shownFile(sampleFile, file);

  return (
    <m.div className="card slot" {...fadeUp(reduce, STAGGER_DELAY_S + index * STAGGER_STEP_S)}>
      <div className="slottop">
        <span className="dicon">
          <FileIcon size={16} />
        </span>
        <div>
          <div className="slotname">{n.name}</div>
          <div className="mr dev" lang={n.subLang} style={{ fontSize: 12, color: '#5B6478' }}>
            {n.sub}
          </div>
        </div>
      </div>
      <div className="file">
        <span className="mono">{shown?.name ?? t.noFile}</span>
        <span>{shown?.size}</span>
      </div>
      <SlotStatus state={state} hasFile={shown !== null} retrying={retrying} reduce={reduce} onRetry={onRetry} />
      {sampleFile === undefined && <FilePicker name={n.name} hasFile={file !== undefined} onFile={onFile} />}
      {sampleFile === undefined && slot.id === 'aadhaar' && <AadhaarHint file={file} />}
      {sampleFile === undefined && <SlotTools file={file} canMerge={props.canMerge} onUse={onFile} />}
    </m.div>
  );
}
