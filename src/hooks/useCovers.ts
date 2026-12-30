import { useCallback, useState } from 'react';
import { MIN_SIDE, type Box } from '../core/redaction';

/** A cover added with the button starts here: low and central, where an Aadhaar card prints its number. */
const NEW_COVER: Box = { x: 0.3, y: 0.65, w: 0.4, h: 0.1 };

/** The covers drawn on one image. */
export interface Covers {
  boxes: Box[];
  /** Adds a cover (a default one when none is given) and returns nothing; the newest is last. */
  add: (box?: Box) => void;
  change: (index: number, box: Box) => void;
  remove: (index: number) => void;
  /** Drops the cover if it was only a tap, too small to hide anything. */
  settle: (index: number) => void;
}

/** Holds the list of covers and the ways to change it. */
export function useCovers(): Covers {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const add = useCallback((box: Box = NEW_COVER) => {
    setBoxes((all) => [...all, box]);
  }, []);
  const change = useCallback((index: number, box: Box) => {
    setBoxes((all) => all.map((b, i) => (i === index ? box : b)));
  }, []);
  const remove = useCallback((index: number) => {
    setBoxes((all) => all.filter((_, i) => i !== index));
  }, []);
  const settle = useCallback((index: number) => {
    setBoxes((all) => all.filter((b, i) => i !== index || (b.w >= MIN_SIDE && b.h >= MIN_SIDE)));
  }, []);
  return { boxes, add, change, remove, settle };
}
