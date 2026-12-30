import type { KeyboardEvent } from 'react';
import { moveBox, resizeBox, type Box } from '../../core/redaction';
import { useText } from '../../hooks/useText';

/** How far one arrow key press moves or resizes a cover, as a fraction of the image. */
const KEY_STEP = 0.01;

const ARROWS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const percent = (n: number): number => Math.round(n * 100);

/** Where a box is drawn on the stage. */
export const placed = ({ x, y, w, h }: Box) => ({
  left: `${x * 100}%`,
  top: `${y * 100}%`,
  width: `${w * 100}%`,
  height: `${h * 100}%`,
});

/** Props of {@link CoverBox}. */
export interface CoverBoxProps {
  box: Box;
  index: number;
  helpId: string;
  onChange: (box: Box) => void;
  onRemove: () => void;
}

/** One cover: solid black as it will be burned in, focusable, moved and resized with the arrow keys. */
export function CoverBox({ box, index, helpId, onChange, onRemove }: CoverBoxProps) {
  const t = useText().redact;
  const onKeyDown = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (arrow) {
      event.preventDefault();
      const [dx, dy] = [arrow[0] * KEY_STEP, arrow[1] * KEY_STEP];
      onChange(event.shiftKey ? resizeBox(box, dx, dy) : moveBox(box, dx, dy));
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      onRemove();
    }
  };
  return (
    <button
      type="button"
      className="cover"
      style={placed(box)}
      data-cover={index}
      aria-label={t.cover(index + 1, percent(box.x), percent(box.y), percent(box.w), percent(box.h))}
      aria-describedby={helpId}
      onKeyDown={onKeyDown}
    >
      <span className="coverhandle" data-resize="true" />
    </button>
  );
}
