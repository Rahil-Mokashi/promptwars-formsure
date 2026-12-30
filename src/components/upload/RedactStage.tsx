import { useEffect, useRef, type PointerEvent } from 'react';
import { boxBetween, moveBox, resizeBox, type Box } from '../../core/redaction';
import type { Covers } from '../../hooks/useCovers';
import { useText } from '../../hooks/useText';
import { CoverBox, placed } from './CoverBox';

/** What the pointer is doing: drawing a new cover, or moving or resizing an existing one. */
interface Drag {
  mode: 'draw' | 'move' | 'resize';
  index: number;
  startX: number;
  startY: number;
  box: Box;
}

/** Props of {@link RedactStage}. */
export interface RedactStageProps {
  picture: HTMLCanvasElement;
  covers: Covers;
  suggestion: Box | null;
  helpId: string;
}

/** The drag that starts when the pointer goes down on `target`: on a cover's corner, on a cover, or on the image. */
function startDrag(target: EventTarget, x: number, y: number, boxes: readonly Box[]): Drag {
  const element = target instanceof Element ? target : null;
  const index = Number(element?.closest<HTMLElement>('[data-cover]')?.dataset.cover ?? NaN);
  const box = boxes[index];
  const at = { startX: x, startY: y };
  if (!box) return { mode: 'draw', index: boxes.length, box: { x, y, w: 0, h: 0 }, ...at };
  return { mode: element?.closest('[data-resize]') ? 'resize' : 'move', index, box, ...at };
}

/** The box of a drag once the pointer has reached (x, y). */
function draggedBox({ mode, box, startX, startY }: Drag, x: number, y: number): Box {
  if (mode === 'draw') return boxBetween(startX, startY, x, y);
  return (mode === 'move' ? moveBox : resizeBox)(box, x - startX, y - startY);
}

/** The image with its covers. Covers are drawn, moved and resized by mouse or touch, and with the keyboard. */
export function RedactStage({ picture, covers, suggestion, helpId }: RedactStageProps) {
  const t = useText().redact;
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<Drag | null>(null);
  const { boxes, add, change, remove, settle } = covers;

  useEffect(() => {
    if (!canvas.current) return;
    canvas.current.width = picture.width;
    canvas.current.height = picture.height;
    canvas.current.getContext('2d')?.drawImage(picture, 0, 0);
  }, [picture]);

  const pointAt = (event: PointerEvent<HTMLDivElement>): [number, number] => {
    const area = event.currentTarget.getBoundingClientRect();
    const share = (at: number, start: number, size: number) => Math.min(1, Math.max(0, (at - start) / (size || 1)));
    return [share(event.clientX, area.left, area.width), share(event.clientY, area.top, area.height)];
  };

  return (
    <div
      className="stage"
      role="group"
      aria-label={t.image}
      onPointerDown={(event) => {
        const next = startDrag(event.target, ...pointAt(event), boxes);
        drag.current = next;
        if (next.mode === 'draw') add(next.box);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (drag.current) change(drag.current.index, draggedBox(drag.current, ...pointAt(event)));
      }}
      onPointerUp={() => {
        if (drag.current?.mode === 'draw') settle(drag.current.index);
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
    >
      <canvas ref={canvas} />
      {suggestion && <span className="suggested" style={placed(suggestion)} />}
      {boxes.map((box, i) => (
        <CoverBox
          key={i}
          box={box}
          index={i}
          helpId={helpId}
          onChange={(next) => {
            change(i, next);
          }}
          onRemove={() => {
            remove(i);
          }}
        />
      ))}
    </div>
  );
}
