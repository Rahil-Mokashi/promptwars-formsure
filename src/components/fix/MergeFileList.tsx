import { maskAadhaar } from '../../core/mask';
import { useText } from '../../hooks/useText';
import { sizeLabel } from '../upload/slotFile';

/** Props of {@link MergeFileList}. */
export interface MergeFileListProps {
  files: readonly File[];
  onChange: (files: File[]) => void;
}

/** The files to merge, in order, each with buttons to move or remove it. */
export function MergeFileList({ files, onChange }: MergeFileListProps) {
  const t = useText().tools.merge;
  const swap = (i: number, j: number) => {
    const next = [...files];
    const [a, b] = [next[i], next[j]];
    if (!a || !b) return;
    next[i] = b;
    next[j] = a;
    onChange(next);
  };
  if (files.length === 0) return <p className="pdesc mergeempty">{t.empty}</p>;
  return (
    <ol className="mergelist" aria-label={t.list}>
      {files.map((file, i) => {
        const name = maskAadhaar(file.name);
        return (
          <li key={`${i}-${file.name}`}>
            <span className="mergename">
              {name} <small>{sizeLabel(file.size)}</small>
            </span>
            <button
              className="iconbtn"
              aria-label={t.up(name)}
              disabled={i === 0}
              onClick={() => {
                swap(i, i - 1);
              }}
            >
              ↑
            </button>
            <button
              className="iconbtn"
              aria-label={t.down(name)}
              disabled={i === files.length - 1}
              onClick={() => {
                swap(i, i + 1);
              }}
            >
              ↓
            </button>
            <button
              className="iconbtn"
              aria-label={t.remove(name)}
              onClick={() => {
                onChange(files.filter((_, k) => k !== i));
              }}
            >
              ×
            </button>
          </li>
        );
      })}
    </ol>
  );
}
