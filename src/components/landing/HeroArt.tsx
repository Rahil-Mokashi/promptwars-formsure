import { m } from 'framer-motion';

/** The thread mends and breaks again in one cycle this long. */
const CYCLE_S = 9;
/** Broken, then mended from 45 % to 90 % of the cycle, then broken again. */
const TIMES = [0, 0.4, 0.46, 0.9, 0.96, 1];
const DRAW_S = 1.6;
const EASE = 'easeInOut' as const;

/** Opacity over one cycle for what shows while the thread is broken or mended; the broken state when motion is off. */
const during = (reduce: boolean, state: 'broken' | 'mended') => {
  const broken = state === 'broken';
  if (reduce) return { style: { opacity: broken ? 1 : 0 } };
  const [on, off] = broken ? [1, 0] : [0, 1];
  return {
    initial: { opacity: on },
    animate: { opacity: [on, on, off, off, on, on] },
    transition: { duration: CYCLE_S, times: TIMES, repeat: Infinity, ease: EASE },
  };
};

/** The thread through the three slips, in the slips' own 500 × 470 space. It breaks before the third knot. */
function Thread({ reduce }: { reduce: boolean }) {
  const draw = reduce
    ? {}
    : { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: DRAW_S, ease: EASE } };
  return (
    <svg className="weave-thread" viewBox="0 0 500 470" preserveAspectRatio="none">
      <m.path className="thread" d="M 18 0 C 10 30 12 55 40 72 C 96 110 40 190 125 236" {...draw} />
      <m.g {...during(reduce, 'mended')}>
        <path className="thread" d="M 125 236 C 190 275 20 320 62 400" />
      </m.g>
      <m.g {...during(reduce, 'broken')}>
        <path className="thread" d="M 125 236 C 150 252 142 272 118 286" />
        <path className="thread fray" d="M 118 286 l -16 2 M 118 286 l -12 11 M 118 286 l -3 15" />
        <path className="thread loose" d="M 62 400 C 44 372 52 350 72 338" />
      </m.g>
    </svg>
  );
}

/** Three fictional slips with the same name, tied by a thread that breaks where one spelling differs. Decorative. */
export function HeroArt({ reduce }: { reduce: boolean }) {
  return (
    <div className="weave" aria-hidden="true">
      <Thread reduce={reduce} />
      <div className="slip slip-1">
        <span className="slipdoc">
          Aadhaar <i className="mono">XXXX XXXX 4417</i>
        </span>
        <span className="slipname">Aarav Sunil Patil</span>
      </div>
      <div className="slip slip-2">
        <span className="slipdoc dev" lang="mr">
          उत्पन्न प्रमाणपत्र
        </span>
        <span className="slipname dev" lang="mr">
          आरव सुनील पाटील
        </span>
      </div>
      <div className="slip slip-3">
        <span className="slipdoc">Marksheet</span>
        <span className="slipname">
          A
          <m.span className="slipfix" {...during(reduce, 'mended')}>
            a
          </m.span>
          <m.span className="slipgap" {...during(reduce, 'broken')} />
          rav Sunil Patil
        </span>
      </div>
    </div>
  );
}
