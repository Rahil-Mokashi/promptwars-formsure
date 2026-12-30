import { useEffect, useRef, type ReactNode, type RefObject } from 'react';

/** Props of {@link ScreenFrame}. */
export interface ScreenFrameProps {
  /** Shared by every screen: false until the first one has been shown. */
  startedRef: RefObject<boolean>;
  children: ReactNode;
}

/**
 * Wraps one screen. When it replaces another, the page starts at the top and focus moves to the screen's heading, so
 * nobody lands half-way down and screen readers announce where they are. The first screen leaves focus alone.
 */
export function ScreenFrame({ startedRef, children }: ScreenFrameProps) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      return;
    }
    const heading = box.current?.querySelector<HTMLElement>('h1');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [startedRef]);
  return <div ref={box}>{children}</div>;
}
